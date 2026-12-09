import { Chess, Move, PieceSymbol } from 'chess.js';
import {
  BotProfile,
  MatchAnalysisSummary,
  MoveAnalysis,
  MoveClassification,
  PieceColor,
} from '../types/chess';

export const BOTS: BotProfile[] = [
  {
    id: 'ronin',
    name: 'Rookie Ronin',
    elo: 400,
    title: 'Novice',
    tagline: 'Plays fast, loves wild pawn pushes.',
    avatarId: 'bot-ronin',
    depth: 1,
    blunderRate: 0.45,
    thinkMs: [300, 620],
  },
  {
    id: 'blaze',
    name: 'Blaze',
    elo: 800,
    title: 'Attacker',
    tagline: 'Aggressive attacker who hunts for early checks.',
    avatarId: 'bot-blaze',
    depth: 1,
    blunderRate: 0.2,
    thinkMs: [380, 780],
  },
  {
    id: 'viper',
    name: 'Viper',
    elo: 1200,
    title: 'Tactician',
    tagline: 'Sneaky tactician waiting for you to hang a piece.',
    avatarId: 'bot-viper',
    depth: 2,
    blunderRate: 0.07,
    thinkMs: [450, 900],
  },
  {
    id: 'nova',
    name: 'Nova',
    elo: 1500,
    title: 'Calculator',
    tagline: 'Sharp calculator with dangerous endgame speed.',
    avatarId: 'bot-nova',
    depth: 2,
    blunderRate: 0.02,
    thinkMs: [500, 950],
  },
  {
    id: 'magnusx',
    name: 'Magnus X',
    elo: 1850,
    title: 'Master',
    tagline: 'Ruthless positional master who squeezes every square.',
    avatarId: 'bot-magnusx',
    depth: 3,
    blunderRate: 0,
    thinkMs: [550, 1050],
  },
  {
    id: 'gmzero',
    name: 'Grandmaster Zero',
    elo: 2200,
    title: 'Grandmaster',
    tagline: 'Cold-blooded perfection. Zero mercy.',
    avatarId: 'bot-gmzero',
    depth: 3,
    blunderRate: 0,
    thinkMs: [600, 1150],
  },
];

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-Square Tables (from White's perspective, rank 8 at row 0, rank 1 at row 7)
const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -22, -22, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 10, 15, 15, 10, 0, -30],
  [-30, 5, 15, 20, 20, 15, 5, -30],
  [-30, 0, 15, 20, 20, 15, 0, -30],
  [-30, 5, 10, 15, 15, 10, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
];

const BISHOP_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 10, 10, 5, 0, -10],
  [-10, 5, 5, 10, 10, 5, 5, -10],
  [-10, 0, 10, 10, 10, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 5, 0, 0, 0, 0, 5, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [5, 10, 10, 10, 10, 10, 10, 5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 5, 5, 0, 0, 0],
];

const QUEEN_PST = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
];

const KING_END_PST = [
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50],
];

function getPstValue(type: PieceSymbol, color: PieceColor, row: number, col: number, isEndgame: boolean): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PAWN_PST[r][col];
    case 'n':
      return KNIGHT_PST[r][col];
    case 'b':
      return BISHOP_PST[r][col];
    case 'r':
      return ROOK_PST[r][col];
    case 'q':
      return QUEEN_PST[r][col];
    case 'k':
      return isEndgame ? KING_END_PST[r][col] : KING_MID_PST[r][col];
  }
}

/**
 * Static board evaluation in centipawns from White's perspective.
 */
export function evaluatePosition(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -10000 : 10000;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    return 0;
  }

  const board = chess.board();
  let nonKingMaterial = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (sq && sq.type !== 'k') {
        nonKingMaterial += PIECE_VALUES[sq.type];
      }
    }
  }
  const isEndgame = nonKingMaterial < 2600;

  let score = 0;
  let wBishops = 0;
  let bBishops = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const val = PIECE_VALUES[sq.type] + getPstValue(sq.type, sq.color, r, c, isEndgame);
      if (sq.color === 'w') {
        score += val;
        if (sq.type === 'b') wBishops++;
      } else {
        score -= val;
        if (sq.type === 'b') bBishops++;
      }
    }
  }

  if (wBishops >= 2) score += 30;
  if (bBishops >= 2) score -= 30;

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return moves.sort((a, b) => {
    let scoreA = 0;
    let scoreB = 0;
    if (a.captured) scoreA += 10 * PIECE_VALUES[a.captured] - PIECE_VALUES[a.piece];
    if (b.captured) scoreB += 10 * PIECE_VALUES[b.captured] - PIECE_VALUES[b.piece];
    if (a.promotion) scoreA += PIECE_VALUES[a.promotion];
    if (b.promotion) scoreB += PIECE_VALUES[b.promotion];
    if (a.san.includes('+')) scoreA += 50;
    if (b.san.includes('+')) scoreB += 50;
    return scoreB - scoreA;
  });
}

function alphabeta(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizingWhite: boolean,
  deadlineMs: number,
  nodes: { count: number }
): number {
  nodes.count++;
  if (depth === 0 || chess.isGameOver() || (nodes.count % 256 === 0 && performance.now() > deadlineMs)) {
    const raw = evaluatePosition(chess);
    // Prefer faster mates
    if (raw > 9000) return raw + depth * 10;
    if (raw < -9000) return raw - depth * 10;
    return raw;
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) return evaluatePosition(chess);

  if (maximizingWhite) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = alphabeta(chess, depth - 1, alpha, beta, false, deadlineMs, nodes);
      chess.undo();
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = alphabeta(chess, depth - 1, alpha, beta, true, deadlineMs, nodes);
      chess.undo();
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function findBestMoveSync(
  fen: string,
  depth: number,
  timeBudgetMs = 850
): { move: Move; evalCp: number } | null {
  const chess = new Chess(fen);
  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) return null;

  const maximizingWhite = chess.turn() === 'w';
  const deadline = performance.now() + timeBudgetMs;
  const nodes = { count: 0 };

  let bestMove = moves[0];
  let bestScore = maximizingWhite ? -Infinity : Infinity;

  for (const move of moves) {
    chess.move(move);
    const score = alphabeta(
      chess,
      Math.max(0, depth - 1),
      -Infinity,
      Infinity,
      !maximizingWhite,
      deadline,
      nodes
    );
    chess.undo();

    if (maximizingWhite) {
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    } else {
      if (score < bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
  }

  return { move: bestMove, evalCp: bestScore };
}

/**
 * Asynchronous non-blocking bot move chooser with personality & ELO tuning.
 */
export async function computeBotMove(fen: string, bot: BotProfile): Promise<Move | null> {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  // Natural human-like thinking pause
  const [minDelay, maxDelay] = bot.thinkMs;
  const delay = minDelay + Math.random() * (maxDelay - minDelay);
  await new Promise((resolve) => setTimeout(resolve, delay));

  // Intentional casual blunder for lower ELO bots
  if (Math.random() < bot.blunderRate) {
    const captures = legalMoves.filter((m) => m.captured);
    if (captures.length > 0 && Math.random() < 0.45) {
      return captures[Math.floor(Math.random() * captures.length)];
    }
    return legalMoves[Math.floor(Math.random() * legalMoves.length)];
  }

  // Top bots use deeper search on fewer pieces
  let searchDepth = bot.depth;
  if (bot.id === 'gmzero' || bot.id === 'magnusx') {
    const pieceCount = chess
      .board()
      .flat()
      .filter(Boolean).length;
    if (pieceCount <= 12) searchDepth = 4;
  }

  // Small jitter for lower-rated bots so games stay varied
  if (bot.id === 'ronin' || bot.id === 'blaze') {
    const scored: { move: Move; score: number }[] = [];
    const isWhite = chess.turn() === 'w';
    for (const m of legalMoves) {
      chess.move(m);
      const ev = evaluatePosition(chess) + (Math.random() * 60 - 30);
      chess.undo();
      scored.push({ move: m, score: isWhite ? ev : -ev });
    }
    scored.sort((a, b) => b.score - a.score);
    const pool = scored.slice(0, bot.id === 'ronin' ? 4 : 2);
    return pool[Math.floor(Math.random() * pool.length)].move;
  }

  const res = findBestMoveSync(
    fen,
    searchDepth,
    bot.id === 'gmzero' ? 950 : bot.id === 'magnusx' ? 750 : 580
  );
  return res ? res.move : legalMoves[0];
}

function classifyMove(cpl: number, wasCaptureOrCheck: boolean, isBest: boolean): MoveClassification {
  if (isBest) {
    if (wasCaptureOrCheck && cpl <= 0) return 'Best';
    return 'Best';
  }
  if (cpl <= 18) return 'Best';
  if (cpl <= 55) return 'Good';
  if (cpl <= 125) return 'Inaccuracy';
  if (cpl <= 260) return 'Mistake';
  return 'Blunder';
}

function calcAccuracy(cpls: number[]): number {
  if (cpls.length === 0) return 100;
  const avg = cpls.reduce((a, b) => a + b, 0) / cpls.length;
  const raw = 103.1668 * Math.exp(-0.0045 * avg) - 3.1669;
  return Math.max(12, Math.min(99.8, Math.round(raw * 10) / 10));
}

export async function analyzeGamePGN(pgn: string): Promise<MatchAnalysisSummary> {
  const replay = new Chess();
  try {
    replay.loadPgn(pgn);
  } catch {
    return {
      whiteAccuracy: 100,
      blackAccuracy: 100,
      whiteCounts: { Brilliant: 0, Best: 0, Good: 0, Inaccuracy: 0, Mistake: 0, Blunder: 0 },
      blackCounts: { Brilliant: 0, Best: 0, Good: 0, Inaccuracy: 0, Mistake: 0, Blunder: 0 },
      moves: [],
    };
  }

  const history = replay.history({ verbose: true });
  const sim = new Chess();
  const analyzed: MoveAnalysis[] = [];

  const whiteCpls: number[] = [];
  const blackCpls: number[] = [];

  const emptyCounts = (): Record<MoveClassification, number> => ({
    Brilliant: 0,
    Best: 0,
    Good: 0,
    Inaccuracy: 0,
    Mistake: 0,
    Blunder: 0,
  });
  const whiteCounts = emptyCounts();
  const blackCounts = emptyCounts();

  for (let i = 0; i < history.length; i++) {
    // Yield to browser UI every 4 moves so analysis never freezes
    if (i % 4 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }

    const played = history[i];
    const fenBefore = sim.fen();
    const turn = sim.turn();

    // Depth-2 search for best move in position
    const bestRes = findBestMoveSync(fenBefore, 2, 120);
    const bestMove = bestRes?.move ?? played;
    const bestEvalFromWhite = bestRes?.evalCp ?? evaluatePosition(sim);

    // Apply played move and evaluate resulting position
    sim.move(played);
    const fenAfter = sim.fen();

    // Evaluate played move at depth-1 from opponent's turn to match depth-2 horizon
    const afterRes = findBestMoveSync(fenAfter, 1, 60);
    const playedEvalFromWhite = afterRes ? afterRes.evalCp : evaluatePosition(sim);

    const bestForMover = turn === 'w' ? bestEvalFromWhite : -bestEvalFromWhite;
    const playedForMover = turn === 'w' ? playedEvalFromWhite : -playedEvalFromWhite;

    const rawCpl = Math.max(0, Math.min(1200, bestForMover - playedForMover));
    const isBest = played.from === bestMove.from && played.to === bestMove.to && played.promotion === bestMove.promotion;

    let classification = classifyMove(rawCpl, Boolean(played.captured || played.san.includes('+')), isBest);

    // Detect "Brilliant" if a sacrifice/check/high-impact move matches best move in complex position
    if (isBest && played.captured === undefined && played.san.includes('+') && history.length > 10 && i > 6) {
      classification = 'Brilliant';
    } else if (isBest && played.piece !== 'p' && played.captured && PIECE_VALUES[played.piece] > PIECE_VALUES[played.captured] + 150) {
      classification = 'Brilliant';
    }

    const cpl = isBest ? 0 : rawCpl;
    if (turn === 'w') {
      whiteCpls.push(cpl);
      whiteCounts[classification]++;
    } else {
      blackCpls.push(cpl);
      blackCounts[classification]++;
    }

    analyzed.push({
      ply: i + 1,
      moveNumber: Math.floor(i / 2) + 1,
      color: turn,
      san: played.san,
      from: played.from,
      to: played.to,
      fenBefore,
      fenAfter,
      evalCp: Math.max(-2000, Math.min(2000, playedEvalFromWhite)),
      bestSan: bestMove.san,
      bestFrom: bestMove.from,
      bestTo: bestMove.to,
      cpl,
      classification,
    });
  }

  return {
    whiteAccuracy: calcAccuracy(whiteCpls),
    blackAccuracy: calcAccuracy(blackCpls),
    whiteCounts,
    blackCounts,
    moves: analyzed,
  };
}
