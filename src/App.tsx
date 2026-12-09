import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Flame,
  Globe,
  GraduationCap,
  Home,
  MessageCircle,
  MessageSquare,
  MessageSquareOff,
  Play,
  Puzzle,
  RotateCcw,
  Share2,
  Shuffle,
  Swords,
  Trophy,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppLogo } from './components/AppLogo';
import { AvatarSVG } from './components/AvatarSVG';
import { LearnHub } from './components/LearnHub';
import { MatchArena } from './components/MatchArena';
import { MultiplayerLobbyPanel } from './components/MultiplayerLobbyModal';
import { ProfileModal } from './components/ProfileModal';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { SplashIntro } from './components/SplashIntro';
import { StatsAndAnalysis } from './components/StatsAndAnalysis';
import { BOTS } from './engine/chessAI';
import { TACTICS_CHAPTERS } from './data/learnContent';
import { navManager, AppNavState } from './navigation/navigationManager';
import { generateRoomCode, LobbyState, P2PSession, WireMessage } from './network/p2pManager';
import {
  BotProfile,
  GameMode,
  MatchAnalysisSummary,
  MatchRecord,
  PieceColor,
  TimeControl,
  UserProfile,
} from './types/chess';
import { chessAudio } from './utils/audio';
import {
  clearMatchHistory,
  computeStats,
  hasCompletedOnboarding,
  loadCompletedPuzzles,
  loadMatchHistory,
  loadUserProfile,
  markPuzzleCompleted,
  saveMatchRecord,
  saveUserProfile,
  setOnboarded,
} from './utils/storage';

type ActiveSection = 'home' | 'new-game' | 'puzzles' | 'learn' | 'stats' | 'multiplayer';
type NewGameModeOption = 'bots' | 'online' | 'lan' | 'hotspot' | 'friend';

const TIME_CONTROLS: TimeControl[] = [
  { id: 'blitz-3', label: '3 min Blitz', minutes: 3, increment: 0, category: 'Blitz' },
  { id: 'rapid-10', label: '10 min Rapid', minutes: 10, increment: 0, category: 'Rapid' },
  { id: 'classical-30', label: '30 min Classical', minutes: 30, increment: 0, category: 'Classical' },
  { id: 'untimed', label: 'Untimed', minutes: 0, increment: 0, category: 'Untimed' },
];

function scrollToTopNow() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function App() {
  const mainRef = useRef<HTMLElement>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const p = loadUserProfile();
    chessAudio.setEnabled(p.soundEnabled);
    return p;
  });
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState(false);

  const [matches, setMatches] = useState<MatchRecord[]>(() => loadMatchHistory());
  const [completedPuzzles, setCompletedPuzzles] = useState<string[]>(() => loadCompletedPuzzles());

  // New Game Setup State
  const [newGameMode, setNewGameMode] = useState<NewGameModeOption>('bots');
  const [showBotRoster, setShowBotRoster] = useState(false);
  const [selectedBot, setSelectedBot] = useState<BotProfile>(BOTS[2]); // Viper 1200 default
  const [botSideChoice, setBotSideChoice] = useState<'w' | 'b' | 'random'>('w');
  const [timeControl, setTimeControl] = useState<TimeControl>(TIME_CONTROLS[1]); // 10 min Rapid default
  const [partnerInviteBusy, setPartnerInviteBusy] = useState(false);
  const [partnerCopied, setPartnerCopied] = useState(false);

  // Active Match State
  const [activeMatch, setActiveMatch] = useState<{
    mode: GameMode;
    timeControl: TimeControl;
    bot?: BotProfile;
    playerColor: PieceColor;
    whiteName: string;
    whiteAvatarId: string;
    whitePartnerName?: string;
    blackName: string;
    blackAvatarId: string;
    blackPartnerName?: string;
  } | null>(null);

  // Multiplayer & 2v2 Co-op P2P State
  const p2pRef = useRef<P2PSession | null>(null);
  const [mpMode, setMpMode] = useState<GameMode>('online');
  const [lobby, setLobby] = useState<LobbyState | null>(null);
  const [localPeerId, setLocalPeerId] = useState('');
  const [connStatus, setConnStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [connStatusText, setConnStatusText] = useState('');
  const [offlineOfferCode, setOfflineOfferCode] = useState('');
  const [offlineAnswerCode, setOfflineAnswerCode] = useState('');

  const stats = useMemo(() => computeStats(matches), [matches]);
  const totalPuzzlesCount = useMemo(
    () => TACTICS_CHAPTERS.reduce((acc, ch) => acc + ch.puzzles.length, 0),
    []
  );

  const [navState, setNavState] = useState<AppNavState>(() => {
    const initial: AppNavState = { section: 'home' };
    navManager.init(initial, {
      onShowExitToast: () => {
        // Show exit toast banner
        setExitToastVisible(true);
        window.setTimeout(() => setExitToastVisible(false), 2000);
      },
      isMatchOngoing: () => Boolean(activeMatch && !matchEndedRef.current),
      onInterceptMatchExit: () => setShowLeaveMatchConfirm(true),
    });
    return navManager.getState();
  });

  const [exitToastVisible, setExitToastVisible] = useState(false);
  const [showLeaveMatchConfirm, setShowLeaveMatchConfirm] = useState(false);
  const matchEndedRef = useRef(false);

  useEffect(() => {
    return navManager.subscribe((st) => {
      setNavState(st);
      if (st.inMatch === false) {
        setActiveMatch(null);
      }
    });
  }, []);

  const section = navState.section;
  const selectedAnalysisMatchId = navState.selectedAnalysisMatchId ?? null;

  const navigateTo = (nextSection: ActiveSection) => {
    navManager.pushState({
      section: nextSection,
      selectedAnalysisMatchId: nextSection === 'stats' ? selectedAnalysisMatchId : null,
      openChapterIdx: null,
      openTrapId: null,
    });
  };

  // Prompt first-launch profile setup gently after splash finishes (if not joining a room link)
  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    const params = new URLSearchParams(window.location.search);
    if (!hasCompletedOnboarding() && !params.get('room')) {
      setIsFirstLaunch(true);
      setShowProfileModal(true);
    }
  }, []);

  const handleSaveProfile = (updated: UserProfile) => {
    setProfile(updated);
    saveUserProfile(updated);
    chessAudio.setEnabled(updated.soundEnabled);
    setOnboarded(true);
    setIsFirstLaunch(false);
  };

  const handleToggleSound = (val: boolean) => {
    const updated = { ...profile, soundEnabled: val };
    setProfile(updated);
    saveUserProfile(updated);
    chessAudio.setEnabled(val);
  };

  const handleToggleChat = (val: boolean) => {
    const updated = { ...profile, chatEnabled: val };
    setProfile(updated);
    saveUserProfile(updated);
  };

  const handleToggleCoordinates = (val: boolean) => {
    const updated = { ...profile, showCoordinates: val };
    setProfile(updated);
    saveUserProfile(updated);
  };

  const getP2PSession = () => {
    if (!p2pRef.current) {
      p2pRef.current = new P2PSession();
    }
    return p2pRef.current;
  };

  const launchLobbyGame = useCallback(
    (finalLobby: LobbyState, myPeerId: string) => {
      const amWhite =
        finalLobby.whitePrimary?.peerId === myPeerId ||
        finalLobby.whitePartner?.peerId === myPeerId;
      const myColor: PieceColor = amWhite ? 'w' : 'b';

      matchEndedRef.current = false;
      setActiveMatch({
        mode: finalLobby.mode,
        timeControl: finalLobby.timeControl,
        playerColor: myColor,
        whiteName: finalLobby.whitePrimary?.name || finalLobby.whitePartner?.name || 'White',
        whiteAvatarId: finalLobby.whitePrimary?.avatarId || finalLobby.whitePartner?.avatarId || 'av-01',
        whitePartnerName: finalLobby.whitePartner?.name,
        blackName: finalLobby.blackPrimary?.name || finalLobby.blackPartner?.name || 'Black',
        blackAvatarId: finalLobby.blackPrimary?.avatarId || finalLobby.blackPartner?.avatarId || 'av-02',
        blackPartnerName: finalLobby.blackPartner?.name,
      });
      navManager.pushState({ section: 'multiplayer', inMatch: true });
    },
    []
  );

  const bindLobbyListeners = useCallback(
    (session: P2PSession, initialLobby?: LobbyState) => {
      let currentLobbyRef = initialLobby || null;

      session.onStatusChange = (st, detail) => {
        setConnStatus(st);
        setConnStatusText(detail || '');
      };

      session.onPeerDisconnected = (pid) => {
        if (session.isHost && currentLobbyRef && !currentLobbyRef.started) {
          const next: LobbyState = { ...currentLobbyRef };
          if (next.whitePrimary?.peerId === pid) next.whitePrimary = null;
          if (next.whitePartner?.peerId === pid) next.whitePartner = null;
          if (next.blackPrimary?.peerId === pid) next.blackPrimary = null;
          if (next.blackPartner?.peerId === pid) next.blackPartner = null;
          currentLobbyRef = next;
          setLobby(next);
          session.send({ type: 'LOBBY_SYNC', lobby: next });
        }
      };

      session.onMessage = (msg: WireMessage, fromPeerId: string) => {
        if (msg.type === 'HELLO' && session.isHost && currentLobbyRef) {
          const next: LobbyState = { ...currentLobbyRef };
          const guestMember = {
            peerId: fromPeerId,
            name: msg.member.name,
            avatarId: msg.member.avatarId,
          };

          if (msg.asPartner && msg.requestedTeam) {
            if (msg.requestedTeam === 'w') {
              if (!next.whitePartner) next.whitePartner = { ...guestMember, color: 'w', role: 'partner' };
              else if (!next.whitePrimary) next.whitePrimary = { ...guestMember, color: 'w', role: 'primary' };
            } else {
              if (!next.blackPartner) next.blackPartner = { ...guestMember, color: 'b', role: 'partner' };
              else if (!next.blackPrimary) next.blackPrimary = { ...guestMember, color: 'b', role: 'primary' };
            }
          } else {
            if (!next.blackPrimary) next.blackPrimary = { ...guestMember, color: 'b', role: 'primary' };
            else if (!next.whitePrimary) next.whitePrimary = { ...guestMember, color: 'w', role: 'primary' };
            else if (!next.whitePartner) next.whitePartner = { ...guestMember, color: 'w', role: 'partner' };
            else if (!next.blackPartner) next.blackPartner = { ...guestMember, color: 'b', role: 'partner' };
          }

          currentLobbyRef = next;
          setLobby(next);
          session.send({ type: 'LOBBY_SYNC', lobby: next });
        } else if (msg.type === 'CLAIM_SLOT' && session.isHost && currentLobbyRef) {
          const next: LobbyState = { ...currentLobbyRef };
          const existing =
            [next.whitePrimary, next.whitePartner, next.blackPrimary, next.blackPartner].find(
              (m) => m?.peerId === msg.peerId
            ) || null;
          if (!existing) return;

          if (next.whitePrimary?.peerId === msg.peerId) next.whitePrimary = null;
          if (next.whitePartner?.peerId === msg.peerId) next.whitePartner = null;
          if (next.blackPrimary?.peerId === msg.peerId) next.blackPrimary = null;
          if (next.blackPartner?.peerId === msg.peerId) next.blackPartner = null;

          const moved = { ...existing, color: msg.color, role: msg.role };
          if (msg.color === 'w' && msg.role === 'primary' && !next.whitePrimary) next.whitePrimary = moved;
          else if (msg.color === 'w' && msg.role === 'partner' && !next.whitePartner) next.whitePartner = moved;
          else if (msg.color === 'b' && msg.role === 'primary' && !next.blackPrimary) next.blackPrimary = moved;
          else if (msg.color === 'b' && msg.role === 'partner' && !next.blackPartner) next.blackPartner = moved;

          currentLobbyRef = next;
          setLobby(next);
          session.send({ type: 'LOBBY_SYNC', lobby: next });
        } else if (msg.type === 'LOBBY_SYNC') {
          currentLobbyRef = msg.lobby;
          setLobby(msg.lobby);
        } else if (msg.type === 'START_GAME') {
          currentLobbyRef = msg.lobby;
          setLobby(msg.lobby);
          launchLobbyGame(msg.lobby, session.localPeerId);
        }
      };
    },
    [launchLobbyGame]
  );

  const handleCreateRoom = async (mode: GameMode) => {
    const session = getP2PSession();
    const code = generateRoomCode();
    const pid = await session.hostRoom(code);
    setLocalPeerId(pid);

    const newLobby: LobbyState = {
      roomCode: code,
      mode,
      timeControl,
      whitePrimary: {
        peerId: pid,
        name: profile.displayName,
        avatarId: profile.avatarId,
        color: 'w',
        role: 'primary',
      },
      whitePartner: null,
      blackPrimary: null,
      blackPartner: null,
      started: false,
    };
    setLobby(newLobby);
    bindLobbyListeners(session, newLobby);
  };

  const handleJoinRoom = async (
    code: string,
    requestedTeam?: PieceColor,
    asPartner?: boolean
  ) => {
    const session = getP2PSession();
    const pid = await session.joinRoom(code);
    setLocalPeerId(pid);
    bindLobbyListeners(session);
    session.send({
      type: 'HELLO',
      member: { id: profile.id, name: profile.displayName, avatarId: profile.avatarId },
      requestedTeam,
      asPartner,
    });
  };

  // Auto-join from shareable invite link (?room=CODE&team=w)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    const teamParam = params.get('team');
    if (roomParam) {
      navManager.pushState({ section: 'multiplayer' });
      const teamColor = teamParam === 'w' || teamParam === 'b' ? teamParam : undefined;
      handleJoinRoom(roomParam, teamColor, Boolean(teamColor)).catch(() => {
        // user can retry inside Multiplayer panel
      });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Invite Partner directly from New Game Pre-Game Settings
  const handleInvitePartnerOnNewGame = async () => {
    setPartnerInviteBusy(true);
    try {
      if (!lobby) {
        const targetMode: GameMode =
          newGameMode === 'lan' || newGameMode === 'hotspot' ? newGameMode : 'online';
        setMpMode(targetMode);
        await handleCreateRoom(targetMode);
      }
    } catch {
      // handled gracefully
    } finally {
      setPartnerInviteBusy(false);
    }
  };

  const copyPartnerInvite = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setPartnerCopied(true);
    setTimeout(() => setPartnerCopied(false), 1800);
  };

  // Offline Direct WebRTC fallback handlers
  const handleCreateOfflineOffer = async () => {
    const session = getP2PSession();
    const offer = await session.createOfflineOffer();
    setOfflineOfferCode(offer);
    setLocalPeerId('offline-host');
    const newLobby: LobbyState = {
      roomCode: 'DIRECT',
      mode: 'hotspot',
      timeControl,
      whitePrimary: {
        peerId: 'offline-host',
        name: profile.displayName,
        avatarId: profile.avatarId,
        color: 'w',
        role: 'primary',
      },
      whitePartner: null,
      blackPrimary: null,
      blackPartner: null,
      started: false,
    };
    bindLobbyListeners(session, newLobby);
    session.onStatusChange = (st, detail) => {
      setConnStatus(st);
      setConnStatusText(detail || '');
      if (st === 'connected') {
        setLobby(newLobby);
      }
    };
  };

  const handleAcceptOfflineOffer = async (offer: string) => {
    const session = getP2PSession();
    const answer = await session.acceptOfflineOfferAndCreateAnswer(offer);
    setOfflineAnswerCode(answer);
    setLocalPeerId('offline-guest');
    bindLobbyListeners(session);
    session.onStatusChange = (st, detail) => {
      setConnStatus(st);
      setConnStatusText(detail || '');
      if (st === 'connected') {
        session.send({
          type: 'HELLO',
          member: { id: profile.id, name: profile.displayName, avatarId: profile.avatarId },
        });
      }
    };
  };

  const handleAcceptOfflineAnswer = async (answer: string) => {
    const session = getP2PSession();
    await session.acceptOfflineAnswer(answer);
  };

  const handleClaimSlot = (color: PieceColor, role: 'primary' | 'partner') => {
    const session = p2pRef.current;
    if (!session || !lobby) return;
    if (session.isHost) {
      session.onMessage?.({ type: 'CLAIM_SLOT', peerId: localPeerId, color, role }, localPeerId);
    } else {
      session.send({ type: 'CLAIM_SLOT', peerId: localPeerId, color, role });
    }
  };

  const handleChangeLobbyTimeControl = (tc: TimeControl) => {
    if (!lobby || !p2pRef.current?.isHost) return;
    const next = { ...lobby, timeControl: tc };
    setLobby(next);
    p2pRef.current.send({ type: 'LOBBY_SYNC', lobby: next });
    bindLobbyListeners(p2pRef.current, next);
  };

  const handleStartLobbyMatch = () => {
    if (!lobby || !p2pRef.current?.isHost) return;
    const startedLobby = { ...lobby, started: true };
    setLobby(startedLobby);
    p2pRef.current.send({ type: 'START_GAME', lobby: startedLobby });
    launchLobbyGame(startedLobby, localPeerId);
  };

  const handleLeaveLobby = () => {
    p2pRef.current?.destroy();
    setLobby(null);
    setConnStatus('idle');
    setConnStatusText('');
    setOfflineOfferCode('');
    setOfflineAnswerCode('');
  };

  const handleStartBotGame = (botOverride?: BotProfile) => {
    const bot = botOverride || selectedBot;
    const chosenColor: PieceColor =
      botSideChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : botSideChoice;

    matchEndedRef.current = false;
    const matchInfo = {
      mode: 'bot' as GameMode,
      timeControl,
      bot,
      playerColor: chosenColor,
      whiteName: chosenColor === 'w' ? profile.displayName : `${bot.name} (${bot.elo})`,
      whiteAvatarId: chosenColor === 'w' ? profile.avatarId : bot.avatarId,
      blackName: chosenColor === 'b' ? profile.displayName : `${bot.name} (${bot.elo})`,
      blackAvatarId: chosenColor === 'b' ? profile.avatarId : bot.avatarId,
    };
    setActiveMatch(matchInfo);
    navManager.pushState({ section: 'home', inMatch: true });
  };

  const handleStartPassAndPlay = () => {
    matchEndedRef.current = false;
    const matchInfo = {
      mode: 'local' as GameMode,
      timeControl,
      playerColor: 'w' as PieceColor,
      whiteName: `${profile.displayName} (White)`,
      whiteAvatarId: profile.avatarId,
      blackName: 'Player 2 (Black)',
      blackAvatarId: 'av-03',
    };
    setActiveMatch(matchInfo);
    navManager.pushState({ section: 'home', inMatch: true });
  };

  const handleStartGameAction = () => {
    if (newGameMode === 'bots') {
      handleStartBotGame();
    } else if (newGameMode === 'friend') {
      handleStartPassAndPlay();
    } else {
      const targetMode: GameMode =
        newGameMode === 'lan' ? 'lan' : newGameMode === 'hotspot' ? 'hotspot' : 'online';
      setMpMode(targetMode);
      navManager.pushState({ section: 'multiplayer' });
    }
  };

  const handleQuickRematchLast = () => {
    const last = matches[0];
    if (!last) {
      handleStartBotGame(BOTS[1]); // Blaze 800 quick match
      return;
    }
    if (last.mode === 'bot') {
      const matchedBot =
        BOTS.find((b) => last.whiteName.includes(b.name) || last.blackName.includes(b.name)) ||
        selectedBot;
      setSelectedBot(matchedBot);
      handleStartBotGame(matchedBot);
    } else if (last.mode === 'local') {
      handleStartPassAndPlay();
    } else {
      setMpMode(last.mode);
      navManager.pushState({ section: 'multiplayer' });
    }
  };

  const handleMatchComplete = (record: MatchRecord) => {
    const updated = saveMatchRecord(record);
    setMatches(updated);
  };

  const handleUpdateAnalysis = (matchId: string, analysis: MatchAnalysisSummary) => {
    const target = matches.find((m) => m.id === matchId);
    if (!target) return;
    const updated = saveMatchRecord({ ...target, analysis });
    setMatches(updated);
  };

  const handlePuzzleSolved = (puzzleId: string) => {
    const updated = markPuzzleCompleted(puzzleId);
    setCompletedPuzzles(updated);
  };

  const openMultiplayerFromNewGame = (mode: GameMode, opt: NewGameModeOption) => {
    setNewGameMode(opt);
    setShowBotRoster(false);
    setMpMode(mode);
    navManager.pushState({ section: 'multiplayer' });
  };

  const bottomTabs: { id: ActiveSection; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { id: 'puzzles', label: 'Puzzles', icon: <Puzzle className="w-5 h-5" /> },
    { id: 'learn', label: 'Learn', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  // FULL-SCREEN 100dvh GAMEPLAY MODE (Hides global header & bottom navigation completely)
  if (activeMatch) {
    return (
      <div className="min-h-[100dvh] bg-[#302E2B] text-white">
        {showSplash && <SplashIntro onComplete={handleSplashComplete} />}
        <MatchArena
          mode={activeMatch.mode}
          timeControl={activeMatch.timeControl}
          userProfile={profile}
          bot={activeMatch.bot}
          p2pSession={p2pRef.current}
          playerColor={activeMatch.playerColor}
          whiteName={activeMatch.whiteName}
          whiteAvatarId={activeMatch.whiteAvatarId}
          whitePartnerName={activeMatch.whitePartnerName}
          blackName={activeMatch.blackName}
          blackAvatarId={activeMatch.blackAvatarId}
          blackPartnerName={activeMatch.blackPartnerName}
          chatEnabled={profile.chatEnabled}
          onToggleChat={handleToggleChat}
          soundEnabled={profile.soundEnabled}
          onToggleSound={handleToggleSound}
          showCoordinates={profile.showCoordinates}
          onToggleCoordinates={handleToggleCoordinates}
          onMatchComplete={handleMatchComplete}
          onOpenAnalysis={(matchId) => {
            setActiveMatch(null);
            matchEndedRef.current = true;
            navManager.pushState({ section: 'stats', selectedAnalysisMatchId: matchId, inMatch: false });
          }}
          onExitMatch={() => {
            setActiveMatch(null);
            if (lobby) {
              setLobby({ ...lobby, started: false });
            }
          }}
        />
      </div>
    );
  }

  const lastMatch = matches[0] || null;
  const partnerInviteUrl = lobby
    ? `${window.location.origin}/?room=${lobby.roomCode}&team=w`
    : '';
  const partnerCode = lobby ? `${lobby.roomCode}-W` : '';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#302E2B] text-white">
      {showSplash && <SplashIntro onComplete={handleSplashComplete} />}

      {/* Top Bar */}
      {section === 'new-game' ? (
        <header className="sticky top-0 z-30 bg-[#262421] border-b border-white/10">
          <div className="max-w-3xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="w-10 h-10 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] flex items-center justify-center text-white"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              New Game
            </h1>
            <button
              type="button"
              onClick={() => {
                setIsFirstLaunch(false);
                setShowProfileModal(true);
              }}
              className="rounded-xl p-1 bg-[#302E2B] border border-white/10"
              aria-label="Profile"
            >
              <AvatarSVG avatarId={profile.avatarId} size={30} />
            </button>
          </div>
        </header>
      ) : (
        <header className="sticky top-0 z-30 bg-[#262421] border-b border-white/10">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-3">
            {/* Left: User 2D Avatar + Win Streak Flame Badge */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsFirstLaunch(false);
                  setShowProfileModal(true);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] border border-white/10 p-1 pr-2 transition-colors"
                title="Edit Profile & Avatar"
              >
                <AvatarSVG avatarId={profile.avatarId} size={28} />
                <span className="flex items-center gap-1 text-xs font-extrabold font-mono-tabular text-amber-400">
                  <Flame className="w-3.5 h-3.5 fill-amber-400/30" />
                  {stats.currentStreak || stats.bestStreak}
                </span>
              </button>
            </div>

            {/* Center: App Brand Logo + Desktop Nav */}
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="flex items-center gap-2 text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
              >
                <AppLogo size={30} />
                <span>WoodBoard</span>
              </button>

              <nav className="hidden md:flex items-center gap-5 text-sm font-semibold">
                {bottomTabs.map((tab) => {
                  const active = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => navigateTo(tab.id)}
                      className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                        active
                          ? 'text-white border-[#81B64C]'
                          : 'text-[#BAB6B0] border-transparent hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right: Compact Install App Icon Button */}
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton iconOnly />
            </div>
          </div>
        </header>
      )}

      {/* Main Content Container */}
      <main
        ref={mainRef}
        className={`flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 pt-4 ${
          section === 'home' ? 'pb-36 md:pb-10' : section === 'new-game' ? 'pb-8' : 'pb-20 md:pb-8'
        }`}
      >
        {/* STEP A: CLEAN CHESS.COM-STYLE HOME SCREEN */}
        {section === 'home' && (
          <div className="space-y-4">
            {/* Greeting & Authentic Chess Subtitle */}
            <div className="flex items-center justify-between gap-3 px-1">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Welcome back, {profile.displayName}
                </h1>
                <p className="text-xs sm:text-sm text-[#BAB6B0] mt-0.5">
                  64 Squares. Pure Strategy. Ready for the next move.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('new-game')}
                className="hidden md:inline-flex btn-chess-primary px-6 py-2.5 rounded-xl text-sm items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Play
              </button>
            </div>

            {/* Featured Banner Card: Tactics & Traps — Train Your Vision */}
            <section className="rounded-2xl bg-[#262421] border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#302E2B] border border-[#81B64C]/40 text-[#81B64C] flex items-center justify-center shrink-0">
                  <Puzzle className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#81B64C]">
                    Sharpen Your Vision · {completedPuzzles.length}/{totalPuzzlesCount} Solved
                  </div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white">
                    Tactics &amp; Traps — Train Your Vision
                  </h2>
                  <p className="text-xs text-[#BAB6B0] mt-0.5">
                    Forks, pins, mating patterns, and grandmaster combinations.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('puzzles')}
                className="btn-chess-primary px-6 py-3 rounded-xl text-sm shrink-0 whitespace-nowrap"
              >
                Solve!
              </button>
            </section>

            {/* Your Performance Row (3 compact dark cards: Wins, Win Rate %, Best Streak) */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold text-[#BAB6B0] px-1">Your Performance</h3>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-xl bg-[#262421] border border-white/10 p-3.5 text-center">
                  <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular text-white">
                    {stats.wins}
                  </div>
                  <div className="text-xs font-semibold text-[#BAB6B0] mt-0.5">Wins</div>
                </div>
                <div className="rounded-xl bg-[#262421] border border-white/10 p-3.5 text-center">
                  <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular text-[#81B64C]">
                    {stats.winRate}%
                  </div>
                  <div className="text-xs font-semibold text-[#BAB6B0] mt-0.5">Win Rate</div>
                </div>
                <div className="rounded-xl bg-[#262421] border border-white/10 p-3.5 text-center">
                  <div className="text-xl sm:text-2xl font-extrabold font-mono-tabular text-amber-400">
                    {stats.bestStreak}
                  </div>
                  <div className="text-xs font-semibold text-[#BAB6B0] mt-0.5">Best Streak</div>
                </div>
              </div>
            </section>

            {/* Quick Challenge / Recent Battle Card */}
            <section className="rounded-2xl bg-[#262421] border border-white/10 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#BAB6B0]">
                  {lastMatch ? 'Recent Battle' : 'Quick Challenge'}
                </span>
                <span className="text-xs font-semibold text-[#81B64C]">
                  {lastMatch ? lastMatch.timeControlLabel : 'Outsmart the Board'}
                </span>
              </div>

              {lastMatch ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarSVG
                      avatarId={
                        lastMatch.playerColor === 'w'
                          ? lastMatch.blackAvatarId
                          : lastMatch.whiteAvatarId
                      }
                      size={44}
                    />
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-bold text-white truncate">
                        vs{' '}
                        {lastMatch.playerColor === 'w'
                          ? lastMatch.blackName
                          : lastMatch.whiteName}
                      </div>
                      <div className="text-xs text-[#BAB6B0]">
                        <span
                          className={
                            lastMatch.result === 'win'
                              ? 'text-[#81B64C] font-bold'
                              : lastMatch.result === 'loss'
                              ? 'text-red-400 font-bold'
                              : 'text-[#EBECD0] font-bold'
                          }
                        >
                          {lastMatch.result === 'win'
                            ? 'Victory'
                            : lastMatch.result === 'loss'
                            ? 'Defeat'
                            : 'Draw'}
                        </span>
                        {' · '}
                        {lastMatch.reason} · {lastMatch.totalMoves} moves
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navManager.pushState({ section: 'stats', selectedAnalysisMatchId: lastMatch.id });
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white transition-colors"
                    >
                      Review
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickRematchLast}
                      className="btn-chess-primary px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Rematch
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <AvatarSVG avatarId={BOTS[1].avatarId} size={46} />
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-bold text-white">
                        {BOTS[1].name} ({BOTS[1].elo})
                      </div>
                      <div className="text-xs text-[#BAB6B0]">
                        {BOTS[1].tagline}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickRematchLast}
                    className="btn-chess-primary px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Challenge {BOTS[1].name}
                  </button>
                </div>
              )}
            </section>

            {/* Quick Access Strip: Learn Chess + Game Review */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigateTo('learn')}
                className="text-left rounded-2xl bg-[#262421] hover:bg-[#2C2A26] border border-white/10 p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#302E2B] text-[#81B64C] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white">Learn Chess</div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      10 Chapters · Rules &amp; 12 Deadly Traps
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => navigateTo('stats')}
                className="text-left rounded-2xl bg-[#262421] hover:bg-[#2C2A26] border border-white/10 p-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#302E2B] text-amber-400 flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white">Stats &amp; Review</div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      {stats.totalMatches} Games · Accuracy &amp; Blunder Check
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
              </button>
            </div>

            {/* Subtle Home Footer */}
            <footer className="pt-3 pb-2 text-center">
              <p className="text-xs font-medium text-[#9E9B96]">
                Designed and developed by Anurag jadoun
              </p>
            </footer>
          </div>
        )}

        {/* STEP B: NEW GAME SCREEN */}
        {section === 'new-game' && (
          <div className="max-w-2xl mx-auto space-y-4">
            {/* Time Control Selector */}
            <section className="rounded-2xl bg-[#262421] border border-white/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#BAB6B0]">Time Control</span>
                <span className="text-xs font-bold text-[#81B64C]">{timeControl.label}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TIME_CONTROLS.map((tc) => {
                  const active = timeControl.id === tc.id;
                  return (
                    <button
                      key={tc.id}
                      type="button"
                      onClick={() => setTimeControl(tc)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors border ${
                        active
                          ? 'bg-[#81B64C] border-[#457524] text-white'
                          : 'bg-[#302E2B] border-white/10 text-[#C8C5C0] hover:text-white'
                      }`}
                    >
                      {tc.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Pre-Game Match Settings Card (Chat Toggle + 2v2 Co-op Partner Invite) */}
            <section className="rounded-2xl bg-[#262421] border border-white/10 p-4 space-y-3">
              <div className="text-xs font-bold text-[#BAB6B0]">Pre-Game Match Settings</div>

              {/* In-Game Chat Toggle */}
              <button
                type="button"
                onClick={() => handleToggleChat(!profile.chatEnabled)}
                className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#302E2B] border border-white/10 px-3.5 py-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  {profile.chatEnabled ? (
                    <MessageSquare className="w-4 h-4 text-[#81B64C]" />
                  ) : (
                    <MessageSquareOff className="w-4 h-4 text-[#9E9B96]" />
                  )}
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white">In-Game Chat</div>
                    <div className="text-[11px] text-[#BAB6B0]">
                      Enable or mute live chat during your match
                    </div>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                    profile.chatEnabled
                      ? 'bg-[#81B64C] text-white'
                      : 'bg-[#262421] text-[#9E9B96] border border-white/10'
                  }`}
                >
                  {profile.chatEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              {/* Team Mode (2v2 Co-op): + Invite Partner to My Side */}
              <div className="rounded-xl bg-[#302E2B] border border-white/10 p-3.5 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-sky-400 shrink-0" />
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-white">Team Mode (2v2 Co-op)</div>
                      <div className="text-[11px] text-[#BAB6B0]">
                        Share control of your pieces with a partner
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={partnerInviteBusy}
                    onClick={handleInvitePartnerOnNewGame}
                    className="px-3.5 py-2 rounded-xl bg-[#81B64C]/20 hover:bg-[#81B64C]/30 border border-[#81B64C]/50 text-xs font-bold text-[#A5D96E] flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    {partnerInviteBusy ? 'Creating Invite...' : '+ Invite Partner to My Side'}
                  </button>
                </div>

                {lobby && (
                  <div className="rounded-xl bg-[#262421] border border-[#81B64C]/40 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#81B64C]">
                        Partner Code: <span className="font-mono-tabular text-white">{partnerCode}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => navManager.pushState({ section: 'multiplayer' })}
                        className="text-xs font-bold text-sky-300 hover:underline"
                      >
                        Open Team Lobby →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyPartnerInvite(partnerInviteUrl)}
                        className="px-3 py-1.5 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1.5"
                      >
                        {partnerCopied ? <Check className="w-3.5 h-3.5 text-[#81B64C]" /> : <Copy className="w-3.5 h-3.5" />}
                        {partnerCopied ? 'Invite Copied!' : 'Copy Partner Link'}
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Join my side in 2v2 Co-op Chess! Partner Code: ${partnerCode} — ${partnerInviteUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-[#25D366] text-xs font-bold text-[#161512] flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Partner
                      </a>
                      {navigator.share && (
                        <button
                          type="button"
                          onClick={() =>
                            navigator.share({
                              title: 'Join my 2v2 Co-op Chess team',
                              url: partnerInviteUrl,
                            }).catch(() => {})
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#302E2B] text-xs font-semibold text-white flex items-center gap-1.5"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          Share
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Primary Green Button: Start Game */}
            <button
              type="button"
              onClick={handleStartGameAction}
              className="btn-chess-primary w-full py-4 px-6 rounded-xl text-base flex items-center justify-center gap-2.5"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                Start Game
                {newGameMode === 'bots'
                  ? ` · vs ${selectedBot.name} (${selectedBot.elo})`
                  : newGameMode === 'friend'
                  ? ' · Pass & Play'
                  : ''}
              </span>
            </button>

            {/* Full-Width Mode Selector Buttons (Stacked cleanly below Start Game) */}
            <section className="space-y-2.5 pt-1">
              <div className="text-xs font-bold text-[#BAB6B0] px-1">Choose Game Mode</div>

              {/* 1. Online (Play Anywhere) */}
              <button
                type="button"
                onClick={() => openMultiplayerFromNewGame('online', 'online')}
                className={`w-full text-left rounded-2xl bg-[#262421] hover:bg-[#2C2A26] border-2 p-4 flex items-center justify-between gap-3 transition-colors ${
                  newGameMode === 'online' ? 'border-[#81B64C]' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#81B64C]/20 text-[#81B64C] flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white">Online (Play Anywhere)</div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      Room code &amp; 1-tap shareable invite link
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
              </button>

              {/* 2. Same Wi-Fi (LAN) */}
              <button
                type="button"
                onClick={() => openMultiplayerFromNewGame('lan', 'lan')}
                className={`w-full text-left rounded-2xl bg-[#262421] hover:bg-[#2C2A26] border-2 p-4 flex items-center justify-between gap-3 transition-colors ${
                  newGameMode === 'lan' ? 'border-[#81B64C]' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white">Same Wi-Fi (LAN)</div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      Instant local network room
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
              </button>

              {/* 3. Offline Hotspot */}
              <button
                type="button"
                onClick={() => openMultiplayerFromNewGame('hotspot', 'hotspot')}
                className={`w-full text-left rounded-2xl bg-[#262421] hover:bg-[#2C2A26] border-2 p-4 flex items-center justify-between gap-3 transition-colors ${
                  newGameMode === 'hotspot' ? 'border-[#81B64C]' : 'border-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <WifiOff className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-white">Offline Hotspot</div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      Play over phone hotspot without internet
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
              </button>

              {/* 4. Play a Friend */}
              <div
                className={`rounded-2xl bg-[#262421] border-2 p-4 space-y-3 transition-colors ${
                  newGameMode === 'friend' ? 'border-[#81B64C]' : 'border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setNewGameMode('friend');
                    setShowBotRoster(false);
                  }}
                  className="w-full text-left flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 text-purple-300 flex items-center justify-center shrink-0">
                      <Swords className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-white">Play a Friend</div>
                      <div className="text-xs text-[#BAB6B0] truncate">
                        Pass &amp; Play on one screen or Direct Invite Link
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#BAB6B0] shrink-0" />
                </button>

                {newGameMode === 'friend' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleStartPassAndPlay}
                      className="btn-chess-primary py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      Pass &amp; Play Now
                    </button>
                    <button
                      type="button"
                      onClick={() => openMultiplayerFromNewGame('online', 'online')}
                      className="py-2.5 px-4 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#81B64C]" />
                      Create Invite Link
                    </button>
                  </div>
                )}
              </div>

              {/* 5. Play Bots (6 New Personalities) */}
              <div
                className={`rounded-2xl bg-[#262421] border-2 p-4 space-y-3 transition-colors ${
                  newGameMode === 'bots' ? 'border-[#81B64C]' : 'border-white/10'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setNewGameMode('bots');
                    setShowBotRoster((v) => !v);
                  }}
                  className="w-full text-left flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <AvatarSVG avatarId={selectedBot.avatarId} size={40} />
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-white flex items-center gap-2">
                        <span>Play Bots</span>
                        <span className="text-xs font-mono-tabular text-[#81B64C]">
                          {selectedBot.name} ({selectedBot.elo})
                        </span>
                      </div>
                      <div className="text-xs text-[#BAB6B0] truncate">
                        Choose your opponent from the Bot Roster (400–2200)
                      </div>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#BAB6B0] shrink-0 transition-transform ${
                      showBotRoster ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showBotRoster && (
                  <div className="space-y-3 pt-2 border-t border-white/10">
                    {/* Side Picker */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#BAB6B0]">Play As</span>
                      <div className="grid grid-cols-3 gap-1.5 bg-[#1D1B19] p-1 rounded-xl border border-white/10 w-48">
                        <button
                          type="button"
                          onClick={() => setBotSideChoice('w')}
                          className={`py-1.5 rounded-lg text-xs font-bold ${
                            botSideChoice === 'w'
                              ? 'bg-[#EBECD0] text-[#262421]'
                              : 'text-[#C8C5C0] hover:text-white'
                          }`}
                        >
                          White
                        </button>
                        <button
                          type="button"
                          onClick={() => setBotSideChoice('random')}
                          className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            botSideChoice === 'random'
                              ? 'bg-[#81B64C] text-white'
                              : 'text-[#C8C5C0] hover:text-white'
                          }`}
                        >
                          <Shuffle className="w-3 h-3" />
                          Auto
                        </button>
                        <button
                          type="button"
                          onClick={() => setBotSideChoice('b')}
                          className={`py-1.5 rounded-lg text-xs font-bold ${
                            botSideChoice === 'b'
                              ? 'bg-[#383531] text-white border border-white/20'
                              : 'text-[#C8C5C0] hover:text-white'
                          }`}
                        >
                          Black
                        </button>
                      </div>
                    </div>

                    {/* 6 New Cool Chess Bots */}
                    <div className="space-y-2">
                      {BOTS.map((bot) => {
                        const active = selectedBot.id === bot.id;
                        return (
                          <button
                            key={bot.id}
                            type="button"
                            onClick={() => setSelectedBot(bot)}
                            className={`w-full text-left rounded-xl p-3 border-2 flex items-center justify-between gap-3 transition-colors ${
                              active
                                ? 'bg-[#302E2B] border-[#81B64C]'
                                : 'bg-[#1D1B19] border-white/10 hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <AvatarSVG avatarId={bot.avatarId} size={42} />
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-white flex items-center gap-2">
                                  <span>{bot.name}</span>
                                  <span className="text-xs font-mono-tabular text-[#81B64C]">
                                    {bot.elo}
                                  </span>
                                </div>
                                <div className="text-xs text-[#BAB6B0] truncate">{bot.tagline}</div>
                              </div>
                            </div>
                            <span className="text-[11px] font-bold text-[#C8C5C0] shrink-0">
                              {bot.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* PUZZLES TAB */}
        {section === 'puzzles' && (
          <LearnHub
            mode="puzzles"
            completedPuzzleIds={completedPuzzles}
            onPuzzleSolved={handlePuzzleSolved}
            showCoordinates={profile.showCoordinates}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {/* LEARN TAB (Basics + 10 Master Chapters + 12 Traps Vault) */}
        {section === 'learn' && (
          <LearnHub
            mode="learn"
            completedPuzzleIds={completedPuzzles}
            onPuzzleSolved={handlePuzzleSolved}
            showCoordinates={profile.showCoordinates}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {/* STATS & GAME REVIEW TAB */}
        {section === 'stats' && (
          <StatsAndAnalysis
            matches={matches}
            selectedMatchId={selectedAnalysisMatchId}
            onSelectMatch={(mId) => navManager.pushState({ section: 'stats', selectedAnalysisMatchId: mId })}
            onUpdateMatchAnalysis={handleUpdateAnalysis}
            onClearHistory={() => {
              clearMatchHistory();
              setMatches([]);
            }}
            showCoordinates={profile.showCoordinates}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {/* MULTIPLAYER LOBBY */}
        {section === 'multiplayer' && (
          <MultiplayerLobbyPanel
            lobby={lobby}
            isHost={Boolean(p2pRef.current?.isHost)}
            localPeerId={localPeerId}
            userProfile={profile}
            connectionStatus={connStatus}
            statusText={connStatusText}
            timeControls={TIME_CONTROLS}
            selectedMode={mpMode}
            onModeSelect={setMpMode}
            onCreateRoom={handleCreateRoom}
            onJoinRoom={handleJoinRoom}
            onClaimSlot={handleClaimSlot}
            onChangeTimeControl={handleChangeLobbyTimeControl}
            onStartGame={handleStartLobbyMatch}
            onLeaveLobby={handleLeaveLobby}
            onBackHome={() => navigateTo('new-game')}
            offlineOfferCode={offlineOfferCode}
            offlineAnswerCode={offlineAnswerCode}
            onCreateOfflineOffer={handleCreateOfflineOffer}
            onAcceptOfflineOffer={handleAcceptOfflineOffer}
            onAcceptOfflineAnswer={handleAcceptOfflineAnswer}
          />
        )}
      </main>

      {/* Sticky Bottom Action Area: Signature Play CTA (on Home) + 4-Tab Bottom Navigation */}
      {section !== 'new-game' && section !== 'multiplayer' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30">
          {section === 'home' && (
            <div className="px-3 pb-2 bg-gradient-to-t from-[#302E2B] via-[#302E2B] to-transparent pt-2">
              <button
                type="button"
                onClick={() => navigateTo('new-game')}
                className="btn-chess-primary w-full py-3.5 rounded-xl text-base flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play</span>
              </button>
            </div>
          )}

          <nav className="bg-[#262421] border-t border-white/10 grid grid-cols-4 h-14">
            {bottomTabs.map((tab) => {
              const active = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateTo(tab.id)}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                    active ? 'text-[#81B64C]' : 'text-[#BAB6B0]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      <OfflineIndicator />

      {exitToastVisible && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#262421] border border-white/20 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xl animate-fade-in">
          Press Back again to exit
        </div>
      )}

      {showLeaveMatchConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs bg-[#262421] border border-white/15 rounded-xl p-5 space-y-4 text-center">
            <h3 className="text-base font-bold text-white">Leave current game?</h3>
            <p className="text-xs text-[#BAB6B0]">
              Your match is still in progress. Leaving now will forfeit or abort the game.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowLeaveMatchConfirm(false)}
                className="py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white transition-colors"
              >
                Keep Playing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLeaveMatchConfirm(false);
                  matchEndedRef.current = true;
                  setActiveMatch(null);
                  navManager.confirmExitMatch();
                }}
                className="py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-bold text-white transition-colors"
              >
                Exit Match
              </button>
            </div>
          </div>
        </div>
      )}

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          isFirstLaunch={isFirstLaunch}
          onSave={handleSaveProfile}
          onClose={() => {
            setOnboarded(true);
            setIsFirstLaunch(false);
            setShowProfileModal(false);
          }}
        />
      )}
    </div>
  );
}
