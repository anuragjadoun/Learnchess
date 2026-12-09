import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Check,
  Copy,
  Globe,
  MessageCircle,
  Play,
  QrCode,
  Share2,
  Shield,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { GameMode, PieceColor, TeamMember, TimeControl, UserProfile } from '../types/chess';
import { LobbyState } from '../network/p2pManager';
import { AvatarSVG } from './AvatarSVG';

interface MultiplayerLobbyProps {
  lobby: LobbyState | null;
  isHost: boolean;
  localPeerId: string;
  userProfile: UserProfile;
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'error';
  statusText: string;
  timeControls: TimeControl[];
  selectedMode: GameMode;
  onModeSelect: (mode: GameMode) => void;
  onCreateRoom: (mode: GameMode) => Promise<void>;
  onJoinRoom: (code: string, requestedTeam?: PieceColor, asPartner?: boolean) => Promise<void>;
  onClaimSlot: (color: PieceColor, role: 'primary' | 'partner') => void;
  onChangeTimeControl: (tc: TimeControl) => void;
  onStartGame: () => void;
  onLeaveLobby: () => void;
  onBackHome?: () => void;
  offlineOfferCode: string;
  offlineAnswerCode: string;
  onCreateOfflineOffer: () => Promise<void>;
  onAcceptOfflineOffer: (offer: string) => Promise<void>;
  onAcceptOfflineAnswer: (answer: string) => Promise<void>;
}

export const MultiplayerLobbyPanel: React.FC<MultiplayerLobbyProps> = ({
  lobby,
  isHost,
  localPeerId,
  connectionStatus,
  statusText,
  timeControls,
  selectedMode,
  onModeSelect,
  onCreateRoom,
  onJoinRoom,
  onClaimSlot,
  onChangeTimeControl,
  onStartGame,
  onLeaveLobby,
  onBackHome,
  offlineOfferCode,
  offlineAnswerCode,
  onCreateOfflineOffer,
  onAcceptOfflineOffer,
  onAcceptOfflineAnswer,
}) => {
  const [joinInput, setJoinInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showOfflineDirect, setShowOfflineDirect] = useState(false);
  const [pasteOfferInput, setPasteOfferInput] = useState('');
  const [pasteAnswerInput, setPasteAnswerInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleShareInvite = async (url: string, title: string) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: 'Join my chess match on WoodBoard Chess!', url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    copyText('share-' + title, url);
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = joinInput.trim().toUpperCase();
    if (!raw) return;
    setErrorMsg(null);
    setBusy(true);
    try {
      if (raw.endsWith('-W')) {
        await onJoinRoom(raw.slice(0, -2), 'w', true);
      } else if (raw.endsWith('-B')) {
        await onJoinRoom(raw.slice(0, -2), 'b', true);
      } else {
        await onJoinRoom(raw);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to join room');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateClick = async (mode: GameMode) => {
    setErrorMsg(null);
    setBusy(true);
    onModeSelect(mode);
    try {
      await onCreateRoom(mode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not create room');
    } finally {
      setBusy(false);
    }
  };

  const renderSlot = (
    member: TeamMember | null,
    color: PieceColor,
    role: 'primary' | 'partner',
    label: string
  ) => {
    const isMe = member?.peerId === localPeerId;
    const isPartnerInvite = role === 'partner' && !member && lobby;
    const inviteUrl = lobby
      ? `${window.location.origin}/?room=${lobby.roomCode}&team=${color}`
      : '';
    const partnerCode = lobby ? `${lobby.roomCode}-${color.toUpperCase()}` : '';

    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-[#302E2B] border border-white/10 p-3">
        <div className="flex items-center gap-3 min-w-0">
          {member ? (
            <AvatarSVG avatarId={member.avatarId} size={40} />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[#262421] border border-dashed border-white/20 flex items-center justify-center text-[#BAB6B0]">
              <UserPlus className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs text-[#BAB6B0]">{label}</div>
            <div className="text-sm font-semibold text-white truncate">
              {member ? (
                <>
                  {member.name}
                  {isMe && <span className="text-[#81B64C] ml-1.5 text-xs font-normal">(You)</span>}
                </>
              ) : (
                <span className="text-[#8F8B84] font-normal">Open Slot</span>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1.5">
          {!member && lobby && (
            <button
              type="button"
              onClick={() => onClaimSlot(color, role)}
              className="px-3 py-1.5 rounded-lg bg-[#262421] hover:bg-[#3A3733] text-xs font-medium text-white whitespace-nowrap"
            >
              Take Seat
            </button>
          )}
          {isPartnerInvite && (
            <button
              type="button"
              onClick={() => handleShareInvite(inviteUrl, `Join ${color === 'w' ? 'White' : 'Black'} Team`)}
              className="px-3 py-1.5 rounded-lg bg-[#81B64C]/25 hover:bg-[#81B64C]/35 text-xs font-semibold text-[#B4E37D] border border-[#81B64C]/40 flex items-center gap-1.5 whitespace-nowrap"
              title={`Partner Code: ${partnerCode}`}
            >
              {copiedKey === `share-Join ${color === 'w' ? 'White' : 'Black'} Team` ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  + Invite Partner
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  if (lobby) {
    const shareRoomUrl = `${window.location.origin}/?room=${lobby.roomCode}`;
    const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
      `Play chess with me on WoodBoard Chess! Room Code: ${lobby.roomCode} — Tap to join: ${shareRoomUrl}`
    )}`;
    const hasWhite = Boolean(lobby.whitePrimary || lobby.whitePartner);
    const hasBlack = Boolean(lobby.blackPrimary || lobby.blackPartner);
    const canStart = isHost && hasWhite && hasBlack;

    return (
      <div className="bg-[#262421] border border-white/10 rounded-xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="text-xs text-[#BAB6B0]">
              {lobby.mode === 'online'
                ? 'Online Play Room'
                : lobby.mode === 'lan'
                ? 'Same Wi-Fi (LAN) Room'
                : 'Hotspot Local Room'}
              {' · '}
              {statusText || 'Ready'}
            </div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
              Pre-Game Co-op Lobby
              <span className="font-mono-tabular text-base text-[#EBECD0] bg-[#302E2B] px-2.5 py-0.5 rounded-md border border-white/15">
                {lobby.roomCode}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => copyText('room-code', lobby.roomCode)}
              className="px-3 py-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1.5 whitespace-nowrap"
            >
              {copiedKey === 'room-code' ? <Check className="w-3.5 h-3.5 text-[#81B64C]" /> : <Copy className="w-3.5 h-3.5" />}
              Copy Code
            </button>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-lg bg-[#25D366] hover:bg-[#22C35E] text-xs font-bold text-[#161512] flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => handleShareInvite(shareRoomUrl, 'WoodBoard Chess Match')}
              className="btn-chess-primary px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5" />
              {copiedKey === 'share-WoodBoard Chess Match' ? 'Link Copied!' : 'Share Link'}
            </button>
            <button
              type="button"
              onClick={onLeaveLobby}
              className="p-2 rounded-lg bg-[#302E2B] hover:bg-red-500/20 text-[#C8C5C0] hover:text-red-300"
              aria-label="Leave Lobby"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#302E2B] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-sm bg-white border border-black/30 inline-block" />
                <h3 className="text-sm font-bold text-white">White Team</h3>
              </div>
              <span className="text-xs text-[#BAB6B0]">Partner Code: {lobby.roomCode}-W</span>
            </div>
            {renderSlot(lobby.whitePrimary, 'w', 'primary', 'Primary Player')}
            {renderSlot(lobby.whitePartner, 'w', 'partner', 'Co-op Partner (Shared Control)')}
          </div>

          <div className="rounded-xl bg-[#302E2B] border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-sm bg-[#312E2B] border border-white/30 inline-block" />
                <h3 className="text-sm font-bold text-white">Black Team</h3>
              </div>
              <span className="text-xs text-[#BAB6B0]">Partner Code: {lobby.roomCode}-B</span>
            </div>
            {renderSlot(lobby.blackPrimary, 'b', 'primary', 'Primary Player')}
            {renderSlot(lobby.blackPartner, 'b', 'partner', 'Co-op Partner (Shared Control)')}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#BAB6B0] mr-1">Clock:</span>
            {timeControls.map((tc) => (
              <button
                key={tc.id}
                type="button"
                disabled={!isHost}
                onClick={() => onChangeTimeControl(tc)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  lobby.timeControl.id === tc.id
                    ? 'bg-[#81B64C] text-white'
                    : 'bg-[#302E2B] text-[#C8C5C0] hover:bg-[#3A3733] disabled:opacity-60'
                }`}
              >
                {tc.label}
              </button>
            ))}
          </div>

          {isHost ? (
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartGame}
              className="btn-chess-primary px-6 py-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {canStart ? 'Start Match' : 'Waiting for Opponent Seat'}
            </button>
          ) : (
            <div className="text-xs text-[#EBECD0] font-medium">
              Waiting for host to start the match...
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 bg-[#262421] border border-white/10 rounded-xl p-4">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="p-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-white"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <div>
          <h2 className="text-lg font-bold text-white">Multiplayer &amp; 2v2 Co-op Lobby</h2>
          <p className="text-xs text-[#BAB6B0]">
            Challenge friends Online, over Same Wi-Fi, or on an Offline Hotspot.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleCreateClick('online')}
          disabled={busy}
          className={`text-left p-4 rounded-xl border transition-colors ${
            selectedMode === 'online'
              ? 'bg-[#262421] border-[#81B64C]'
              : 'bg-[#262421] border-white/10 hover:border-white/25'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Globe className="w-5 h-5 text-[#81B64C]" />
            <span className="text-xs text-[#BAB6B0]">Mode A</span>
          </div>
          <div className="font-bold text-white text-base">Play Online (Anywhere)</div>
          <p className="text-xs text-[#BAB6B0] mt-1">
            Create a 6-char room code or share a 1-tap WhatsApp / Invite link.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleCreateClick('lan')}
          disabled={busy}
          className={`text-left p-4 rounded-xl border transition-colors ${
            selectedMode === 'lan'
              ? 'bg-[#262421] border-[#81B64C]'
              : 'bg-[#262421] border-white/10 hover:border-white/25'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Wifi className="w-5 h-5 text-[#EBECD0]" />
            <span className="text-xs text-[#BAB6B0]">Mode B</span>
          </div>
          <div className="font-bold text-white text-base">Same Wi-Fi (LAN)</div>
          <p className="text-xs text-[#BAB6B0] mt-1">
            Fast local room creation on the same Wi-Fi router with peer sync.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleCreateClick('hotspot')}
          disabled={busy}
          className={`text-left p-4 rounded-xl border transition-colors ${
            selectedMode === 'hotspot'
              ? 'bg-[#262421] border-[#81B64C]'
              : 'bg-[#262421] border-white/10 hover:border-white/25'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span className="text-xs text-[#BAB6B0]">Mode C</span>
          </div>
          <div className="font-bold text-white text-base">Hotspot (Offline Local)</div>
          <p className="text-xs text-[#BAB6B0] mt-1">
            Play on a phone hotspot via Room Code or Offline SDP Direct Connect.
          </p>
        </button>
      </div>

      <div className="bg-[#262421] border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">Join by Room or Partner Code</h3>
            <p className="text-xs text-[#BAB6B0]">
              Enter a 6-character code (e.g. <span className="font-mono-tabular text-[#EBECD0]">K7P4XM</span>) or add <span className="font-mono-tabular text-[#EBECD0]">-W / -B</span> to join as a 2v2 co-op partner.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOfflineDirect((v) => !v)}
            className="px-3 py-2 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBECD0] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
          >
            <WifiOff className="w-3.5 h-3.5" />
            {showOfflineDirect ? 'Hide Direct Hotspot QR' : 'Direct Hotspot QR Connect'}
          </button>
        </div>

        <form onSubmit={handleJoinSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={joinInput}
            onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
            placeholder="Enter Room Code (e.g. X9K2LP or X9K2LP-W)"
            className="flex-1 bg-[#302E2B] border border-white/15 focus:border-[#81B64C] rounded-xl px-4 py-3 text-sm font-mono-tabular text-white placeholder-[#8F8B84] outline-none"
          />
          <button
            type="submit"
            disabled={busy || !joinInput.trim()}
            className="btn-chess-primary px-5 py-3 rounded-xl text-sm disabled:opacity-45 whitespace-nowrap"
          >
            {busy ? 'Connecting...' : 'Join Match'}
          </button>
        </form>

        {errorMsg && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-2.5 text-xs text-red-200 flex items-center gap-2">
            <Shield className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {connectionStatus === 'connecting' && (
          <div className="text-xs text-[#EBECD0] font-medium">{statusText}</div>
        )}
      </div>

      {showOfflineDirect && (
        <div className="bg-[#262421] border border-amber-500/30 rounded-xl p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-[#EBECD0] flex items-center gap-2">
              <QrCode className="w-4 h-4" />
              Direct Hotspot Connect (No Internet Needed)
            </h3>
            <p className="text-xs text-[#BAB6B0] mt-1">
              Play face-to-face on a phone hotspot even with mobile data off. Share the QR or code between both phones.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#302E2B] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-bold text-white">Host Device (Player 1)</div>
              <button
                type="button"
                onClick={() => onCreateOfflineOffer().catch((e) => setErrorMsg(e.message))}
                className="btn-chess-primary w-full py-2.5 px-4 rounded-lg text-xs"
              >
                1. Generate Offline Offer Code &amp; QR
              </button>

              {offlineOfferCode && (
                <div className="space-y-3 pt-2">
                  <div className="flex justify-center bg-white p-3 rounded-xl w-fit mx-auto">
                    <QRCodeSVG value={offlineOfferCode} size={140} />
                  </div>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={offlineOfferCode}
                      className="flex-1 bg-[#262421] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] font-mono-tabular text-[#C8C5C0]"
                    />
                    <button
                      type="button"
                      onClick={() => copyText('sdp-offer', offlineOfferCode)}
                      className="px-3 py-1.5 rounded-lg bg-[#383531] text-xs font-medium text-white"
                    >
                      {copiedKey === 'sdp-offer' ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <label className="block text-xs text-[#BAB6B0]">
                      3. Paste Friend&apos;s Answer Code to Connect:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={pasteAnswerInput}
                        onChange={(e) => setPasteAnswerInput(e.target.value)}
                        placeholder="Paste Answer Code..."
                        className="flex-1 bg-[#262421] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono-tabular text-white"
                      />
                      <button
                        type="button"
                        onClick={() => onAcceptOfflineAnswer(pasteAnswerInput).catch((e) => setErrorMsg(e.message))}
                        className="btn-chess-primary px-3 py-2 rounded-lg text-xs"
                      >
                        Connect
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl bg-[#302E2B] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-bold text-white">Guest Device (Player 2)</div>
              <label className="block text-xs text-[#BAB6B0]">
                2. Paste Host&apos;s Offer Code:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pasteOfferInput}
                  onChange={(e) => setPasteOfferInput(e.target.value)}
                  placeholder="Paste Host Offer Code..."
                  className="flex-1 bg-[#262421] border border-white/15 rounded-lg px-3 py-2 text-xs font-mono-tabular text-white"
                />
                <button
                  type="button"
                  onClick={() => onAcceptOfflineOffer(pasteOfferInput).catch((e) => setErrorMsg(e.message))}
                  className="btn-chess-primary px-3 py-2 rounded-lg text-xs whitespace-nowrap"
                >
                  Create Answer
                </button>
              </div>

              {offlineAnswerCode && (
                <div className="space-y-3 pt-2">
                  <div className="flex justify-center bg-white p-3 rounded-xl w-fit mx-auto">
                    <QRCodeSVG value={offlineAnswerCode} size={140} />
                  </div>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={offlineAnswerCode}
                      className="flex-1 bg-[#262421] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] font-mono-tabular text-[#C8C5C0]"
                    />
                    <button
                      type="button"
                      onClick={() => copyText('sdp-answer', offlineAnswerCode)}
                      className="px-3 py-1.5 rounded-lg bg-[#383531] text-xs font-medium text-white"
                    >
                      {copiedKey === 'sdp-answer' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
