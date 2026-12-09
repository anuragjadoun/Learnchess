export type PieceColor = 'w' | 'b';

export type GameMode = 'bot' | 'online' | 'lan' | 'hotspot' | 'local';

export type MoveClassification =
  | 'Brilliant'
  | 'Best'
  | 'Good'
  | 'Inaccuracy'
  | 'Mistake'
  | 'Blunder';

export interface UserProfile {
  id: string;
  displayName: string;
  avatarId: string;
  soundEnabled: boolean;
  showCoordinates: boolean;
  chatEnabled: boolean;
  createdAt: number;
}

export interface BotProfile {
  id: 'ronin' | 'blaze' | 'viper' | 'nova' | 'magnusx' | 'gmzero';
  name: string;
  elo: number;
  title: string;
  tagline: string;
  avatarId: string;
  depth: number;
  blunderRate: number;
  thinkMs: [number, number];
}

export interface TimeControl {
  id: string;
  label: string;
  minutes: number;
  increment: number;
  category: 'Bullet' | 'Blitz' | 'Rapid' | 'Classical' | 'Untimed';
}

export interface MoveAnalysis {
  ply: number;
  moveNumber: number;
  color: PieceColor;
  san: string;
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  evalCp: number; // From White's perspective, capped +-2000, mate +-10000
  bestSan: string;
  bestFrom: string;
  bestTo: string;
  cpl: number;
  classification: MoveClassification;
  byPlayerName?: string;
}

export interface MatchAnalysisSummary {
  whiteAccuracy: number;
  blackAccuracy: number;
  whiteCounts: Record<MoveClassification, number>;
  blackCounts: Record<MoveClassification, number>;
  moves: MoveAnalysis[];
}

export interface MatchRecord {
  id: string;
  timestamp: number;
  mode: GameMode;
  timeControlLabel: string;
  pgn: string;
  finalFen: string;
  playerColor: PieceColor;
  whiteName: string;
  whiteAvatarId: string;
  whitePartnerName?: string;
  blackName: string;
  blackAvatarId: string;
  blackPartnerName?: string;
  result: 'win' | 'loss' | 'draw';
  winner: PieceColor | 'draw';
  reason: string;
  totalMoves: number;
  analysis?: MatchAnalysisSummary;
}

export interface StatsSummary {
  totalMatches: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  currentStreak: number;
  bestStreak: number;
}

export interface TeamMember {
  peerId: string;
  name: string;
  avatarId: string;
  color: PieceColor;
  role: 'primary' | 'partner';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatarId: string;
  senderColor?: PieceColor;
  text: string;
  timestamp: number;
  isReaction?: boolean;
}

export interface RuleLesson {
  id: string;
  title: string;
  subtitle: string;
  fen: string;
  highlightSquares?: string[];
  targetSquares?: string[];
  description: string;
  keyPoints: string[];
  possibilityA?: string;
  possibilityB?: string;
  setupMove?: { from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n'; caption: string };
  demoMove?: { from: string; to: string; promotion?: 'q' | 'r' | 'b' | 'n' };
}

export interface TacticsPuzzle {
  id: string;
  chapterId: string;
  title: string;
  concept: string;
  fen: string;
  playerColor: PieceColor;
  solution: string[];
  hintSquare: string;
  hintText: string;
  explanation: string;
}

export interface TacticsChapter {
  id: string;
  number: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Master' | 'Grandmaster' | 'God-Level';
  title: string;
  subtitle: string;
  description: string;
  coachTip: string;
  storyGuide: string;
  possibilityA: { title: string; explanation: string };
  possibilityB: { title: string; explanation: string };
  keyRules: string[];
  puzzles: TacticsPuzzle[];
}

export interface TrapMoveStep {
  uci: string;
  by: PieceColor;
  moveNumber: number;
  label: string;
  explanation: string;
  arrowColor?: string;
}

export interface ChessTrap {
  id: string;
  name: string;
  side: PieceColor; // Filter category: 'w' = Traps as White, 'b' = Traps as Black
  heroColor: PieceColor; // Color the user controls in Practice mode
  difficulty: 'Easy' | 'Intermediate' | 'Master';
  opening: string;
  tagline: string;
  setupText: string;
  baitText: string;
  strikeText: string;
  possibilityA: string;
  possibilityB: string;
  steps: TrapMoveStep[];
}

