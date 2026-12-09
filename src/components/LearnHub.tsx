import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, PieceSymbol } from 'chess.js';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Play,
  Puzzle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import { BASIC_RULES, TACTICS_CHAPTERS } from '../data/learnContent';
import { CHESS_TRAPS } from '../data/trapsData';
import { navManager } from '../navigation/navigationManager';
import { ChessTrap } from '../types/chess';
import { chessAudio } from '../utils/audio';
import { AvatarSVG } from './AvatarSVG';
import { WoodenBoard } from './WoodenBoard';

interface LearnHubProps {
  mode?: 'learn' | 'puzzles';
  completedPuzzleIds: string[];
  onPuzzleSolved: (puzzleId: string) => void;
  showCoordinates: boolean;
  onBackHome?: () => void;
}

const MASTERED_TRAPS_KEY = 'woodboard_mastered_traps_v1';

function loadMasteredTraps(): string[] {
  try {
    const raw = localStorage.getItem(MASTERED_TRAPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMasteredTrap(trapId: string): string[] {
  const cur = loadMasteredTraps();
  if (cur.includes(trapId)) return cur;
  const next = [...cur, trapId];
  try {
    localStorage.setItem(MASTERED_TRAPS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

function scrollToTopNow() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export const LearnHub: React.FC<LearnHubProps> = ({
  mode = 'learn',
  completedPuzzleIds,
  onPuzzleSolved,
  showCoordinates,
  onBackHome,
}) => {
  const [navState, setNavState] = useState(() => navManager.getState());

  useEffect(() => {
    return navManager.subscribe((st) => {
      setNavState(st);
    });
  }, []);

  // =========================================================
  // SUB-TAB 1: BASICS (Rules Made Super Easy)
  // =========================================================
  const [selectedRuleIdx, setSelectedRuleIdx] = useState(0);
  const [ruleBoardFen, setRuleBoardFen] = useState(BASIC_RULES[0].fen);
  const [ruleSetupDone, setRuleSetupDone] = useState(false);
  const [ruleDemoPlayed, setRuleDemoPlayed] = useState(false);
  const [ruleLastMove, setRuleLastMove] = useState<{ from: string; to: string } | null>(null);
  const [ruleStatusText, setRuleStatusText] = useState<string | null>(null);

  const activeRule = BASIC_RULES[selectedRuleIdx];

  const handleSelectRule = (idx: number) => {
    const r = BASIC_RULES[idx];
    setSelectedRuleIdx(idx);
    setRuleBoardFen(r.fen);
    setRuleSetupDone(false);
    setRuleDemoPlayed(false);
    setRuleLastMove(null);
    setRuleStatusText(
      r.setupMove
        ? r.setupMove.caption
        : 'Try dragging or tapping pieces on the board, or click Demonstrate Move!'
    );
    scrollToTopNow();
  };

  const handleRuleSetupMove = () => {
    if (!activeRule.setupMove) return;
    const c = new Chess(activeRule.fen);
    try {
      const m = c.move(activeRule.setupMove);
      if (m) {
        chessAudio.playMove();
        setRuleBoardFen(c.fen());
        setRuleSetupDone(true);
        setRuleDemoPlayed(false);
        setRuleLastMove({ from: m.from, to: m.to });
        setRuleStatusText(
          'Black just pushed their pawn 2 squares (d7 → d5)! Now it is YOUR turn: slide your e5 pawn diagonally onto d6 to capture En Passant!'
        );
      }
    } catch {
      // ignore
    }
  };

  const handleRuleDemoMove = () => {
    if (!activeRule.demoMove) return;
    const baseFen = activeRule.setupMove ? (() => {
      const prep = new Chess(activeRule.fen);
      if (!ruleSetupDone) {
        prep.move(activeRule.setupMove);
      } else {
        return ruleBoardFen;
      }
      return prep.fen();
    })() : activeRule.fen;

    const c = new Chess(baseFen);
    try {
      const m = c.move(activeRule.demoMove);
      if (m) {
        if (m.captured) chessAudio.playCapture();
        else if (m.san.includes('O-O')) chessAudio.playCastle();
        else chessAudio.playMove();
        setRuleBoardFen(c.fen());
        setRuleSetupDone(true);
        setRuleDemoPlayed(true);
        setRuleLastMove({ from: m.from, to: m.to });
        setRuleStatusText(
          activeRule.setupMove
            ? 'Shabash! That is En Passant! Your e5 pawn captured the sneaking d5 pawn cleanly as if it had only moved 1 square!'
            : `Move demonstrated (${m.san})! Tap Reset Board to try moving pieces yourself.`
        );
      }
    } catch {
      // ignore
    }
  };

  const handleRuleManualMove = (from: string, to: string, promo?: PieceSymbol): boolean => {
    const c = new Chess(ruleBoardFen);
    try {
      const m = c.move({ from, to, promotion: promo || 'q' });
      if (!m) return false;
      if (m.captured) chessAudio.playCapture();
      else if (m.san.includes('O-O')) chessAudio.playCastle();
      else chessAudio.playMove();

      setRuleBoardFen(c.fen());
      setRuleLastMove({ from, to });

      if (activeRule.setupMove && !ruleSetupDone) {
        setRuleSetupDone(true);
        setRuleStatusText(
          'Great! Black pushed d7 → d5. Now slide your White e5 pawn to d6 for En Passant!'
        );
      } else {
        setRuleDemoPlayed(true);
        if (activeRule.id === 'rule-en-passant' && m.flags.includes('e')) {
          chessAudio.playVictory();
          setRuleStatusText(
            'Boom! You executed En Passant live on the board! Notice how Black’s d5 pawn vanished!'
          );
        } else {
          setRuleStatusText(`Nice move (${m.san})! Tap Reset Board anytime to practice again.`);
        }
      }
      return true;
    } catch {
      return false;
    }
  };

  // =========================================================
  // SUB-TAB 2: MASTER CHAPTERS (10 Chapters, 40 Puzzles)
  // =========================================================
  const findFirstUnsolvedLocation = () => {
    for (let cIdx = 0; cIdx < TACTICS_CHAPTERS.length; cIdx++) {
      const ch = TACTICS_CHAPTERS[cIdx];
      for (let pIdx = 0; pIdx < ch.puzzles.length; pIdx++) {
        if (!completedPuzzleIds.includes(ch.puzzles[pIdx].id)) {
          return { cIdx, pIdx };
        }
      }
    }
    return { cIdx: 0, pIdx: 0 };
  };

  const activeSubTab: 'basics' | 'chapters' | 'traps' =
    navState.learnSubTab || 'chapters';
  const openChapterIdx: number | null =
    navState.openChapterIdx !== undefined
      ? navState.openChapterIdx
      : mode === 'puzzles'
      ? findFirstUnsolvedLocation().cIdx
      : null;
  const selectedPuzzleIdx: number =
    navState.selectedPuzzleIdx !== undefined
      ? navState.selectedPuzzleIdx
      : mode === 'puzzles'
      ? findFirstUnsolvedLocation().pIdx
      : 0;

  const activeChapter = openChapterIdx !== null ? TACTICS_CHAPTERS[openChapterIdx] : null;
  const activePuzzle = activeChapter ? (activeChapter.puzzles[selectedPuzzleIdx] || activeChapter.puzzles[0]) : null;

  const [puzzleFen, setPuzzleFen] = useState(() => (activePuzzle ? activePuzzle.fen : ''));
  const [stepIdx, setStepIdx] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showLessonNotes, setShowLessonNotes] = useState(mode === 'learn');
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'good' | 'error' | 'solved';
    text: string;
  }>(() =>
    activePuzzle
      ? {
          type: 'neutral',
          text: `Your turn (${activePuzzle.playerColor === 'w' ? 'White' : 'Black'}): Look calmly at the board and find the winning move!`,
        }
      : { type: 'neutral', text: '' }
  );

  // =========================================================
  // SUB-TAB 3: TRAPS VAULT (12 Traps + Walkthrough & Practice)
  // =========================================================
  const [trapFilter, setTrapFilter] = useState<'all' | 'w' | 'b'>('all');
  const openTrapId: string | null = navState.openTrapId ?? null;
  const trapSimMode: 'walkthrough' | 'practice' = navState.trapSimMode || 'walkthrough';
  const [walkStep, setWalkStep] = useState<number>(0); // 0 = initial board, N = after N moves
  const [practiceStepIdx, setPracticeStepIdx] = useState<number>(0);
  const [practiceFen, setPracticeFen] = useState<string>(() => new Chess().fen());
  const [practiceLastMove, setPracticeLastMove] = useState<{ from: string; to: string } | null>(null);
  const [practiceStatus, setPracticeStatus] = useState<{
    type: 'neutral' | 'good' | 'error' | 'done';
    text: string;
  }>({ type: 'neutral', text: '' });
  const [practiceHint, setPracticeHint] = useState(false);
  const [masteredTrapIds, setMasteredTrapIds] = useState<string[]>(() => loadMasteredTraps());

  const practiceTimerRef = useRef<number | null>(null);

  const clearPracticeTimer = () => {
    if (practiceTimerRef.current !== null) {
      window.clearTimeout(practiceTimerRef.current);
      practiceTimerRef.current = null;
    }
  };

  useEffect(() => () => clearPracticeTimer(), []);

  const activeTrap: ChessTrap | null = useMemo(
    () => CHESS_TRAPS.find((t) => t.id === openTrapId) || null,
    [openTrapId]
  );

  const filteredTraps = useMemo(() => {
    if (trapFilter === 'all') return CHESS_TRAPS;
    return CHESS_TRAPS.filter((t) => t.side === trapFilter);
  }, [trapFilter]);

  const startTrapPractice = (trap: ChessTrap) => {
    clearPracticeTimer();
    setPracticeHint(false);
    const c = new Chess();

    if (trap.heroColor === 'b' && trap.steps[0]?.by === 'w') {
      const first = trap.steps[0];
      c.move({
        from: first.uci.slice(0, 2),
        to: first.uci.slice(2, 4),
        promotion: (first.uci[4] as PieceSymbol) || undefined,
      });
      setPracticeFen(c.fen());
      setPracticeStepIdx(1);
      setPracticeLastMove({ from: first.uci.slice(0, 2), to: first.uci.slice(2, 4) });
      setPracticeStatus({
        type: 'neutral',
        text: `Opponent opened with ${first.label}. Your turn as Black—play the first trap move!`,
      });
    } else {
      setPracticeFen(c.fen());
      setPracticeStepIdx(0);
      setPracticeLastMove(null);
      setPracticeStatus({
        type: 'neutral',
        text: `Your turn as ${trap.heroColor === 'w' ? 'White' : 'Black'}: Make Move 1 to begin setting up the ${trap.name}!`,
      });
    }
  };

  const openTrapSimulator = (trap: ChessTrap, initialMode: 'walkthrough' | 'practice' = 'walkthrough') => {
    clearPracticeTimer();
    navManager.pushState({
      section: mode === 'puzzles' ? 'puzzles' : 'learn',
      learnSubTab: 'traps',
      openTrapId: trap.id,
      trapSimMode: initialMode,
      openChapterIdx: null,
    });
  };

  // Compute exact board state for Walkthrough step
  const walkthroughState = useMemo(() => {
    if (!activeTrap) {
      return {
        fen: new Chess().fen(),
        lastMove: null as { from: string; to: string } | null,
        currentStep: null,
        nextStep: null,
      };
    }
    const c = new Chess();
    let lm: { from: string; to: string } | null = null;
    const clamped = Math.max(0, Math.min(walkStep, activeTrap.steps.length));
    for (let i = 0; i < clamped; i++) {
      const s = activeTrap.steps[i];
      try {
        const m = c.move({
          from: s.uci.slice(0, 2),
          to: s.uci.slice(2, 4),
          promotion: (s.uci[4] as PieceSymbol) || undefined,
        });
        if (m) lm = { from: m.from, to: m.to };
      } catch {
        break;
      }
    }
    return {
      fen: c.fen(),
      lastMove: lm,
      currentStep: clamped > 0 ? activeTrap.steps[clamped - 1] : null,
      nextStep: clamped < activeTrap.steps.length ? activeTrap.steps[clamped] : null,
    };
  }, [activeTrap, walkStep]);

  const handleWalkStepChange = (nextStepNum: number) => {
    if (!activeTrap) return;
    const clamped = Math.max(0, Math.min(nextStepNum, activeTrap.steps.length));
    if (clamped > walkStep && clamped > 0) {
      const s = activeTrap.steps[clamped - 1];
      if (s.label.includes('#')) chessAudio.playVictory();
      else if (s.label.includes('+')) chessAudio.playCheck();
      else if (s.label.includes('x')) chessAudio.playCapture();
      else chessAudio.playMove();
    } else {
      chessAudio.playMove();
    }
    setWalkStep(clamped);
  };

  const handleTrapPracticeMove = (from: string, to: string, promo?: PieceSymbol): boolean => {
    if (!activeTrap || practiceStatus.type === 'done') return false;
    const expected = activeTrap.steps[practiceStepIdx];
    if (!expected || expected.by !== activeTrap.heroColor) return false;

    const c = new Chess(practiceFen);
    let m;
    try {
      m = c.move({ from, to, promotion: promo || 'q' });
    } catch {
      return false;
    }
    if (!m) return false;

    const playedUci = `${from}${to}${m.promotion || ''}`;
    const expectedUci = expected.uci;

    // Special helpful message if Lasker Trap Queen vs Knight underpromotion
    if (
      expectedUci.length === 5 &&
      `${from}${to}` === expectedUci.slice(0, 4) &&
      m.promotion !== expectedUci[4]
    ) {
      chessAudio.playIllegal();
      setPracticeStatus({
        type: 'error',
        text: 'Almost! In the Lasker Trap, promote to a KNIGHT instead of a Queen so you give Check right away!',
      });
      return false;
    }

    const matches =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && `${from}${to}` === expectedUci);

    if (!matches) {
      chessAudio.playIllegal();
      setPracticeStatus({
        type: 'error',
        text: `Not that move! Think about ${expected.label.replace(/[+#!?]+/g, '')}—or tap Hint to highlight the trap square!`,
      });
      return false;
    }

    if (c.isCheckmate()) chessAudio.playVictory();
    else if (c.inCheck()) chessAudio.playCheck();
    else if (m.captured) chessAudio.playCapture();
    else chessAudio.playMove();

    const afterHeroFen = c.fen();
    setPracticeFen(afterHeroFen);
    setPracticeLastMove({ from, to });
    setPracticeHint(false);

    const nextIdx = practiceStepIdx + 1;
    if (nextIdx >= activeTrap.steps.length) {
      setPracticeStepIdx(nextIdx);
      setPracticeStatus({
        type: 'done',
        text: `Shabash! You nailed the ${activeTrap.name}! ${expected.explanation}`,
      });
      setMasteredTrapIds(saveMasteredTrap(activeTrap.id));
      chessAudio.playVictory();
      return true;
    }

    // Play simulated opponent reply automatically
    const oppStep = activeTrap.steps[nextIdx];
    setPracticeStepIdx(nextIdx);
    setPracticeStatus({
      type: 'good',
      text: `${expected.label} — ${expected.explanation}`,
    });

    clearPracticeTimer();
    practiceTimerRef.current = window.setTimeout(() => {
      const oppChess = new Chess(afterHeroFen);
      try {
        const om = oppChess.move({
          from: oppStep.uci.slice(0, 2),
          to: oppStep.uci.slice(2, 4),
          promotion: (oppStep.uci[4] as PieceSymbol) || undefined,
        });
        if (om) {
          if (om.captured) chessAudio.playCapture();
          else chessAudio.playMove();
          setPracticeFen(oppChess.fen());
          setPracticeLastMove({ from: om.from, to: om.to });
          const afterOppIdx = nextIdx + 1;
          setPracticeStepIdx(afterOppIdx);
          if (afterOppIdx >= activeTrap.steps.length) {
            setPracticeStatus({
              type: 'done',
              text: `Trap complete! Opponent played ${oppStep.label} and fell completely into your ${activeTrap.name}!`,
            });
            setMasteredTrapIds(saveMasteredTrap(activeTrap.id));
            chessAudio.playVictory();
          } else {
            setPracticeStatus({
              type: 'neutral',
              text: `Opponent played ${oppStep.label} (${oppStep.explanation}) — Now play YOUR next move!`,
            });
          }
        }
      } catch {
        // ignore
      }
    }, 380);

    return true;
  };

  // Sync puzzle state when chapter or puzzle changes
  useEffect(() => {
    if (openChapterIdx !== null && activeChapter) {
      const puz = activeChapter.puzzles[selectedPuzzleIdx] || activeChapter.puzzles[0];
      setPuzzleFen(puz.fen);
      setStepIdx(0);
      setLastMove(null);
      setShowHint(false);
      setShowLessonNotes(mode === 'learn');
      setFeedback({
        type: 'neutral',
        text: `Your turn (${puz.playerColor === 'w' ? 'White' : 'Black'}): Look calmly at the board and play the winning move!`,
      });
      scrollToTopNow();
    }
  }, [openChapterIdx, selectedPuzzleIdx, mode]);

  // Sync trap practice and walkthrough state
  useEffect(() => {
    clearPracticeTimer();
    if (openTrapId && activeTrap) {
      setWalkStep(0);
      if (trapSimMode === 'practice') {
        startTrapPractice(activeTrap);
      }
      scrollToTopNow();
    }
  }, [openTrapId, trapSimMode, activeTrap]);

  const openChapter = (chapIdx: number, puzIdx = 0) => {
    navManager.pushState({
      section: mode === 'puzzles' ? 'puzzles' : 'learn',
      learnSubTab: 'chapters',
      openChapterIdx: chapIdx,
      selectedPuzzleIdx: puzIdx,
      openTrapId: null,
    });
  };

  const loadPuzzleInChapter = (puzIdx: number) => {
    if (openChapterIdx === null) return;
    navManager.replaceState({
      section: mode === 'puzzles' ? 'puzzles' : 'learn',
      learnSubTab: 'chapters',
      openChapterIdx,
      selectedPuzzleIdx: puzIdx,
    });
  };

  const handlePuzzleMove = (from: string, to: string, promo?: PieceSymbol): boolean => {
    if (!activePuzzle || feedback.type === 'solved') return false;
    const expectedUci = activePuzzle.solution[stepIdx];
    if (!expectedUci) return false;

    const c = new Chess(puzzleFen);
    let moveObj;
    try {
      moveObj = c.move({ from, to, promotion: promo || 'q' });
    } catch {
      return false;
    }
    if (!moveObj) return false;

    const playedUci = `${from}${to}${moveObj.promotion || ''}`;
    const isExactMatch =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && `${from}${to}` === expectedUci);

    if (!isExactMatch) {
      chessAudio.playIllegal();
      setFeedback({
        type: 'error',
        text: 'Not quite! Pause 5 seconds and check: Checks, Captures, and Attacks—or tap Hint.',
      });
      return false;
    }

    if (c.inCheck()) chessAudio.playCheck();
    else if (moveObj.captured) chessAudio.playCapture();
    else chessAudio.playMove();

    const nextFen = c.fen();
    setPuzzleFen(nextFen);
    setLastMove({ from, to });
    setShowHint(false);

    const nextStep = stepIdx + 1;
    if (nextStep >= activePuzzle.solution.length) {
      setStepIdx(nextStep);
      setFeedback({ type: 'solved', text: activePuzzle.explanation });
      chessAudio.playVictory();
      onPuzzleSolved(activePuzzle.id);
      return true;
    }

    setStepIdx(nextStep);
    setFeedback({ type: 'good', text: 'Shabash! Great move—calculating the opponent’s forced reply...' });

    window.setTimeout(() => {
      const oppUci = activePuzzle.solution[nextStep];
      if (!oppUci) return;
      const replyChess = new Chess(nextFen);
      try {
        const oppMove = replyChess.move({
          from: oppUci.slice(0, 2),
          to: oppUci.slice(2, 4),
          promotion: (oppUci[4] as PieceSymbol) || undefined,
        });
        if (oppMove) {
          if (oppMove.captured) chessAudio.playCapture();
          else chessAudio.playMove();
          setPuzzleFen(replyChess.fen());
          setLastMove({ from: oppMove.from, to: oppMove.to });
          const afterOppStep = nextStep + 1;
          setStepIdx(afterOppStep);
          if (afterOppStep >= activePuzzle.solution.length) {
            setFeedback({ type: 'solved', text: activePuzzle.explanation });
            onPuzzleSolved(activePuzzle.id);
          } else {
            setFeedback({ type: 'good', text: 'Your turn — play the finishing strike!' });
          }
        }
      } catch {
        // ignore
      }
    }, 340);

    return true;
  };

  const chapterProgress = useMemo(() => {
    return TACTICS_CHAPTERS.map((ch) => {
      const done = ch.puzzles.filter((p) => completedPuzzleIds.includes(p.id)).length;
      return { id: ch.id, done, total: ch.puzzles.length };
    });
  }, [completedPuzzleIds]);

  const totalPuzzles = useMemo(
    () => TACTICS_CHAPTERS.reduce((acc, ch) => acc + ch.puzzles.length, 0),
    []
  );
  const totalSolved = useMemo(
    () =>
      TACTICS_CHAPTERS.reduce(
        (acc, ch) => acc + ch.puzzles.filter((p) => completedPuzzleIds.includes(p.id)).length,
        0
      ),
    [completedPuzzleIds]
  );

  const handleNextPuzzle = () => {
    if (!activeChapter || openChapterIdx === null) return;
    if (selectedPuzzleIdx + 1 < activeChapter.puzzles.length) {
      openChapter(openChapterIdx, selectedPuzzleIdx + 1);
    } else if (openChapterIdx + 1 < TACTICS_CHAPTERS.length) {
      openChapter(openChapterIdx + 1, 0);
    } else {
      navManager.pushState({
        section: mode === 'puzzles' ? 'puzzles' : 'learn',
        learnSubTab: 'chapters',
        openChapterIdx: null,
      });
      scrollToTopNow();
    }
  };

  // =========================================================================
  // VIEW A: FULL-SCREEN INTERACTIVE TRAP SIMULATOR (Walkthrough + Practice)
  // =========================================================================
  if (activeSubTab === 'traps' && activeTrap) {
    const trapIdx = CHESS_TRAPS.findIndex((t) => t.id === activeTrap.id);
    const nextTrap = CHESS_TRAPS[(trapIdx + 1) % CHESS_TRAPS.length];

    const walkArrow =
      trapSimMode === 'walkthrough' && walkthroughState.nextStep
        ? [
            {
              from: walkthroughState.nextStep.uci.slice(0, 2),
              to: walkthroughState.nextStep.uci.slice(2, 4),
              color: '#81B64C',
            },
          ]
        : [];

    const expectedPracticeStep = activeTrap.steps[practiceStepIdx];
    const practiceArrow =
      trapSimMode === 'practice' &&
      practiceHint &&
      expectedPracticeStep &&
      expectedPracticeStep.by === activeTrap.heroColor
        ? [
            {
              from: expectedPracticeStep.uci.slice(0, 2),
              to: expectedPracticeStep.uci.slice(2, 4),
              color: '#81B64C',
            },
          ]
        : [];

    const isPracticeComplete = practiceStatus.type === 'done';
    const isTrapMastered = masteredTrapIds.includes(activeTrap.id);

    return (
      <div className="space-y-4">
        {/* Top Bar with Back Button + Mode Switcher */}
        <div className="bg-[#262421] border border-white/10 rounded-xl p-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                clearPracticeTimer();
                navManager.pushState({
                  section: mode === 'puzzles' ? 'puzzles' : 'learn',
                  learnSubTab: 'traps',
                  openTrapId: null,
                });
                scrollToTopNow();
              }}
              className="px-3 py-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white flex items-center gap-1.5 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              All 12 Traps
            </button>

            <div className="min-w-0 text-center sm:text-left flex-1 px-2">
              <div className="text-[11px] font-bold text-[#81B64C] flex items-center justify-center sm:justify-start gap-1.5">
                <span>{activeTrap.heroColor === 'w' ? 'Play as White' : 'Play as Black'}</span>
                <span>·</span>
                <span>{activeTrap.difficulty}</span>
                {isTrapMastered && <CheckCircle2 className="w-3.5 h-3.5 text-[#81B64C]" />}
              </div>
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">
                {activeTrap.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => openTrapSimulator(nextTrap, trapSimMode)}
              className="px-3 py-1.5 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBECD0] flex items-center gap-1 shrink-0"
            >
              Next Trap
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Simulator Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 bg-[#302E2B] p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => {
                clearPracticeTimer();
                navManager.pushState({
                  section: mode === 'puzzles' ? 'puzzles' : 'learn',
                  learnSubTab: 'traps',
                  openTrapId: activeTrap.id,
                  trapSimMode: 'walkthrough',
                });
                scrollToTopNow();
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                trapSimMode === 'walkthrough'
                  ? 'bg-[#81B64C] text-white'
                  : 'text-[#C8C5C0] hover:text-white'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              Step-by-Step Walkthrough
            </button>
            <button
              type="button"
              onClick={() => {
                startTrapPractice(activeTrap);
                scrollToTopNow();
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                trapSimMode === 'practice'
                  ? 'bg-[#81B64C] text-white'
                  : 'text-[#C8C5C0] hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              Practice Trap Yourself
            </button>
          </div>
        </div>

        {/* Interactive Board + Live Coach Bubble */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Board Column */}
          <div className="lg:col-span-6 bg-[#262421] border border-white/10 rounded-xl p-2.5 sm:p-4 flex flex-col items-center">
            <div className="w-full max-w-[460px] mx-auto space-y-2.5">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-white truncate">{activeTrap.opening}</span>
                <span className="font-mono-tabular font-semibold text-[#EBECD0] bg-[#302E2B] px-2.5 py-1 rounded-md shrink-0">
                  {trapSimMode === 'walkthrough'
                    ? `Move ${walkStep}/${activeTrap.steps.length}`
                    : `${activeTrap.heroColor === 'w' ? 'White' : 'Black'}'s Trap`}
                </span>
              </div>

              {trapSimMode === 'walkthrough' ? (
                <WoodenBoard
                  fen={walkthroughState.fen}
                  orientation={activeTrap.heroColor}
                  canMoveColor="none"
                  lastMove={walkthroughState.lastMove}
                  arrows={walkArrow}
                  showCoordinates={showCoordinates}
                />
              ) : (
                <WoodenBoard
                  fen={practiceFen}
                  orientation={activeTrap.heroColor}
                  canMoveColor={isPracticeComplete ? 'none' : activeTrap.heroColor}
                  onMove={handleTrapPracticeMove}
                  lastMove={practiceLastMove}
                  hintSquare={
                    practiceHint && expectedPracticeStep
                      ? expectedPracticeStep.uci.slice(0, 2)
                      : null
                  }
                  arrows={practiceArrow}
                  showCoordinates={showCoordinates}
                />
              )}
            </div>
          </div>

          {/* Simulator Controls & Coach Bubble Column */}
          <div className="lg:col-span-6 space-y-4">
            {trapSimMode === 'walkthrough' ? (
              <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3.5">
                {/* Coach Bubble explaining CURRENT or STARTING step */}
                <div className="flex items-start gap-3">
                  <AvatarSVG
                    avatarId="av-08"
                    size={42}
                    className="shrink-0 ring-2 ring-[#81B64C]"
                  />
                  <div className="flex-1 bg-[#302E2B] rounded-xl p-3.5 border border-white/10 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#81B64C]">
                        {walkthroughState.currentStep
                          ? `Played: ${walkthroughState.currentStep.label}`
                          : 'Starting Position'}
                      </span>
                      {walkthroughState.nextStep && (
                        <span className="text-[11px] text-[#BAB6B0]">
                          Next: {walkthroughState.nextStep.label}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-white leading-relaxed">
                      {walkthroughState.currentStep
                        ? walkthroughState.currentStep.explanation
                        : `Ready to learn the ${activeTrap.name}? Tap "Next Move" below to watch every move step-by-step from Move 1!`}
                    </p>
                  </div>
                </div>

                {/* Step Controls (< Prev / Next Move >) */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={walkStep === 0}
                    onClick={() => handleWalkStepChange(0)}
                    className="py-2.5 px-3 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-xs font-bold text-white flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    disabled={walkStep === 0}
                    onClick={() => handleWalkStepChange(walkStep - 1)}
                    className="py-2.5 px-3 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-xs font-bold text-white flex items-center justify-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={walkStep >= activeTrap.steps.length}
                    onClick={() => handleWalkStepChange(walkStep + 1)}
                    className="btn-chess-primary py-2.5 px-3 rounded-xl disabled:opacity-45 text-xs flex items-center justify-center gap-1"
                  >
                    Next Move
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Clickable Move List */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-bold text-[#BAB6B0]">
                    Jump to Any Move
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeTrap.steps.map((s, idx) => {
                      const active = walkStep === idx + 1;
                      const played = walkStep > idx + 1;
                      return (
                        <button
                          key={`${s.uci}-${idx}`}
                          type="button"
                          onClick={() => handleWalkStepChange(idx + 1)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-tabular font-bold transition-colors border ${
                            active
                              ? 'bg-[#81B64C] border-[#457524] text-white'
                              : played
                              ? 'bg-[#383531] border-white/15 text-white'
                              : 'bg-[#302E2B] border-white/10 text-[#BAB6B0] hover:text-white'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Switch to Practice CTA */}
                <button
                  type="button"
                  onClick={() => startTrapPractice(activeTrap)}
                  className="w-full py-3 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] border border-[#81B64C]/50 text-xs font-bold text-[#A5D96E] flex items-center justify-center gap-2 transition-colors"
                >
                  <Swords className="w-4 h-4" />
                  Now Try Playing This Trap Yourself!
                </button>
              </div>
            ) : (
              <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3.5">
                <div className="flex items-start gap-3">
                  <AvatarSVG
                    avatarId="av-08"
                    size={42}
                    className="shrink-0 ring-2 ring-[#81B64C]"
                  />
                  <div
                    className={`flex-1 rounded-xl p-3.5 text-xs sm:text-sm border leading-relaxed ${
                      practiceStatus.type === 'done'
                        ? 'bg-[#81B64C]/20 border-[#81B64C]/60 text-white'
                        : practiceStatus.type === 'error'
                        ? 'bg-red-500/15 border-red-500/40 text-red-200'
                        : practiceStatus.type === 'good'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-100'
                        : 'bg-[#302E2B] border-white/10 text-[#E6E3DE]'
                    }`}
                  >
                    {practiceStatus.text}
                  </div>
                </div>

                {practiceHint && expectedPracticeStep && (
                  <div className="rounded-xl bg-[#779556]/20 border border-[#81B64C]/40 p-3 text-xs text-[#EBECD0] flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-[#F5F682] shrink-0 mt-0.5" />
                    <span>
                      Play <strong>{expectedPracticeStep.label}</strong> — {expectedPracticeStep.explanation}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPracticeComplete}
                    onClick={() => setPracticeHint(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-xs font-semibold text-[#EBECD0] flex items-center gap-1.5"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#F5F682]" />
                    Hint
                  </button>
                  <button
                    type="button"
                    onClick={() => startTrapPractice(activeTrap)}
                    className="px-4 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restart Practice
                  </button>
                  {isPracticeComplete && (
                    <button
                      type="button"
                      onClick={() => openTrapSimulator(nextTrap, 'walkthrough')}
                      className="btn-chess-primary px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 ml-auto"
                    >
                      Next Trap
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Detailed Setup / Bait / Strike + Possibility A & B Guide */}
            <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="text-xs font-bold text-[#81B64C] uppercase tracking-wide">
                How This Trap Works (Step-by-Step)
              </div>

              <div className="space-y-2.5">
                <div className="bg-[#302E2B] rounded-xl p-3 border border-white/10">
                  <div className="text-xs font-bold text-white mb-1">1. The Setup</div>
                  <p className="text-xs text-[#D8D5D0] leading-relaxed">{activeTrap.setupText}</p>
                </div>

                <div className="bg-[#302E2B] rounded-xl p-3 border border-amber-400/30">
                  <div className="text-xs font-bold text-amber-300 mb-1">2. The Bait</div>
                  <p className="text-xs text-[#D8D5D0] leading-relaxed">{activeTrap.baitText}</p>
                </div>

                <div className="bg-[#302E2B] rounded-xl p-3 border border-[#81B64C]/40">
                  <div className="text-xs font-bold text-[#A5D96E] mb-1">3. The Winning Strike</div>
                  <p className="text-xs text-[#D8D5D0] leading-relaxed">{activeTrap.strikeText}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="bg-[#81B64C]/15 border border-[#81B64C]/40 rounded-xl p-3">
                  <div className="text-xs font-bold text-[#A5D96E] mb-1">
                    Possibility A: Opponent Takes the Bait
                  </div>
                  <p className="text-xs text-[#E8E5E0] leading-relaxed">
                    {activeTrap.possibilityA}
                  </p>
                </div>
                <div className="bg-sky-500/10 border border-sky-400/35 rounded-xl p-3">
                  <div className="text-xs font-bold text-sky-300 mb-1">
                    Possibility B: What If Opponent Plays Safe?
                  </div>
                  <p className="text-xs text-[#E8E5E0] leading-relaxed">
                    {activeTrap.possibilityB}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: INTERACTIVE CHAPTER LESSON & 4-PUZZLE VIEW
  // =========================================================================
  if (activeSubTab === 'chapters' && activeChapter && activePuzzle && openChapterIdx !== null) {
    const prog = chapterProgress[openChapterIdx];
    const hintArrow =
      showHint && activePuzzle.solution[stepIdx]
        ? [
            {
              from: activePuzzle.solution[stepIdx].slice(0, 2),
              to: activePuzzle.solution[stepIdx].slice(2, 4),
              color: '#81B64C',
            },
          ]
        : [];

    return (
      <div className="space-y-4">
        {/* Top Bar with Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#262421] border border-white/10 rounded-xl p-3">
          <button
            type="button"
            onClick={() => {
              navManager.pushState({
                section: mode === 'puzzles' ? 'puzzles' : 'learn',
                learnSubTab: 'chapters',
                openChapterIdx: null,
              });
              scrollToTopNow();
            }}
            className="px-3 py-2 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white flex items-center gap-1.5 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            All {TACTICS_CHAPTERS.length} Chapters
          </button>

          <div className="min-w-0 text-center sm:text-left flex-1 px-2">
            <div className="text-[11px] font-semibold text-[#81B64C]">
              Chapter {activeChapter.number} · {activeChapter.level} · {prog.done}/{prog.total} Solved
            </div>
            <h2 className="text-sm sm:text-base font-bold text-white truncate">
              {activeChapter.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowLessonNotes((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBECD0] shrink-0"
          >
            {showLessonNotes ? 'Hide Guide' : 'Coach Guide'}
          </button>
        </div>

        {/* Rich Conversational Indian English Coach Story Guide + Possibility A & B */}
        {showLessonNotes && (
          <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3.5">
            <div className="flex items-start gap-3">
              <AvatarSVG avatarId="av-08" size={44} className="shrink-0 ring-2 ring-[#81B64C]" />
              <div className="flex-1 bg-[#302E2B] rounded-xl p-3.5 border border-white/10 space-y-2">
                <div className="text-xs font-bold text-[#81B64C]">
                  Coach Explanation (Simple Step-by-Step)
                </div>
                <p className="text-xs sm:text-sm text-white leading-relaxed">
                  {activeChapter.coachTip}
                </p>
                <p className="text-xs sm:text-sm text-[#D8D5D0] leading-relaxed pt-1 border-t border-white/10">
                  {activeChapter.storyGuide}
                </p>
              </div>
            </div>

            {/* Possibility A vs Possibility B */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="bg-[#81B64C]/15 border border-[#81B64C]/40 rounded-xl p-3">
                <div className="text-xs font-bold text-[#A5D96E] mb-1">
                  {activeChapter.possibilityA.title}
                </div>
                <p className="text-xs text-[#E8E5E0] leading-relaxed">
                  {activeChapter.possibilityA.explanation}
                </p>
              </div>
              <div className="bg-sky-500/10 border border-sky-400/35 rounded-xl p-3">
                <div className="text-xs font-bold text-sky-300 mb-1">
                  {activeChapter.possibilityB.title}
                </div>
                <p className="text-xs text-[#E8E5E0] leading-relaxed">
                  {activeChapter.possibilityB.explanation}
                </p>
              </div>
            </div>

            {/* Key Rules */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeChapter.keyRules.map((rule, i) => (
                <div
                  key={i}
                  className="text-xs text-[#D8D5D0] bg-[#302E2B] rounded-lg px-3 py-2 flex items-start gap-2"
                >
                  <span className="font-bold text-[#81B64C] shrink-0">{i + 1}.</span>
                  <span>{rule}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Interactive Puzzle Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Chessboard */}
          <div className="lg:col-span-6 bg-[#262421] border border-white/10 rounded-xl p-2.5 sm:p-4 flex flex-col items-center">
            <div className="w-full max-w-[460px] mx-auto space-y-2.5">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-white">
                  Puzzle {selectedPuzzleIdx + 1}: {activePuzzle.title}
                </span>
                <span className="font-semibold text-[#EBECD0] bg-[#302E2B] px-2.5 py-1 rounded-md">
                  {activePuzzle.playerColor === 'w' ? 'White to Move' : 'Black to Move'}
                </span>
              </div>

              <WoodenBoard
                fen={puzzleFen}
                orientation={activePuzzle.playerColor}
                canMoveColor={feedback.type === 'solved' ? 'none' : activePuzzle.playerColor}
                onMove={handlePuzzleMove}
                lastMove={lastMove}
                hintSquare={showHint ? activePuzzle.hintSquare : null}
                arrows={hintArrow}
                showCoordinates={showCoordinates}
              />
            </div>
          </div>

          {/* Drill Controls, Feedback & Exercise List */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-[#BAB6B0]">{activePuzzle.concept}</div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {activePuzzle.title}
                    {completedPuzzleIds.includes(activePuzzle.id) && (
                      <CheckCircle2 className="w-4 h-4 text-[#81B64C]" />
                    )}
                  </h3>
                </div>
              </div>

              <div
                className={`rounded-xl p-3.5 text-xs sm:text-sm border leading-relaxed ${
                  feedback.type === 'solved'
                    ? 'bg-[#81B64C]/20 border-[#81B64C]/60 text-white'
                    : feedback.type === 'error'
                    ? 'bg-red-500/15 border-red-500/40 text-red-200'
                    : feedback.type === 'good'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-100'
                    : 'bg-[#302E2B] border-white/10 text-[#E6E3DE]'
                }`}
              >
                {feedback.text}
              </div>

              {showHint && (
                <div className="rounded-xl bg-[#779556]/20 border border-[#81B64C]/40 p-3 text-xs text-[#EBECD0] flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-[#F5F682] shrink-0 mt-0.5" />
                  <span>{activePuzzle.hintText}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-[#EBECD0] flex items-center gap-1.5"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-[#F5F682]" />
                  Hint
                </button>
                <button
                  type="button"
                  onClick={() => loadPuzzleInChapter(selectedPuzzleIdx)}
                  className="px-4 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Retry
                </button>
                {feedback.type === 'solved' && (
                  <button
                    type="button"
                    onClick={handleNextPuzzle}
                    className="btn-chess-primary px-5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 ml-auto"
                  >
                    Next Puzzle
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Chapter Exercises Switcher */}
            <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-2">
              <div className="text-xs font-bold text-[#BAB6B0] mb-1">
                Chapter {activeChapter.number} Puzzles ({prog.done}/{prog.total})
              </div>
              {activeChapter.puzzles.map((p, idx) => {
                const isSolved = completedPuzzleIds.includes(p.id);
                const isCurrent = idx === selectedPuzzleIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadPuzzleInChapter(idx)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                      isCurrent
                        ? 'bg-[#383531] border border-[#81B64C] text-white'
                        : 'bg-[#302E2B] hover:bg-[#3A3733] text-[#D8D5D0]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {idx + 1}. {p.title}
                      </div>
                      <div className="text-[11px] text-[#BAB6B0]">{p.concept}</div>
                    </div>
                    {isSolved ? (
                      <CheckCircle2 className="w-4 h-4 text-[#81B64C] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 opacity-50 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW C: MAIN 3-SUB-TAB LEARN HUB (Basics | Master Chapters | Traps Vault)
  // =========================================================================
  const enPassantCanMove: 'w' | 'b' | 'both' =
    activeRule.id === 'rule-en-passant'
      ? ruleSetupDone
        ? 'w'
        : 'b'
      : 'w';

  return (
    <div className="space-y-4">
      {/* Header + 3 Clean Sub-Tabs */}
      <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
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
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                {mode === 'puzzles' ? (
                  <Puzzle className="w-5 h-5 text-[#81B64C]" />
                ) : (
                  <GraduationCap className="w-5 h-5 text-[#81B64C]" />
                )}
                {mode === 'puzzles' ? 'Tactics & Traps' : 'Learn Chess'}
              </h2>
              <p className="text-xs text-[#BAB6B0]">
                {TACTICS_CHAPTERS.length} Chapters ({totalSolved}/{totalPuzzles} Solved) ·{' '}
                {CHESS_TRAPS.length} Deadly Traps
              </p>
            </div>
          </div>
        </div>

        {/* 3 Sub-Tabs: Basics | Master Chapters | Traps Vault */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#302E2B] p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => {
              navManager.pushState({
                section: mode === 'puzzles' ? 'puzzles' : 'learn',
                learnSubTab: 'basics',
                openChapterIdx: null,
                openTrapId: null,
              });
              scrollToTopNow();
            }}
            className={`py-2.5 px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeSubTab === 'basics'
                ? 'bg-[#81B64C] text-white'
                : 'text-[#C8C5C0] hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Basics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              navManager.pushState({
                section: mode === 'puzzles' ? 'puzzles' : 'learn',
                learnSubTab: 'chapters',
                openChapterIdx: null,
                openTrapId: null,
              });
              scrollToTopNow();
            }}
            className={`py-2.5 px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeSubTab === 'chapters'
                ? 'bg-[#81B64C] text-white'
                : 'text-[#C8C5C0] hover:text-white'
            }`}
          >
            <Target className="w-4 h-4 shrink-0" />
            <span className="truncate">Chapters ({TACTICS_CHAPTERS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              navManager.pushState({
                section: mode === 'puzzles' ? 'puzzles' : 'learn',
                learnSubTab: 'traps',
                openChapterIdx: null,
                openTrapId: null,
              });
              scrollToTopNow();
            }}
            className={`py-2.5 px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
              activeSubTab === 'traps'
                ? 'bg-[#81B64C] text-white'
                : 'text-[#C8C5C0] hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span className="truncate">Traps ({CHESS_TRAPS.length})</span>
          </button>
        </div>
      </div>

      {/* =========================================================
          SUB-TAB 1: BASICS (Rules Made Super Easy)
      ========================================================= */}
      {activeSubTab === 'basics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Rule Selector */}
          <div className="lg:col-span-4 bg-[#262421] border border-white/10 rounded-xl p-3 space-y-1.5 max-h-[540px] overflow-y-auto overscroll-contain">
            {BASIC_RULES.map((rule, idx) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => handleSelectRule(idx)}
                className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors flex items-center justify-between gap-2 ${
                  idx === selectedRuleIdx
                    ? 'bg-[#383531] border border-[#81B64C] text-white'
                    : 'hover:bg-[#302E2B] text-[#C8C5C0]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{rule.title}</div>
                  <div className="text-xs text-[#BAB6B0] truncate">{rule.subtitle}</div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
              </button>
            ))}
          </div>

          {/* Interactive Rule Board + Coaching */}
          <div className="lg:col-span-8 bg-[#262421] border border-white/10 rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-6 space-y-2.5 max-w-[380px] w-full mx-auto">
                <WoodenBoard
                  fen={ruleBoardFen}
                  orientation="w"
                  canMoveColor={enPassantCanMove}
                  onMove={handleRuleManualMove}
                  lastMove={ruleLastMove}
                  highlightSquares={
                    ruleDemoPlayed || ruleSetupDone ? [] : activeRule.highlightSquares
                  }
                  targetSquares={
                    ruleDemoPlayed || ruleSetupDone ? [] : activeRule.targetSquares
                  }
                  showCoordinates={showCoordinates}
                />
                {ruleStatusText && (
                  <div className="rounded-xl bg-[#302E2B] border border-white/10 p-3 text-xs text-[#EBECD0] leading-relaxed">
                    {ruleStatusText}
                  </div>
                )}
              </div>

              <div className="md:col-span-6 flex flex-col justify-between space-y-3.5">
                <div className="space-y-3">
                  <div className="text-xs text-[#81B64C] font-bold">{activeRule.subtitle}</div>
                  <h3 className="text-xl font-extrabold text-white">{activeRule.title}</h3>
                  <p className="text-sm text-[#E0DDD8] leading-relaxed">
                    {activeRule.description}
                  </p>
                  <ul className="space-y-2 pt-1">
                    {activeRule.keyPoints.map((pt, i) => (
                      <li key={i} className="text-xs text-[#C8C5C0] flex items-start gap-2">
                        <span className="text-[#81B64C] font-bold mt-0.5">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Rule Action Buttons (Special 2-Step Live Flow for En Passant) */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                  {activeRule.setupMove && !ruleSetupDone && (
                    <button
                      type="button"
                      onClick={handleRuleSetupMove}
                      className="btn-chess-primary px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Step 1: Opponent Pushes d7 → d5
                    </button>
                  )}

                  {activeRule.demoMove && (!activeRule.setupMove || ruleSetupDone) && (
                    <button
                      type="button"
                      onClick={handleRuleDemoMove}
                      className="btn-chess-primary px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {activeRule.setupMove
                        ? 'Step 2: Play En Passant (e5 → d6)'
                        : 'Demonstrate Move'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelectRule(selectedRuleIdx)}
                    className="px-4 py-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Board
                  </button>
                </div>
              </div>
            </div>

            {/* Possibility A & B for this Basic Rule */}
            {(activeRule.possibilityA || activeRule.possibilityB) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                {activeRule.possibilityA && (
                  <div className="bg-[#81B64C]/15 border border-[#81B64C]/40 rounded-xl p-3">
                    <div className="text-xs font-bold text-[#A5D96E] mb-1">
                      Possibility A: Best Way to Use It
                    </div>
                    <p className="text-xs text-[#E8E5E0] leading-relaxed">
                      {activeRule.possibilityA}
                    </p>
                  </div>
                )}
                {activeRule.possibilityB && (
                  <div className="bg-sky-500/10 border border-sky-400/35 rounded-xl p-3">
                    <div className="text-xs font-bold text-sky-300 mb-1">
                      Possibility B: What If It’s Blocked or Tricky?
                    </div>
                    <p className="text-xs text-[#E8E5E0] leading-relaxed">
                      {activeRule.possibilityB}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          SUB-TAB 2: MASTER CHAPTERS (10 Chapters, Beginner -> God-Level)
      ========================================================= */}
      {activeSubTab === 'chapters' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {TACTICS_CHAPTERS.map((ch, idx) => {
            const prog = chapterProgress[idx];
            const isDone = prog.done === prog.total;

            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => openChapter(idx, 0)}
                className="text-left bg-[#262421] hover:bg-[#2C2A26] border border-white/10 hover:border-[#81B64C]/70 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#81B64C]">
                      Chapter {ch.number} · {ch.level}
                    </span>
                    <span className="font-mono-tabular text-[#BAB6B0] flex items-center gap-1">
                      {isDone && <Award className="w-3.5 h-3.5 text-[#81B64C]" />}
                      {prog.done}/{prog.total}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white leading-snug">{ch.title}</h3>
                  <p className="text-xs text-[#BAB6B0] line-clamp-2">{ch.subtitle}</p>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="w-full h-1.5 bg-[#302E2B] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#81B64C] transition-all duration-300"
                      style={{ width: `${(prog.done / prog.total) * 100}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#EBECD0]">
                    <span>Story Guide + {prog.total} Puzzles</span>
                    <ChevronRight className="w-4 h-4 text-[#81B64C]" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* =========================================================
          SUB-TAB 3: TRAPS VAULT (12 Interactive Traps)
      ========================================================= */}
      {activeSubTab === 'traps' && (
        <div className="space-y-3.5">
          {/* Vault Intro + All / White / Black Filter */}
          <div className="bg-[#262421] border border-white/10 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white">
                  Traps Vault · Watch &amp; Practice ({masteredTrapIds.length}/{CHESS_TRAPS.length} Mastered)
                </div>
                <div className="text-xs text-[#BAB6B0]">
                  Tap any trap to step through Move 1 → Checkmate, then play it yourself!
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 bg-[#302E2B] p-1 rounded-xl border border-white/10 shrink-0">
              {(
                [
                  { id: 'all', label: `All (${CHESS_TRAPS.length})` },
                  { id: 'w', label: `White (${CHESS_TRAPS.filter((t) => t.side === 'w').length})` },
                  { id: 'b', label: `Black (${CHESS_TRAPS.filter((t) => t.side === 'b').length})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTrapFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    trapFilter === f.id
                      ? 'bg-[#81B64C] text-white'
                      : 'text-[#C8C5C0] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Trap Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredTraps.map((trap) => {
              const mastered = masteredTrapIds.includes(trap.id);
              return (
                <div
                  key={trap.id}
                  className="bg-[#262421] border border-white/10 hover:border-[#81B64C]/70 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-bold ${
                          trap.heroColor === 'w' ? 'text-[#EBECD0]' : 'text-amber-300'
                        }`}
                      >
                        Play as {trap.heroColor === 'w' ? 'White' : 'Black'} · {trap.difficulty}
                      </span>
                      {mastered ? (
                        <span className="text-[#81B64C] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mastered
                        </span>
                      ) : (
                        <span className="text-[#BAB6B0] font-mono-tabular">
                          {trap.steps.length} moves
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-extrabold text-white leading-snug">
                      {trap.name}
                    </h3>
                    <div className="text-[11px] font-semibold text-[#81B64C]">{trap.opening}</div>
                    <p className="text-xs text-[#C8C5C0] line-clamp-2 leading-relaxed">
                      {trap.tagline}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openTrapSimulator(trap, 'walkthrough')}
                      className="py-2 px-3 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#81B64C]" />
                      Walkthrough
                    </button>
                    <button
                      type="button"
                      onClick={() => openTrapSimulator(trap, 'practice')}
                      className="btn-chess-primary py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      Practice
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
