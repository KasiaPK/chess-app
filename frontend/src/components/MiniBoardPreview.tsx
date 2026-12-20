import { memo, useMemo } from 'react';
import { Chess } from 'chess.js';

interface MiniBoardPreviewProps {
  pgnMoves: string;
  startingFen: string;
  orientation: 'white' | 'black';
  colorBlindMode?: boolean;
}

const PIECE_SYMBOLS: Record<string, string> = {
  wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
  bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚',
};

export const MiniBoardPreview = memo(({
  pgnMoves,
  startingFen,
  orientation,
  colorBlindMode = false,
}: MiniBoardPreviewProps) => {
  const boardGrid = useMemo(() => {
    try {
      const chess = new Chess(startingFen);
      chess.loadPgn(pgnMoves);
      const board = chess.board();
      if (orientation === 'black') {
        return [...board].reverse().map((row) => [...row].reverse());
      }
      return board;
    } catch {
      return new Chess(startingFen).board();
    }
  }, [pgnMoves, startingFen, orientation]);

  const darkSquare = colorBlindMode ? '#2b5c8f' : '#b58863';
  const lightSquare = colorBlindMode ? '#f0f4f8' : '#f0d9b5';

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(8, 12px)',
        gridTemplateRows: 'repeat(8, 12px)',
        width: '96px',
        height: '96px',
        flexShrink: 0,
        borderRadius: '4px',
        overflow: 'hidden',
        border: '1px solid rgba(128,128,128,0.4)',
        userSelect: 'none',
      }}
    >
      {boardGrid.flatMap((row, rIdx) =>
        row.map((square, cIdx) => {
          const isLight = (rIdx + cIdx) % 2 === 0;
          const symbol = square ? PIECE_SYMBOLS[`${square.color}${square.type}`] : '';
          return (
            <div
              key={`${rIdx}-${cIdx}`}
              style={{
                width: '12px',
                height: '12px',
                backgroundColor: isLight ? lightSquare : darkSquare,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                lineHeight: 1,
                color: square?.color === 'w' ? '#ffffff' : '#111111',
                textShadow:
                  square?.color === 'w'
                    ? '0 0 1px #000, 0 0 1px #000'
                    : '0 0 1px rgba(255,255,255,0.35)',
              }}
            >
              {symbol}
            </div>
          );
        })
      )}
    </div>
  );
});