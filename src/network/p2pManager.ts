import Peer, { DataConnection } from 'peerjs';
import { ChatMessage, GameMode, PieceColor, TeamMember, TimeControl } from '../types/chess';

export interface LobbyState {
  roomCode: string;
  mode: GameMode;
  timeControl: TimeControl;
  whitePrimary: TeamMember | null;
  whitePartner: TeamMember | null;
  blackPrimary: TeamMember | null;
  blackPartner: TeamMember | null;
  started: boolean;
}

export type WireMessage =
  | { type: 'HELLO'; member: { id: string; name: string; avatarId: string }; requestedTeam?: PieceColor; asPartner?: boolean }
  | { type: 'LOBBY_SYNC'; lobby: LobbyState }
  | { type: 'CLAIM_SLOT'; peerId: string; color: PieceColor; role: 'primary' | 'partner' }
  | { type: 'SET_TIME_CONTROL'; timeControl: TimeControl }
  | { type: 'START_GAME'; lobby: LobbyState }
  | { type: 'MOVE'; from: string; to: string; promotion?: string; byName: string; byColor: PieceColor; whiteMs: number; blackMs: number }
  | { type: 'SELECT'; square: string | null; color: PieceColor; fromPeerId: string }
  | { type: 'CHAT'; message: ChatMessage }
  | { type: 'RESIGN'; color: PieceColor; byName: string }
  | { type: 'DRAW_OFFER'; color: PieceColor; byName: string }
  | { type: 'DRAW_RESPONSE'; accepted: boolean }
  | { type: 'REMATCH_REQUEST'; byName: string }
  | { type: 'REMATCH_START' };

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function roomCodeToPeerId(code: string): string {
  return `chess-arena-${code.trim().toUpperCase()}`;
}

export function encodeSignalPayload(obj: RTCSessionDescriptionInit): string {
  const json = JSON.stringify({ t: obj.type, s: obj.sdp });
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeSignalPayload(code: string): RTCSessionDescriptionInit {
  const cleaned = code.trim();
  const json = decodeURIComponent(escape(atob(cleaned)));
  const parsed = JSON.parse(json) as { t: RTCSdpType; s: string };
  if (!parsed.t || !parsed.s) {
    throw new Error('Invalid offline connection code');
  }
  return { type: parsed.t, sdp: parsed.s };
}

export class P2PSession {
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private clientConns: Map<string, DataConnection> = new Map();

  // Offline raw WebRTC fallback
  private rtcPc: RTCPeerConnection | null = null;
  private rtcDc: RTCDataChannel | null = null;

  public isHost = false;
  public isOfflineDirect = false;
  public localPeerId = '';

  public onMessage: ((msg: WireMessage, fromPeerId: string) => void) | null = null;
  public onStatusChange: ((status: 'idle' | 'connecting' | 'connected' | 'error', detail?: string) => void) | null = null;
  public onPeerDisconnected: ((peerId: string) => void) | null = null;

  public async hostRoom(roomCode: string): Promise<string> {
    this.destroy();
    this.isHost = true;
    this.isOfflineDirect = false;
    this.onStatusChange?.('connecting', 'Creating room...');

    const peerId = roomCodeToPeerId(roomCode);
    return new Promise((resolve, reject) => {
      const peer = new Peer(peerId, { debug: 0 });
      this.peer = peer;

      const timeout = setTimeout(() => {
        reject(new Error('Signaling timeout. Use Offline Direct Connect if without internet.'));
      }, 9000);

      peer.on('open', (id) => {
        clearTimeout(timeout);
        this.localPeerId = id;
        this.onStatusChange?.('connected', `Room ${roomCode} ready`);
        resolve(id);
      });

      peer.on('connection', (conn) => {
        conn.on('open', () => {
          this.clientConns.set(conn.peer, conn);
        });
        conn.on('data', (data) => {
          const msg = data as WireMessage;
          this.onMessage?.(msg, conn.peer);
        });
        conn.on('close', () => {
          this.clientConns.delete(conn.peer);
          this.onPeerDisconnected?.(conn.peer);
        });
        conn.on('error', () => {
          this.clientConns.delete(conn.peer);
          this.onPeerDisconnected?.(conn.peer);
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timeout);
        this.onStatusChange?.('error', err.message || 'Peer connection error');
        reject(err);
      });
    });
  }

  public async joinRoom(roomCode: string): Promise<string> {
    this.destroy();
    this.isHost = false;
    this.isOfflineDirect = false;
    this.onStatusChange?.('connecting', `Joining ${roomCode}...`);

    const targetId = roomCodeToPeerId(roomCode);
    return new Promise((resolve, reject) => {
      const peer = new Peer({ debug: 0 });
      this.peer = peer;

      const timeout = setTimeout(() => {
        reject(new Error('Could not reach room. Check code or use Offline Direct Connect.'));
      }, 10000);

      peer.on('open', (id) => {
        this.localPeerId = id;
        const conn = peer.connect(targetId, { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          clearTimeout(timeout);
          this.onStatusChange?.('connected', `Connected to ${roomCode}`);
          resolve(id);
        });

        conn.on('data', (data) => {
          this.onMessage?.(data as WireMessage, targetId);
        });

        conn.on('close', () => {
          this.onStatusChange?.('error', 'Host disconnected');
          this.onPeerDisconnected?.(targetId);
        });

        conn.on('error', (err) => {
          clearTimeout(timeout);
          this.onStatusChange?.('error', err.message || 'Failed to connect');
          reject(err);
        });
      });

      peer.on('error', (err) => {
        clearTimeout(timeout);
        this.onStatusChange?.('error', err.message || 'Room unreachable');
        reject(err);
      });
    });
  }

  // Raw WebRTC No-Internet Hotspot Direct Connect (Host side: Step 1 Create Offer)
  public async createOfflineOffer(): Promise<string> {
    this.destroy();
    this.isHost = true;
    this.isOfflineDirect = true;
    this.localPeerId = 'offline-host';
    this.onStatusChange?.('connecting', 'Generating offline offer...');

    const pc = new RTCPeerConnection({ iceServers: [] });
    this.rtcPc = pc;
    const dc = pc.createDataChannel('chess-arena', { ordered: true });
    this.wireDataChannel(dc, 'offline-guest');

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await this.waitForIceComplete(pc, 1500);

    if (!pc.localDescription) {
      throw new Error('Failed to generate local WebRTC offer');
    }
    this.onStatusChange?.('connecting', 'Share Offer Code with friend');
    return encodeSignalPayload(pc.localDescription);
  }

  // Raw WebRTC No-Internet Hotspot Direct Connect (Host side: Step 3 Accept Answer)
  public async acceptOfflineAnswer(answerCode: string): Promise<void> {
    if (!this.rtcPc) throw new Error('No pending offline host session');
    const desc = decodeSignalPayload(answerCode);
    await this.rtcPc.setRemoteDescription(desc);
  }

  // Raw WebRTC No-Internet Hotspot Direct Connect (Guest side: Step 2 Accept Offer & Create Answer)
  public async acceptOfflineOfferAndCreateAnswer(offerCode: string): Promise<string> {
    this.destroy();
    this.isHost = false;
    this.isOfflineDirect = true;
    this.localPeerId = 'offline-guest';
    this.onStatusChange?.('connecting', 'Joining offline session...');

    const pc = new RTCPeerConnection({ iceServers: [] });
    this.rtcPc = pc;
    pc.ondatachannel = (ev) => {
      this.wireDataChannel(ev.channel, 'offline-host');
    };

    const remoteOffer = decodeSignalPayload(offerCode);
    await pc.setRemoteDescription(remoteOffer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await this.waitForIceComplete(pc, 1500);

    if (!pc.localDescription) {
      throw new Error('Failed to generate offline answer');
    }
    this.onStatusChange?.('connecting', 'Show Answer Code to Host');
    return encodeSignalPayload(pc.localDescription);
  }

  private waitForIceComplete(pc: RTCPeerConnection, timeoutMs: number): Promise<void> {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') {
        resolve();
        return;
      }
      const timer = setTimeout(resolve, timeoutMs);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === 'complete') {
          clearTimeout(timer);
          resolve();
        }
      };
    });
  }

  private wireDataChannel(dc: RTCDataChannel, remotePeerId: string) {
    this.rtcDc = dc;
    dc.onopen = () => {
      this.onStatusChange?.('connected', 'Offline Direct Link Active');
    };
    dc.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as WireMessage;
        this.onMessage?.(msg, remotePeerId);
      } catch {
        // ignore malformed
      }
    };
    dc.onclose = () => {
      this.onStatusChange?.('error', 'Offline link closed');
      this.onPeerDisconnected?.(remotePeerId);
    };
  }

  public send(msg: WireMessage, excludePeerId?: string) {
    if (this.isOfflineDirect) {
      if (this.rtcDc && this.rtcDc.readyState === 'open') {
        this.rtcDc.send(JSON.stringify(msg));
      }
      return;
    }

    if (this.isHost) {
      for (const [pid, conn] of this.clientConns.entries()) {
        if (pid === excludePeerId) continue;
        if (conn.open) {
          conn.send(msg);
        }
      }
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(msg);
    }
  }

  public sendToPeer(peerId: string, msg: WireMessage) {
    if (this.isOfflineDirect) {
      this.send(msg);
      return;
    }
    const conn = this.clientConns.get(peerId);
    if (conn && conn.open) {
      conn.send(msg);
    }
  }

  public destroy() {
    if (this.hostConn) {
      try {
        this.hostConn.close();
      } catch {}
      this.hostConn = null;
    }
    for (const conn of this.clientConns.values()) {
      try {
        conn.close();
      } catch {}
    }
    this.clientConns.clear();
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {}
      this.peer = null;
    }
    if (this.rtcDc) {
      try {
        this.rtcDc.close();
      } catch {}
      this.rtcDc = null;
    }
    if (this.rtcPc) {
      try {
        this.rtcPc.close();
      } catch {}
      this.rtcPc = null;
    }
  }
}
