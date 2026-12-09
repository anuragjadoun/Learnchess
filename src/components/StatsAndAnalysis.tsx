import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Flame,
  History,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { analyzeGamePGN } from '../engine/chessAI';
import { MatchAnalysisSummary, MatchRecord, MoveClassification } from '../types/chess';
import { computeStats } from '../utils/storage';
import { AvatarSVG } from './AvatarSVG';
import { BoardArrow, WoodenBoard } from './WoodenBoard';

interface StatsAndAnalysisProps {
  matches: MatchRecord[];
  selectedMatchId: string | null;
  onSelectMatch: (id: string | null) => void;
  onUpdateMatchAnalysis: (matchId: string, analysis: MatchAnalysisSummary) => void;
  onClearHistory: () => void;
  showCoordinates: boolean;
  onBackHome?: () => void;
}

const CLASS_META: Record<MoveClassification, { color: string; symbol: string }> = {
  Brilliant: { color: 'text-cyan-300', symbol: '!!' },
  Best: { color: 'text-[#81B64C]', symbol: '★' },
  Good: { color: 'text-emerald-200', symbol: '✓' },
  Inaccuracy: { color: 'text-amber-300', symbol: '?!' },
  Mistake: { color: 'text-orange-400', symbol: '?' },
  Blunder: { color: 'text-red-400', symbol: '??' },
};

const START_FEN = new Chess().fen();

export const StatsAndAnalysis: React.FC<StatsAndAnalysisProps> = ({
  matches,
  selectedMatchId,
  onSelectMatch,
  onUpdateMatchAnalysis,
  onClearHistory,
  showCoordinates,
  onBackHome,
}) => {
  const stats = useMemo(() => computeStats(matches), [matches]);
  const selectedMatch = useMemo(
    () => matches.find((m) => m.id === selectedMatchId) || null,
    [matches, selectedMatchId]
  );

  const [analyzing, setAnalyzing] = useState(false);
  const [plyIndex, setPlyIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    if (!selectedMatch) return;
    setPlyIndex(selectedMatch.analysis?.moves.length ?? 0);
    if (selectedMatch.analysis) return;

    let cancelled = false;
    setAnalyzing(true);
    analyzeGamePGN(selectedMatch.pgn).then((summary) => {
      if (cancelled) return;
      setAnalyzing(false);
      onUpdateMatchAnalysis(selectedMatch.id, summary);
      setPlyIndex(summary.moves.length);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedMatch?.id]);

  useEffect(() => {
    if (!selectedMatch?.analysis) return;
    const maxPly = selectedMatch.analysis.moves.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setPlyIndex((p) => Math.max(0, p - 1));
      if (e.key === 'ArrowRight') setPlyIndex((p) => Math.min(maxPly, p + 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedMatch?.analysis]);

  if (selectedMatch) {
    const analysis = selectedMatch.analysis;
    const maxPly = analysis?.moves.length ?? 0;
    const currentMove = plyIndex > 0 && analysis ? analysis.moves[plyIndex - 1] : null;
    const currentFen = currentMove ? currentMove.fenAfter : START_FEN;
    const evalCp = currentMove ? currentMove.evalCp : 0;

    const whiteBarPct = Math.max(6, Math.min(94, 50 + (evalCp / 800) * 44));
    const evalDisplay =
      Math.abs(evalCp) >= 9000
        ? evalCp > 0
          ? '+M'
          : '-M'
        : `${evalCp >= 0 ? '+' : ''}${(evalCp / 100).toFixed(1)}`;

    const arrows: BoardArrow[] = [];
    if (
      currentMove &&
      (currentMove.classification === 'Inaccuracy' ||
        currentMove.classification === 'Mistake' ||
        currentMove.classification === 'Blunder') &&
      currentMove.bestFrom &&
      currentMove.bestTo
    ) {
      arrows.push({ from: currentMove.bestFrom, to: currentMove.bestTo, color: '#81B64C' });
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#262421] border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectMatch(null)}
              className="px-3 py-2 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] text-xs font-semibold text-white flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              All Matches
            </button>
            <div>
              <h2 className="text-lg font-bold text-white">Post-Game Analysis</h2>
              <div className="text-xs text-[#BAB6B0]">
                {selectedMatch.whiteName} vs {selectedMatch.blackName} · {selectedMatch.reason}
              </div>
            </div>
          </div>

          <div className="text-xs font-semibold text-[#EBECD0] bg-[#302E2B] px-3 py-1.5 rounded-lg">
            {selectedMatch.result === 'win'
              ? 'Victory'
              : selectedMatch.result === 'loss'
              ? 'Defeat'
              : 'Draw'}{' '}
            · {selectedMatch.totalMoves} moves
          </div>
        </div>

        {analyzing || !analysis ? (
          <div className="bg-[#262421] border border-white/10 rounded-xl p-10 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-[#81B64C] mx-auto animate-pulse" />
            <div className="text-base font-bold text-white">Reviewing Every Move...</div>
            <p className="text-xs text-[#BAB6B0]">
              Measuring move accuracy, best continuations, and tactical turning points.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-6 bg-[#262421] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-stretch gap-2.5 max-w-[460px] mx-auto">
                <div className="w-6 rounded-lg overflow-hidden bg-[#312E2B] border border-white/15 flex flex-col justify-end relative shrink-0">
                  <div
                    className="w-full bg-white transition-all duration-300"
                    style={{ height: `${whiteBarPct}%` }}
                  />
                  <span
                    className={`absolute inset-x-0 text-center text-[9px] font-mono-tabular font-bold ${
                      evalCp >= 0 ? 'bottom-1 text-[#262421]' : 'top-1 text-white'
                    }`}
                  >
                    {evalDisplay}
                  </span>
                </div>

                <div className="flex-1">
                  <WoodenBoard
                    fen={
                      currentMove &&
                      (currentMove.classification === 'Inaccuracy' ||
                        currentMove.classification === 'Mistake' ||
                        currentMove.classification === 'Blunder')
                        ? currentMove.fenBefore
                        : currentFen
                    }
                    orientation={selectedMatch.playerColor}
                    canMoveColor="none"
                    lastMove={currentMove ? { from: currentMove.from, to: currentMove.to } : null}
                    arrows={arrows}
                    showCoordinates={showCoordinates}
                  />
                </div>
              </div>

              {currentMove && (
                <div className="max-w-[460px] mx-auto rounded-xl bg-[#302E2B] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className={`font-bold ${CLASS_META[currentMove.classification].color}`}>
                    {currentMove.moveNumber}
                    {currentMove.color === 'w' ? '.' : '...'} {currentMove.san} (
                    {currentMove.classification})
                  </span>
                  {currentMove.bestSan !== currentMove.san && (
                    <span className="text-[#81B64C] font-semibold">Best: {currentMove.bestSan}</span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPlyIndex(0)}
                  disabled={plyIndex === 0}
                  className="p-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-white"
                  aria-label="Start"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlyIndex((p) => Math.max(0, p - 1))}
                  disabled={plyIndex === 0}
                  className="p-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-white"
                  aria-label="Previous Move"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 text-xs font-mono-tabular text-[#C8C5C0]">
                  {plyIndex} / {maxPly}
                </span>
                <button
                  type="button"
                  onClick={() => setPlyIndex((p) => Math.min(maxPly, p + 1))}
                  disabled={plyIndex === maxPly}
                  className="p-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-white"
                  aria-label="Next Move"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlyIndex(maxPly)}
                  disabled={plyIndex === maxPly}
                  className="p-2.5 rounded-xl bg-[#302E2B] hover:bg-[#3A3733] disabled:opacity-40 text-white"
                  aria-label="End"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <AvatarSVG avatarId={selectedMatch.whiteAvatarId} size={34} />
                    <div className="min-w-0">
                      <div className="text-xs text-[#BAB6B0]">White</div>
                      <div className="text-sm font-bold text-white truncate">
                        {selectedMatch.whiteName}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold font-mono-tabular text-[#EBECD0]">
                    {analysis.whiteAccuracy}%
                  </div>
                  <div className="text-[11px] text-[#BAB6B0]">Accuracy</div>
                </div>

                <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
                  <div className="flex items-center gap-2.5 mb-2">
                    <AvatarSVG avatarId={selectedMatch.blackAvatarId} size={34} />
                    <div className="min-w-0">
                      <div className="text-xs text-[#BAB6B0]">Black</div>
                      <div className="text-sm font-bold text-white truncate">
                        {selectedMatch.blackName}
                      </div>
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold font-mono-tabular text-[#EBECD0]">
                    {analysis.blackAccuracy}%
                  </div>
                  <div className="text-[11px] text-[#BAB6B0]">Accuracy</div>
                </div>
              </div>

              <div className="bg-[#262421] border border-white/10 rounded-xl p-4 space-y-2">
                <div className="text-xs font-semibold text-[#BAB6B0] mb-2">Move Quality Breakdown</div>
                {(
                  ['Brilliant', 'Best', 'Good', 'Inaccuracy', 'Mistake', 'Blunder'] as MoveClassification[]
                ).map((cls) => (
                  <div
                    key={cls}
                    className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-b-0"
                  >
                    <span className={`font-semibold ${CLASS_META[cls].color}`}>
                      {CLASS_META[cls].symbol} {cls}
                    </span>
                    <div className="flex items-center gap-6 font-mono-tabular text-white">
                      <span>{analysis.whiteCounts[cls]}</span>
                      <span className="text-[#9E9B96]">/</span>
                      <span>{analysis.blackCounts[cls]}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
                <div className="text-xs font-semibold text-[#BAB6B0] mb-2.5">
                  Move-by-Move Replay (Click any move)
                </div>
                <div className="max-h-56 overflow-y-auto overscroll-contain grid grid-cols-2 gap-1.5 pr-1">
                  {analysis.moves.map((m) => {
                    const active = plyIndex === m.ply;
                    const meta = CLASS_META[m.classification];
                    return (
                      <button
                        key={m.ply}
                        type="button"
                        onClick={() => setPlyIndex(m.ply)}
                        className={`px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                          active
                            ? 'bg-[#81B64C]/25 border border-[#81B64C] text-white'
                            : 'bg-[#302E2B] hover:bg-[#3A3733] text-[#D8D5D0]'
                        }`}
                      >
                        <span className="font-mono-tabular">
                          {m.moveNumber}
                          {m.color === 'w' ? '.' : '...'} {m.san}
                        </span>
                        <span className={`text-[11px] font-bold ${meta.color}`}>{meta.symbol}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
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
          <h2 className="text-lg font-bold text-white">Stats &amp; Game Review</h2>
          <p className="text-xs text-[#BAB6B0]">
            Sharpen Your Vision — track your results and inspect move-by-move accuracy.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
          <div className="text-xs text-[#BAB6B0] flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-[#EBECD0]" />
            Matches Played
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-white mt-1">
            {stats.totalMatches}
          </div>
          <div className="text-xs text-[#BAB6B0] mt-1 font-mono-tabular">
            {stats.wins}W · {stats.losses}L · {stats.draws}D
          </div>
        </div>

        <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
          <div className="text-xs text-[#BAB6B0] flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-[#81B64C]" />
            Win Percentage
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#81B64C] mt-1">
            {stats.winRate}%
          </div>
          <div className="text-xs text-[#BAB6B0] mt-1">Outsmart the Board</div>
        </div>

        <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
          <div className="text-xs text-[#BAB6B0] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Current Streak
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[#EBECD0] mt-1">
            {stats.currentStreak}
          </div>
          <div className="text-xs text-[#BAB6B0] mt-1">Best Streak: {stats.bestStreak}</div>
        </div>

        <div className="bg-[#262421] border border-white/10 rounded-xl p-4">
          <div className="text-xs text-[#BAB6B0] flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-sky-400" />
            Record Split
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-white mt-1">
            {stats.wins}/{stats.totalMatches}
          </div>
          <div className="w-full h-1.5 bg-[#302E2B] rounded-full mt-2 overflow-hidden flex">
            {stats.totalMatches > 0 && (
              <>
                <div
                  className="bg-[#81B64C] h-full"
                  style={{ width: `${(stats.wins / stats.totalMatches) * 100}%` }}
                />
                <div
                  className="bg-[#9E9B96] h-full"
                  style={{ width: `${(stats.draws / stats.totalMatches) * 100}%` }}
                />
                <div
                  className="bg-red-500/80 h-full"
                  style={{ width: `${(stats.losses / stats.totalMatches) * 100}%` }}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="bg-[#262421] border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Match History</h3>
            <p className="text-xs text-[#BAB6B0]">
              Tap any completed match to inspect accuracy, blunders, and replay moves.
            </p>
          </div>
          {matches.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="px-3 py-1.5 rounded-lg bg-[#302E2B] hover:bg-red-500/20 text-xs text-[#C8C5C0] hover:text-red-300 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="rounded-xl bg-[#302E2B] border border-white/10 p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#8F8B84] mx-auto" />
            <div className="text-sm font-semibold text-white">No Matches Recorded Yet</div>
            <p className="text-xs text-[#BAB6B0]">
              Play a game against an AI Bot or a friend to unlock post-game accuracy analysis.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto overscroll-contain pr-1">
            {matches.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMatch(m.id)}
                className="w-full text-left bg-[#302E2B] hover:bg-[#3A3733] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarSVG
                    avatarId={m.playerColor === 'w' ? m.blackAvatarId : m.whiteAvatarId}
                    size={40}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {m.whiteName} vs {m.blackName}
                    </div>
                    <div className="text-xs text-[#BAB6B0] truncate">
                      {m.mode.toUpperCase()} · {m.timeControlLabel} · {m.reason} ·{' '}
                      {new Date(m.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right flex items-center gap-3">
                  <div>
                    <div
                      className={`text-xs font-bold ${
                        m.result === 'win'
                          ? 'text-[#81B64C]'
                          : m.result === 'loss'
                          ? 'text-red-400'
                          : 'text-[#C8C5C0]'
                      }`}
                    >
                      {m.result === 'win' ? 'WON' : m.result === 'loss' ? 'LOST' : 'DRAW'}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-[#BAB6B0]">
                      {m.totalMoves} moves
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#BAB6B0]" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
