import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, PieceSymbol, Square } from 'chess.js';
import { PieceColor } from '../types/chess';
import { ChessPieceSVG } from './ChessPieceSVG';

export interface BoardArrow {
  from: string;
  to: string;
  color?: string;
}

interface WoodenBoardProps {
  fen: string;
  orientation?: PieceColor;
  canMoveColor?: PieceColor | 'both' | 'none';
  onMove?: (from: string, to: string, promotion?: PieceSymbol) => boolean;
  lastMove?: { from: string; to: string } | null;
  partnerSelectedSquare?: string | null;
  onSquareSelectChange?: (square: string | null) => void;
  showCoordinates?: boolean;
  highlightSquares?: string[];
  targetSquares?: string[];
  hintSquare?: string | null;
  arrows?: BoardArrow[];
  disabled?: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function squareToCoords(square: string, orientation: PieceColor): { x: number; y: number } {
  const fileIdx = FILES.indexOf(square[0]);
  const rankIdx = RANKS.indexOf(square[1]);
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? rankIdx : 7 - rankIdx;
  return { x: col * 12.5 + 6.25, y: row * 12.5 + 6.25 };
}

export const WoodenBoard: React.FC<WoodenBoardProps> = ({
  fen,
  orientation = 'w',
  canMoveColor = 'both',
  onMove,
  lastMove = null,
  partnerSelectedSquare = null,
  onSquareSelectChange,
  showCoordinates = true,
  highlightSquares = [],
  targetSquares = [],
  hintSquare = null,
  arrows = [],
  disabled = false,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);

  const [dragState, setDragState] = useState<{
    from: string;
    piece: { type: PieceSymbol; color: PieceColor };
    x: number;
    y: number;
    startedMoving: boolean;
    startX: number;
    startY: number;
  } | null>(null);

  // Track if a drag just completed so the trailing click event doesn't double-fire
  const suppressNextClickRef = useRef(false);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  useEffect(() => {
    setSelectedSquare(null);
    setPendingPromotion(null);
    setDragState(null);
  }, [fen]);

  const turn = chess.turn();

  const isPieceControllable = useCallback(
    (pieceColor: PieceColor): boolean => {
      if (disabled || !onMove) return false;
      if (pieceColor !== turn) return false;
      if (canMoveColor === 'none') return false;
      if (canMoveColor === 'both') return true;
      return pieceColor === canMoveColor;
    },
    [disabled, onMove, turn, canMoveColor]
  );

  const activeSquare = dragState?.startedMoving ? dragState.from : selectedSquare;
  const legalTargets = useMemo(() => {
    if (!activeSquare) return new Map<string, boolean>();
    const moves = chess.moves({ square: activeSquare as Square, verbose: true });
    const map = new Map<string, boolean>();
    for (const m of moves) {
      map.set(m.to, Boolean(m.captured || m.flags.includes('e')));
    }
    return map;
  }, [chess, activeSquare]);

  const checkedKingSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return p.square;
        }
      }
    }
    return null;
  }, [chess, turn]);

  const tryExecuteMove = useCallback(
    (from: string, to: string) => {
      if (!onMove || disabled) return false;
      const legal = chess.moves({ square: from as Square, verbose: true }).filter((m) => m.to === to);
      if (legal.length === 0) return false;

      if (legal.some((m) => m.promotion)) {
        const piece = chess.get(from as Square);
        if (piece) {
          setPendingPromotion({ from, to, color: piece.color });
          return true;
        }
      }

      const ok = onMove(from, to);
      if (ok) {
        setSelectedSquare(null);
        onSquareSelectChange?.(null);
      }
      return ok;
    },
    [chess, disabled, onMove, onSquareSelectChange]
  );

  const getSquareFromPoint = useCallback(
    (clientX: number, clientY: number): string | null => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      const relX = Math.floor(((clientX - rect.left) / rect.width) * 8);
      const relY = Math.floor(((clientY - rect.top) / rect.height) * 8);
      const col = Math.max(0, Math.min(7, relX));
      const row = Math.max(0, Math.min(7, relY));
      const file = orientation === 'w' ? FILES[col] : FILES[7 - col];
      const rank = orientation === 'w' ? RANKS[row] : RANKS[7 - row];
      return `${file}${rank}`;
    },
    [orientation]
  );

  const handleSquareTap = useCallback(
    (sq: string) => {
      if (disabled || pendingPromotion) return;

      // If a piece is already selected and tapped square is a legal target -> execute move!
      if (selectedSquare && legalTargets.has(sq)) {
        tryExecuteMove(selectedSquare, sq);
        return;
      }

      const piece = chess.get(sq as Square);
      if (piece && isPieceControllable(piece.color)) {
        const next = selectedSquare === sq ? null : sq;
        setSelectedSquare(next);
        onSquareSelectChange?.(next);
      } else {
        setSelectedSquare(null);
        onSquareSelectChange?.(null);
      }
    },
    [disabled, pendingPromotion, selectedSquare, legalTargets, tryExecuteMove, chess, isPieceControllable, onSquareSelectChange]
  );

  const handlePointerDown = (e: React.PointerEvent, sq: string) => {
    if (disabled || pendingPromotion) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const piece = chess.get(sq as Square);
    if (!piece || !isPieceControllable(piece.color)) return;

    setDragState({
      from: sq,
      piece: { type: piece.type, color: piece.color },
      x: e.clientX,
      y: e.clientY,
      startedMoving: false,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY);
      setDragState((prev) =>
        prev
          ? {
              ...prev,
              x: e.clientX,
              y: e.clientY,
              startedMoving: prev.startedMoving || dist > 8,
            }
          : null
      );
    };

    const handleUp = (e: PointerEvent) => {
      if (dragState.startedMoving) {
        suppressNextClickRef.current = true;
        const dropSq = getSquareFromPoint(e.clientX, e.clientY);
        if (dropSq && dropSq !== dragState.from) {
          tryExecuteMove(dragState.from, dropSq);
        } else {
          // Dropped back on origin square -> keep selected
          setSelectedSquare(dragState.from);
          onSquareSelectChange?.(dragState.from);
        }
        setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragState, getSquareFromPoint, tryExecuteMove, onSquareSelectChange]);

  const rows = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const cols = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const board = chess.board();

  return (
    <div className="relative w-full aspect-square select-none rounded-md overflow-hidden border border-[#262421]">
      <div
        ref={boardRef}
        className="relative w-full h-full grid grid-cols-8 grid-rows-8 touch-manipulation"
      >
        {rows.map((r, visualRow) =>
          cols.map((c, visualCol) => {
            const sq = `${FILES[c]}${RANKS[r]}`;
            const isLight = (r + c) % 2 === 0;
            const piece = board[r][c];

            const isSelected = selectedSquare === sq;
            const isPartnerSelected = partnerSelectedSquare === sq && !isSelected;
            const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isCheck = checkedKingSquare === sq;
            const isLegal = legalTargets.has(sq);
            const isCaptureTarget = legalTargets.get(sq) === true;
            const isHint = hintSquare === sq;
            const isRuleHighlight = highlightSquares.includes(sq);
            const isRuleTarget = targetSquares.includes(sq);

            const isDraggingSource = dragState?.startedMoving && dragState.from === sq;

            const showRankLabel = showCoordinates && visualCol === 0;
            const showFileLabel = showCoordinates && visualRow === 7;

            const squareBg = isLight ? '#EBECD0' : '#779556';
            const labelColor = isLight ? '#779556' : '#EBECD0';

            return (
              <div
                key={sq}
                role="button"
                tabIndex={-1}
                aria-label={`Square ${sq}`}
                onClick={() => {
                  if (suppressNextClickRef.current) return;
                  handleSquareTap(sq);
                }}
                onPointerDown={(e) => handlePointerDown(e, sq)}
                style={{ backgroundColor: squareBg }}
                className="relative z-10 pointer-events-auto flex items-center justify-center cursor-pointer"
                data-square={sq}
              >
                {/* Selected or Last Move Yellow Highlight (rgba(245, 246, 130, 0.8)) */}
                {(isSelected || isLastMove) && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundColor: isSelected
                        ? 'rgba(245, 246, 130, 0.8)'
                        : 'rgba(245, 246, 130, 0.65)',
                    }}
                  />
                )}

                {/* Hint / Rule / Partner Highlights */}
                {isRuleHighlight && (
                  <div className="absolute inset-0 pointer-events-none bg-amber-300/45 ring-2 ring-inset ring-amber-500" />
                )}
                {isHint && (
                  <div className="absolute inset-0 pointer-events-none bg-[#81B64C]/55 ring-[3px] ring-inset ring-[#457524]" />
                )}
                {isPartnerSelected && (
                  <div className="absolute inset-0 pointer-events-none ring-[3px] ring-inset ring-sky-400 bg-sky-400/20" />
                )}

                {/* King in check highlight */}
                {isCheck && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(235,44,44,0.92) 0%, rgba(196,24,24,0.65) 55%, rgba(140,12,12,0) 82%)',
                    }}
                  />
                )}

                {/* Rank Numbers (1-8) on left edge */}
                {showRankLabel && (
                  <span
                    style={{ color: labelColor }}
                    className="absolute top-0.5 left-1 text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none select-none z-20"
                  >
                    {RANKS[r]}
                  </span>
                )}

                {/* File Letters (a-h) on bottom-right */}
                {showFileLabel && (
                  <span
                    style={{ color: labelColor }}
                    className="absolute bottom-0.5 right-1 text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none select-none z-20"
                  >
                    {FILES[c]}
                  </span>
                )}

                {/* Chess Piece SVG */}
                {piece && !isDraggingSource && (
                  <div className="relative z-20 w-[86%] h-[86%] flex items-center justify-center pointer-events-none">
                    <ChessPieceSVG type={piece.type} color={piece.color} />
                  </div>
                )}

                {/* Legal Move Gray Dot or Capture Ring */}
                {(isLegal || isRuleTarget) && (
                  <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
                    {isCaptureTarget || (isRuleTarget && piece) ? (
                      <div className="w-[86%] h-[86%] rounded-full border-[5px] sm:border-[6px] border-black/20" />
                    ) : (
                      <div className="w-[32%] h-[32%] rounded-full bg-black/20" />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Teaching / Hint Arrows */}
        {arrows.length > 0 && (
          <svg
            viewBox="0 0 100 100"
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
          >
            <defs>
              {arrows.map((_, idx) => (
                <marker
                  key={`m_${idx}`}
                  id={`arrow_head_${idx}`}
                  markerWidth="4"
                  markerHeight="4"
                  refX="2.3"
                  refY="2"
                  orient="auto"
                >
                  <polygon points="0 0, 4 2, 0 4" fill={arrows[idx].color || '#81B64C'} />
                </marker>
              ))}
            </defs>
            {arrows.map((a, idx) => {
              const p1 = squareToCoords(a.from, orientation);
              const p2 = squareToCoords(a.to, orientation);
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const len = Math.hypot(dx, dy) || 1;
              const endX = p2.x - (dx / len) * 2.2;
              const endY = p2.y - (dy / len) * 2.2;
              return (
                <line
                  key={`l_${idx}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={endX}
                  y2={endY}
                  stroke={a.color || '#81B64C'}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  opacity="0.88"
                  markerEnd={`url(#arrow_head_${idx})`}
                />
              );
            })}
          </svg>
        )}

        {/* Pawn Promotion Picker */}
        {pendingPromotion && (
          <div className="absolute inset-0 z-40 bg-black/65 flex items-center justify-center p-4">
            <div className="bg-[#262421] border border-white/15 rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-[#C8C5C0] mb-3">Promote Pawn To</p>
              <div className="flex items-center gap-2">
                {(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((promo) => (
                  <button
                    key={promo}
                    type="button"
                    onClick={() => {
                      const { from, to } = pendingPromotion;
                      setPendingPromotion(null);
                      const ok = onMove?.(from, to, promo);
                      if (ok) {
                        setSelectedSquare(null);
                        onSquareSelectChange?.(null);
                      }
                    }}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#302E2B] hover:bg-[#81B64C]/30 border border-white/15 flex items-center justify-center p-2 transition-colors"
                    aria-label={`Promote to ${promo}`}
                  >
                    <ChessPieceSVG type={promo} color={pendingPromotion.color} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floating Dragged Piece */}
      {dragState?.startedMoving && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: dragState.x,
            top: dragState.y,
            width: boardRef.current ? (boardRef.current.getBoundingClientRect().width / 8) * 1.15 : 56,
            height: boardRef.current ? (boardRef.current.getBoundingClientRect().width / 8) * 1.15 : 56,
            transform: 'translate(-50%, -62%)',
          }}
        >
          <ChessPieceSVG type={dragState.piece.type} color={dragState.piece.color} />
        </div>
      )}
    </div>
  );
};
