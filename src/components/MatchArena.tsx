import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, PieceSymbol } from 'chess.js';
import {
  ArrowLeft,
  BarChart2,
  Flag,
  FlipVertical2,
  Handshake,
  HelpCircle,
  MessageSquare,
  MessageSquareOff,
  RotateCcw,
  Send,
  Settings,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { computeBotMove, evaluatePosition, findBestMoveSync } from '../engine/chessAI';
import { P2PSession, WireMessage } from '../network/p2pManager';
import {
  BotProfile,
  ChatMessage,
  GameMode,
  MatchRecord,
  PieceColor,
  TimeControl,
  UserProfile,
} from '../types/chess';
import { chessAudio } from '../utils/audio';
import { AppLogo } from './AppLogo';
import { AvatarSVG } from './AvatarSVG';
import { ChessPieceSVG } from './ChessPieceSVG';
import { BoardArrow, WoodenBoard } from './WoodenBoard';

interface MatchArenaProps {
  mode: GameMode;
  timeControl: TimeControl;
  userProfile: UserProfile;
  bot?: BotProfile;
  p2pSession?: P2PSession | null;
  playerColor: PieceColor;
  whiteName: string;
  whiteAvatarId: string;
  whitePartnerName?: string;
  blackName: string;
  blackAvatarId: string;
  blackPartnerName?: string;
  chatEnabled: boolean;
  onToggleChat: (val: boolean) => void;
  soundEnabled: boolean;
  onToggleSound: (val: boolean) => void;
  showCoordinates: boolean;
  onToggleCoordinates?: (val: boolean) => void;
  onMatchComplete: (record: MatchRecord) => void;
  onOpenAnalysis: (matchId: string) => void;
  onExitMatch: () => void;
}

const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const QUICK_REACTIONS = ['Nice move!', 'Good luck!', 'GG', '👏', '🔥', '🤔'];

function formatClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export const MatchArena: React.FC<MatchArenaProps> = ({
  mode,
  timeControl,
  userProfile,
  bot,
  p2pSession,
  playerColor,
  whiteName,
  whiteAvatarId,
  whitePartnerName,
  blackName,
  blackAvatarId,
  blackPartnerName,
  chatEnabled,
  onToggleChat,
  soundEnabled,
  onToggleSound,
  showCoordinates,
  onToggleCoordinates,
  onMatchComplete,
  onOpenAnalysis,
  onExitMatch,
}) => {
  const chessRef = useRef(new Chess());
  const [fen, setFen] = useState(chessRef.current.fen());
  const [orientation, setOrientation] = useState<PieceColor>(playerColor);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [moveAuthors, setMoveAuthors] = useState<string[]>([]);
  const [partnerSelectedSq, setPartnerSelectedSq] = useState<string | null>(null);
  const [botThinking, setBotThinking] = useState(false);

  const [hintArrow, setHintArrow] = useState<BoardArrow | null>(null);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const initialMs = timeControl.minutes > 0 ? timeControl.minutes * 60 * 1000 : 0;
  const [whiteMs, setWhiteMs] = useState(initialMs);
  const [blackMs, setBlackMs] = useState(initialMs);
  const whiteMsRef = useRef(initialMs);
  const blackMsRef = useRef(initialMs);

  const [gameOverState, setGameOverState] = useState<{
    matchId: string;
    result: 'win' | 'loss' | 'draw';
    winner: PieceColor | 'draw';
    reason: string;
  } | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [drawOfferedBy, setDrawOfferedBy] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<'moves' | 'chat'>('moves');

  const isUntimed = timeControl.minutes === 0;
  const isP2P = mode === 'online' || mode === 'lan' || mode === 'hotspot';

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  useEffect(() => {
    whiteMsRef.current = whiteMs;
  }, [whiteMs]);
  useEffect(() => {
    blackMsRef.current = blackMs;
  }, [blackMs]);

  const finishGame = (winner: PieceColor | 'draw', reason: string) => {
    if (gameOverState) return;
    const matchId = 'match_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const result: 'win' | 'loss' | 'draw' =
      winner === 'draw' ? 'draw' : winner === playerColor ? 'win' : 'loss';

    if (result === 'win') chessAudio.playVictory();
    else if (result === 'loss') chessAudio.playDefeat();

    setGameOverState({ matchId, result, winner, reason });

    const record: MatchRecord = {
      id: matchId,
      timestamp: Date.now(),
      mode,
      timeControlLabel: timeControl.label,
      pgn: chessRef.current.pgn(),
      finalFen: chessRef.current.fen(),
      playerColor,
      whiteName,
      whiteAvatarId,
      whitePartnerName,
      blackName,
      blackAvatarId,
      blackPartnerName,
      result,
      winner,
      reason,
      totalMoves: Math.ceil(chessRef.current.history().length / 2),
    };
    onMatchComplete(record);
  };

  useEffect(() => {
    if (isUntimed || gameOverState) return;
    const interval = setInterval(() => {
      const turn = chessRef.current.turn();
      if (chessRef.current.history().length === 0) return;

      if (turn === 'w') {
        setWhiteMs((prev) => {
          const next = Math.max(0, prev - 250);
          if (next === 0) finishGame('b', 'White flagged on time');
          return next;
        });
      } else {
        setBlackMs((prev) => {
          const next = Math.max(0, prev - 250);
          if (next === 0) finishGame('w', 'Black flagged on time');
          return next;
        });
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isUntimed, gameOverState]);

  const evaluateGameEnd = () => {
    const c = chessRef.current;
    if (c.isCheckmate()) {
      const winner: PieceColor = c.turn() === 'w' ? 'b' : 'w';
      finishGame(winner, 'Checkmate');
      return true;
    }
    if (c.isStalemate()) {
      finishGame('draw', 'Stalemate');
      return true;
    }
    if (c.isThreefoldRepetition()) {
      finishGame('draw', 'Threefold Repetition');
      return true;
    }
    if (c.isInsufficientMaterial()) {
      finishGame('draw', 'Insufficient Material');
      return true;
    }
    if (c.isDraw()) {
      finishGame('draw', '50-Move Rule Draw');
      return true;
    }
    return false;
  };

  const applyMoveToBoard = (
    from: string,
    to: string,
    promotion: PieceSymbol | undefined,
    byName: string,
    broadcast: boolean
  ): boolean => {
    if (gameOverState) return false;
    const c = chessRef.current;
    let moveObj;
    try {
      moveObj = c.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!moveObj) return false;

    const moverColor = moveObj.color;
    if (!isUntimed && c.history().length > 1) {
      const incMs = timeControl.increment * 1000;
      if (moverColor === 'w') setWhiteMs((w) => w + incMs);
      else setBlackMs((b) => b + incMs);
    }

    if (c.inCheck()) chessAudio.playCheck();
    else if (moveObj.san.includes('O-O')) chessAudio.playCastle();
    else if (moveObj.captured) chessAudio.playCapture();
    else chessAudio.playMove();

    setFen(c.fen());
    setLastMove({ from: moveObj.from, to: moveObj.to });
    setMoveAuthors((prev) => [...prev, byName]);
    setPartnerSelectedSq(null);
    setHintArrow(null);
    setDrawOfferedBy(null);

    if (broadcast && p2pSession) {
      p2pSession.send({
        type: 'MOVE',
        from: moveObj.from,
        to: moveObj.to,
        promotion: moveObj.promotion,
        byName,
        byColor: moverColor,
        whiteMs: whiteMsRef.current,
        blackMs: blackMsRef.current,
      });
    }

    evaluateGameEnd();
    return true;
  };

  useEffect(() => {
    if (mode !== 'bot' || !bot || gameOverState) return;
    const c = chessRef.current;
    const botColor: PieceColor = playerColor === 'w' ? 'b' : 'w';
    if (c.turn() !== botColor || c.isGameOver()) return;

    let cancelled = false;
    setBotThinking(true);
    computeBotMove(c.fen(), bot).then((move) => {
      if (cancelled || !move) {
        setBotThinking(false);
        return;
      }
      setBotThinking(false);
      applyMoveToBoard(move.from, move.to, move.promotion, bot.name, false);
    });

    return () => {
      cancelled = true;
    };
  }, [fen, mode, bot, playerColor, gameOverState]);

  useEffect(() => {
    if (!p2pSession || !isP2P) return;
    const prevHandler = p2pSession.onMessage;

    p2pSession.onMessage = (msg: WireMessage, fromPeerId: string) => {
      if (
        p2pSession.isHost &&
        (msg.type === 'MOVE' ||
          msg.type === 'SELECT' ||
          msg.type === 'CHAT' ||
          msg.type === 'RESIGN' ||
          msg.type === 'DRAW_OFFER' ||
          msg.type === 'DRAW_RESPONSE' ||
          msg.type === 'REMATCH_START')
      ) {
        p2pSession.send(msg, fromPeerId);
      }

      if (msg.type === 'MOVE') {
        setWhiteMs(msg.whiteMs);
        setBlackMs(msg.blackMs);
        applyMoveToBoard(
          msg.from,
          msg.to,
          msg.promotion as PieceSymbol | undefined,
          msg.byName,
          false
        );
      } else if (msg.type === 'SELECT') {
        if (msg.color === playerColor && msg.fromPeerId !== p2pSession.localPeerId) {
          setPartnerSelectedSq(msg.square);
        }
      } else if (msg.type === 'CHAT') {
        setChatMessages((prev) => [...prev.slice(-60), msg.message]);
      } else if (msg.type === 'RESIGN') {
        const winner: PieceColor = msg.color === 'w' ? 'b' : 'w';
        finishGame(winner, `${msg.byName} resigned`);
      } else if (msg.type === 'DRAW_OFFER') {
        if (msg.color !== playerColor) {
          setDrawOfferedBy(msg.byName);
        }
      } else if (msg.type === 'DRAW_RESPONSE') {
        setDrawOfferedBy(null);
        if (msg.accepted) {
          finishGame('draw', 'Draw by agreement');
        }
      } else if (msg.type === 'REMATCH_START') {
        resetBoardForRematch();
      }
    };

    return () => {
      p2pSession.onMessage = prevHandler;
    };
  }, [p2pSession, isP2P, playerColor, gameOverState]);

  const resetBoardForRematch = () => {
    chessRef.current = new Chess();
    setFen(chessRef.current.fen());
    setLastMove(null);
    setMoveAuthors([]);
    setPartnerSelectedSq(null);
    setHintArrow(null);
    setGameOverState(null);
    setDrawOfferedBy(null);
    setWhiteMs(initialMs);
    setBlackMs(initialMs);
  };

  const handlePlayerMove = (from: string, to: string, promo?: PieceSymbol): boolean => {
    if (gameOverState || botThinking) return false;
    const c = chessRef.current;
    if (mode !== 'local' && c.turn() !== playerColor) return false;

    const author =
      mode === 'local'
        ? c.turn() === 'w'
          ? 'White'
          : 'Black'
        : userProfile.displayName;

    return applyMoveToBoard(from, to, promo, author, isP2P);
  };

  const handleSquareSelectSync = (sq: string | null) => {
    if (!isP2P || !p2pSession) return;
    p2pSession.send({
      type: 'SELECT',
      square: sq,
      color: playerColor,
      fromPeerId: p2pSession.localPeerId,
    });
  };

  const handleSendChat = (text: string, isReaction = false) => {
    if (!chatEnabled || !text.trim()) return;
    const msg: ChatMessage = {
      id: 'c_' + Date.now() + Math.random().toString(36).slice(2, 5),
      senderId: userProfile.id,
      senderName: userProfile.displayName,
      senderAvatarId: userProfile.avatarId,
      senderColor: playerColor,
      text: text.trim(),
      timestamp: Date.now(),
      isReaction,
    };
    setChatMessages((prev) => [...prev.slice(-60), msg]);
    setChatInput('');
    if (p2pSession && isP2P) {
      p2pSession.send({ type: 'CHAT', message: msg });
    }
  };

  const handleAbortOrResign = () => {
    if (gameOverState) return;
    const plyCount = chessRef.current.history().length;
    if (plyCount < 2) {
      onExitMatch();
      return;
    }
    const resignColor = mode === 'local' ? chessRef.current.turn() : playerColor;
    const winner: PieceColor = resignColor === 'w' ? 'b' : 'w';
    if (p2pSession && isP2P) {
      p2pSession.send({ type: 'RESIGN', color: resignColor, byName: userProfile.displayName });
    }
    finishGame(winner, `${resignColor === 'w' ? 'White' : 'Black'} resigned`);
  };

  const handleHint = () => {
    if (gameOverState || botThinking) return;
    const c = chessRef.current;
    if (mode !== 'local' && c.turn() !== playerColor) return;
    const res = findBestMoveSync(c.fen(), 2, 180);
    if (res?.move) {
      setHintArrow({ from: res.move.from, to: res.move.to, color: '#81B64C' });
      chessAudio.playSelect();
    }
  };

  const handleUndo = () => {
    if (gameOverState || botThinking || isP2P) return;
    const c = chessRef.current;
    if (c.history().length === 0) return;

    if (mode === 'bot') {
      // Undo both bot reply and player move if bot already moved
      if (c.turn() === playerColor && c.history().length >= 2) {
        c.undo();
        c.undo();
        setMoveAuthors((prev) => prev.slice(0, -2));
      } else {
        c.undo();
        setMoveAuthors((prev) => prev.slice(0, -1));
      }
    } else {
      c.undo();
      setMoveAuthors((prev) => prev.slice(0, -1));
    }

    const hist = c.history({ verbose: true });
    const prevLast = hist[hist.length - 1];
    setLastMove(prevLast ? { from: prevLast.from, to: prevLast.to } : null);
    setHintArrow(null);
    setFen(c.fen());
    chessAudio.playSelect();
  };

  // Real-time static evaluation bar (+0.32 style)
  const evalInfo = useMemo(() => {
    const c = new Chess(fen);
    const cp = evaluatePosition(c);
    const whitePct = Math.max(6, Math.min(94, 50 + (cp / 700) * 44));
    const text =
      Math.abs(cp) >= 9000
        ? cp > 0
          ? '+M'
          : '-M'
        : `${cp >= 0 ? '+' : ''}${(cp / 100).toFixed(2)}`;
    return { cp, whitePct, text };
  }, [fen]);

  // Dynamic Coach Avatar Speech Bubble
  const coachSpeech = useMemo(() => {
    const c = new Chess(fen);
    const ply = c.history().length;
    if (gameOverState) {
      return gameOverState.result === 'win'
        ? 'Shabash! Great match—tap Game Review to inspect your accuracy!'
        : 'Good fight! Open Game Review to spot turning points and sharpen your vision.';
    }
    if (hintArrow) {
      return `Coach Hint: Check out the green arrow from ${hintArrow.from.toUpperCase()} to ${hintArrow.to.toUpperCase()}!`;
    }
    if (c.inCheck()) {
      return 'Alert! King is in Check—always handle Checks first before thinking of attacks.';
    }
    if (ply === 0) {
      return 'Match ready! Control the center (e4 or d4), develop Knights before Bishops, and castle early.';
    }
    if (ply < 8) {
      return 'Opening golden rule: bring out your minor pieces and tuck your King safe with Castling!';
    }
    if (evalInfo.cp > 220) {
      return 'White has a strong advantage! Trade pieces calmly and avoid careless blunders.';
    }
    if (evalInfo.cp < -220) {
      return 'Black is pressing ahead! Look closely for active counterplay or forks.';
    }
    return 'Run your CCA scan before every move: Checks, Captures, and Attacks!';
  }, [fen, gameOverState, hintArrow, evalInfo.cp]);

  const material = useMemo(() => {
    const startCounts: Record<string, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 };
    const wCurr: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0 };
    const bCurr: Record<string, number> = { p: 0, n: 0, b: 0, r: 0, q: 0 };
    const board = new Chess(fen).board();
    let wPts = 0;
    let bPts = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.type === 'k') continue;
        if (p.color === 'w') {
          wCurr[p.type]++;
          wPts += PIECE_VALUES[p.type] || 0;
        } else {
          bCurr[p.type]++;
          bPts += PIECE_VALUES[p.type] || 0;
        }
      }
    }
    const capturedByWhite: PieceSymbol[] = [];
    const capturedByBlack: PieceSymbol[] = [];
    (['q', 'r', 'b', 'n', 'p'] as PieceSymbol[]).forEach((t) => {
      const missingB = Math.max(0, (startCounts[t] || 0) - (bCurr[t] || 0));
      for (let i = 0; i < missingB; i++) capturedByWhite.push(t);
      const missingW = Math.max(0, (startCounts[t] || 0) - (wCurr[t] || 0));
      for (let i = 0; i < missingW; i++) capturedByBlack.push(t);
    });
    return {
      wDiff: wPts - bPts,
      bDiff: bPts - wPts,
      capturedByWhite,
      capturedByBlack,
    };
  }, [fen]);

  const movePairs = useMemo(() => {
    const hist = new Chess();
    try {
      hist.loadPgn(chessRef.current.pgn());
    } catch {}
    const moves = hist.history();
    const pairs: { num: number; w: string; wBy?: string; b?: string; bBy?: string }[] = [];
    for (let i = 0; i < moves.length; i += 2) {
      pairs.push({
        num: i / 2 + 1,
        w: moves[i],
        wBy: moveAuthors[i],
        b: moves[i + 1],
        bBy: moveAuthors[i + 1],
      });
    }
    return pairs;
  }, [fen, moveAuthors]);

  const topColor: PieceColor = orientation === 'w' ? 'b' : 'w';
  const bottomColor: PieceColor = orientation;
  const turn = chessRef.current.turn();
  const isBeforeMoveTwo = chessRef.current.history().length < 2;

  const renderPlayerBar = (color: PieceColor) => {
    const isWhite = color === 'w';
    const name = isWhite ? whiteName : blackName;
    const partner = isWhite ? whitePartnerName : blackPartnerName;
    const avatar = isWhite ? whiteAvatarId : blackAvatarId;
    const clockMs = isWhite ? whiteMs : blackMs;
    const isActiveTurn = !gameOverState && turn === color;
    const diff = isWhite ? material.wDiff : material.bDiff;
    const captured = isWhite ? material.capturedByWhite : material.capturedByBlack;
    const capturedColor: PieceColor = isWhite ? 'b' : 'w';

    return (
      <div
        className={`flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 border-y sm:border sm:rounded-lg ${
          isActiveTurn
            ? 'bg-[#262421] border-[#81B64C]'
            : 'bg-[#262421] border-white/10'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <AvatarSVG avatarId={avatar} size={34} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold text-white truncate">{name}</span>
              {partner && (
                <span className="text-[11px] font-semibold text-sky-300 flex items-center gap-0.5 shrink-0">
                  <Users className="w-3 h-3" />+{partner}
                </span>
              )}
              {mode === 'bot' && bot && color !== playerColor && botThinking && (
                <span className="text-[11px] text-[#EBECD0] shrink-0">thinking...</span>
              )}
            </div>
            <div className="flex items-center gap-1 min-h-[16px] flex-wrap">
              {captured.length > 0 ? (
                <div className="flex items-center -space-x-1">
                  {captured.slice(0, 10).map((pType, idx) => (
                    <span key={idx} className="w-3.5 h-3.5 inline-block">
                      <ChessPieceSVG type={pType} color={capturedColor} />
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[11px] text-[#9E9B96]">
                  {isWhite ? 'White' : 'Black'}
                </span>
              )}
              {diff > 0 && (
                <span className="text-[11px] font-mono-tabular text-[#81B64C] font-bold ml-1">
                  +{diff}
                </span>
              )}
            </div>
          </div>
        </div>

        {!isUntimed && (
          <div
            className={`px-2.5 py-1 rounded-md font-mono-tabular text-xs sm:text-sm font-bold shrink-0 ${
              isActiveTurn
                ? clockMs < 20000
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-[#262421]'
                : 'bg-[#302E2B] text-[#BAB6B0]'
            }`}
          >
            {formatClock(clockMs)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-[#302E2B]">
      {/* Full-Screen Top Match Bar: Back/Exit, Brand Logo, Chat Toggle, Settings */}
      <header className="w-full h-12 bg-[#262421] border-b border-white/10 px-2.5 sm:px-5 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onExitMatch}
          className="h-9 px-2.5 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white flex items-center gap-1.5 shrink-0"
          aria-label="Exit Match"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Exit</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <AppLogo size={26} />
          <span className="text-xs sm:text-sm font-bold text-white truncate">
            {mode === 'bot' && bot
              ? `${bot.name} (${bot.elo})`
              : mode === 'local'
              ? 'Pass & Play'
              : `${mode.toUpperCase()} · ${timeControl.label}`}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleChat(!chatEnabled)}
            aria-label={chatEnabled ? 'Disable Chat' : 'Enable Chat'}
            title={chatEnabled ? 'Chat ON' : 'Chat OFF'}
            className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors ${
              chatEnabled
                ? 'bg-[#81B64C]/20 border-[#81B64C]/60 text-[#A5D96E]'
                : 'bg-[#302E2B] border-white/10 text-[#9E9B96]'
            }`}
          >
            {chatEnabled ? <MessageSquare className="w-4 h-4" /> : <MessageSquareOff className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowOptionsModal(true)}
            aria-label="Match Settings"
            title="Settings"
            className="w-9 h-9 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] border border-white/10 text-white flex items-center justify-center"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Edge-to-Edge Match Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto lg:px-4 lg:py-3 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start">
        {/* Board Column (Edge-to-edge full mobile width, zero side margins on mobile) */}
        <div className="lg:col-span-7 flex flex-col items-center w-full">
          <div className="w-full max-w-[500px] mx-auto flex flex-col gap-1.5 sm:gap-2">
            {/* Compact Top Eval + Coach Speech Strip */}
            <div className="px-2 sm:px-0 pt-1.5 sm:pt-0 space-y-1.5">
              <div className="flex items-center gap-2 bg-[#262421] border border-white/10 rounded-lg px-2.5 py-1">
                <span className="text-[11px] font-mono-tabular font-bold text-white w-11 shrink-0">
                  {evalInfo.text}
                </span>
                <div className="flex-1 h-2 rounded-full bg-[#312E2B] overflow-hidden border border-white/15 flex">
                  <div
                    className="h-full bg-white transition-all duration-300"
                    style={{ width: `${evalInfo.whitePct}%` }}
                  />
                </div>
                <span className="text-[10px] text-[#BAB6B0] shrink-0">{timeControl.label}</span>
              </div>

              <div className="flex items-center gap-2 bg-[#262421] border border-white/10 rounded-lg px-2.5 py-1.5">
                <AvatarSVG avatarId="av-08" size={26} className="shrink-0 ring-1 ring-[#81B64C]" />
                <p className="text-[11px] sm:text-xs text-[#EBE8E2] leading-snug line-clamp-2">
                  {coachSpeech}
                </p>
              </div>
            </div>

            {renderPlayerBar(topColor)}

            {/* Full-Width Edge-to-Edge #EBECD0 / #779556 Chessboard */}
            <div className="relative w-full">
              <WoodenBoard
                fen={fen}
                orientation={orientation}
                canMoveColor={
                  gameOverState
                    ? 'none'
                    : mode === 'local'
                    ? 'both'
                    : playerColor
                }
                onMove={handlePlayerMove}
                lastMove={lastMove}
                partnerSelectedSquare={partnerSelectedSq}
                onSquareSelectChange={handleSquareSelectSync}
                arrows={hintArrow ? [hintArrow] : []}
                hintSquare={hintArrow ? hintArrow.from : null}
                showCoordinates={showCoordinates}
              />

              {/* Game Over Overlay */}
              {gameOverState && (
                <div className="absolute inset-0 z-30 bg-black/75 flex items-center justify-center p-4">
                  <div className="w-full max-w-xs bg-[#262421] border border-white/15 rounded-xl p-5 text-center space-y-4">
                    <div>
                      <div className="text-xs font-semibold text-[#EBECD0]">
                        {gameOverState.reason}
                      </div>
                      <h3 className="text-2xl font-extrabold text-white mt-1">
                        {gameOverState.result === 'win'
                          ? 'You Won!'
                          : gameOverState.result === 'loss'
                          ? 'Game Over'
                          : 'Draw Match'}
                      </h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenAnalysis(gameOverState.matchId)}
                        className="btn-chess-primary w-full py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5"
                      >
                        <BarChart2 className="w-4 h-4" />
                        Game Review
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (p2pSession && isP2P) {
                            p2pSession.send({ type: 'REMATCH_START' });
                          }
                          resetBoardForRematch();
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#383531] hover:bg-[#44403B] text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Rematch
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {renderPlayerBar(bottomColor)}

            {/* 4 Clean Bottom Match Control Buttons: Options, Resign/Abort, Hint, Undo */}
            <div className="px-2 sm:px-0 pb-2">
              <div className="grid grid-cols-4 gap-2 bg-[#262421] border border-white/10 rounded-xl p-1.5">
                <button
                  type="button"
                  onClick={() => setShowOptionsModal(true)}
                  className="py-2 px-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBE8E2] flex flex-col items-center justify-center gap-1"
                >
                  <Settings className="w-4 h-4" />
                  <span>Options</span>
                </button>

                <button
                  type="button"
                  onClick={handleAbortOrResign}
                  disabled={Boolean(gameOverState)}
                  className="py-2 px-2 rounded-lg bg-[#302E2B] hover:bg-red-500/20 disabled:opacity-45 text-xs font-semibold text-[#EBE8E2] hover:text-red-200 flex flex-col items-center justify-center gap-1"
                >
                  <Flag className="w-4 h-4" />
                  <span>{isBeforeMoveTwo ? 'Abort' : 'Resign'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleHint}
                  disabled={Boolean(gameOverState) || botThinking}
                  className="py-2 px-2 rounded-lg bg-[#302E2B] hover:bg-[#81B64C]/25 disabled:opacity-45 text-xs font-semibold text-[#EBE8E2] flex flex-col items-center justify-center gap-1"
                >
                  <HelpCircle className="w-4 h-4 text-[#81B64C]" />
                  <span>Hint</span>
                </button>

                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={isP2P || Boolean(gameOverState) || botThinking || chessRef.current.history().length === 0}
                  className="py-2 px-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-xs font-semibold text-[#EBE8E2] flex flex-col items-center justify-center gap-1"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>Undo</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Moves List & Live Chat */}
        <div className="lg:col-span-5 px-2 sm:px-0 pb-4 lg:pb-0">
          <div className="bg-[#262421] border border-white/10 rounded-xl p-3.5 flex flex-col gap-3 lg:h-[640px]">
          {drawOfferedBy && !gameOverState && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-500/40 p-3 flex items-center justify-between gap-2 text-xs">
              <span className="text-amber-100 font-medium">{drawOfferedBy} offered a draw</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    p2pSession?.send({ type: 'DRAW_RESPONSE', accepted: true });
                    finishGame('draw', 'Draw by agreement');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#81B64C] text-white font-bold"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawOfferedBy(null);
                    p2pSession?.send({ type: 'DRAW_RESPONSE', accepted: false });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#383531] text-white"
                >
                  Decline
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="flex gap-1 bg-[#302E2B] p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setMobilePanel('moves')}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  mobilePanel === 'moves' ? 'bg-[#3A3733] text-white' : 'text-[#BAB6B0]'
                }`}
              >
                Moves ({movePairs.length})
              </button>
              {chatEnabled && (
                <button
                  type="button"
                  onClick={() => setMobilePanel('chat')}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    mobilePanel === 'chat' ? 'bg-[#3A3733] text-white' : 'text-[#BAB6B0]'
                  }`}
                >
                  Chat ({chatMessages.length})
                </button>
              )}
            </div>

            {isP2P && !gameOverState && (
              <button
                type="button"
                onClick={() =>
                  p2pSession?.send({
                    type: 'DRAW_OFFER',
                    color: playerColor,
                    byName: userProfile.displayName,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBE8E2] flex items-center gap-1"
              >
                <Handshake className="w-3.5 h-3.5" />
                Offer Draw
              </button>
            )}
          </div>

          {/* Moves List */}
          <div
            className={`flex-1 min-h-[140px] overflow-y-auto overscroll-contain pr-1 space-y-1 ${
              mobilePanel === 'chat' && chatEnabled ? 'hidden lg:block' : 'block'
            }`}
          >
            {movePairs.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#9E9B96] py-8">
                Tap any piece to see legal moves and begin playing.
              </div>
            ) : (
              movePairs.map((p) => (
                <div
                  key={p.num}
                  className="grid grid-cols-12 items-center text-xs py-1.5 px-2 rounded-lg odd:bg-[#302E2B]/60"
                >
                  <span className="col-span-2 font-mono-tabular text-[#9E9B96]">{p.num}.</span>
                  <div className="col-span-5 pr-1">
                    <span className="font-mono-tabular font-semibold text-white">{p.w}</span>
                    {whitePartnerName && p.wBy && (
                      <span className="block text-[10px] text-sky-300 truncate">by {p.wBy}</span>
                    )}
                  </div>
                  <div className="col-span-5">
                    {p.b && (
                      <>
                        <span className="font-mono-tabular font-semibold text-[#D8D5D0]">{p.b}</span>
                        {blackPartnerName && p.bBy && (
                          <span className="block text-[10px] text-sky-300 truncate">by {p.bBy}</span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Live Chat Panel */}
          {chatEnabled && (
            <div
              className={`border-t border-white/10 pt-3 flex flex-col gap-2 ${
                mobilePanel === 'chat' ? 'flex-1 min-h-[210px]' : 'hidden lg:flex lg:h-52'
              }`}
            >
              <div className="flex-1 overflow-y-auto overscroll-contain space-y-1.5 pr-1">
                {chatMessages.length === 0 ? (
                  <div className="text-[11px] text-[#9E9B96] text-center py-3">
                    {isP2P ? 'Peer-to-peer chat ready!' : 'Send quick notes or reactions.'}
                  </div>
                ) : (
                  chatMessages.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-start gap-2 text-xs bg-[#302E2B] rounded-lg px-2.5 py-1.5"
                    >
                      <AvatarSVG avatarId={m.senderAvatarId} size={20} />
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-[#EBECD0] mr-1.5">{m.senderName}:</span>
                        <span className="text-white break-words">{m.text}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {QUICK_REACTIONS.map((rx) => (
                  <button
                    key={rx}
                    type="button"
                    onClick={() => handleSendChat(rx, true)}
                    className="px-2 py-1 rounded-md bg-[#302E2B] hover:bg-[#3A3733] text-[11px] text-[#E2DFDA] whitespace-nowrap shrink-0"
                  >
                    {rx}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat(chatInput);
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 bg-[#302E2B] border border-white/15 focus:border-[#81B64C] rounded-lg px-3 py-2 text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="btn-chess-primary px-3 py-2 rounded-lg"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Options Popover Modal */}
      {showOptionsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-xs bg-[#262421] border border-white/15 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-bold text-white">Match Options</h3>
              <button
                type="button"
                onClick={() => setShowOptionsModal(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-[#C8C5C0]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setOrientation((o) => (o === 'w' ? 'b' : 'w'));
                setShowOptionsModal(false);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <FlipVertical2 className="w-4 h-4 text-[#81B64C]" />
                Flip Board Side
              </span>
              <span className="text-[#BAB6B0]">{orientation === 'w' ? 'White Bottom' : 'Black Bottom'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSound(!soundEnabled)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                {soundEnabled ? <Volume2 className="w-4 h-4 text-[#81B64C]" /> : <VolumeX className="w-4 h-4 text-[#BAB6B0]" />}
                Sound Effects
              </span>
              <span className={soundEnabled ? 'text-[#81B64C]' : 'text-[#BAB6B0]'}>
                {soundEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleChat(!chatEnabled)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center justify-between"
            >
              <span className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#81B64C]" />
                In-Game Live Chat
              </span>
              <span className={chatEnabled ? 'text-[#81B64C]' : 'text-[#BAB6B0]'}>
                {chatEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {onToggleCoordinates && (
              <button
                type="button"
                onClick={() => onToggleCoordinates(!showCoordinates)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center justify-between"
              >
                <span>Board Coordinates</span>
                <span className={showCoordinates ? 'text-[#81B64C]' : 'text-[#BAB6B0]'}>
                  {showCoordinates ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowOptionsModal(false)}
              className="btn-chess-primary w-full py-2.5 rounded-xl text-xs"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
