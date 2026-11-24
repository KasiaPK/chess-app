import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, RotateCcw, BookOpen, Target, CheckCircle2, AlertCircle } from 'lucide-react';
import type { OpeningVariant } from '../types/chess';

interface OpeningBoardProps {
  variant: OpeningVariant;
  orientation: 'white' | 'black';
  onTrainingCompleted: (variantId: number) => void;
}

export const OpeningBoard = ({ variant, orientation, onTrainingCompleted }: OpeningBoardProps) => {
  const [mode, setMode] = useState<'study' | 'train'>('study');
  const [movesHistory, setMovesHistory] = useState<string[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(0);
  const [fen, setFen] = useState<string>(variant.startingFen);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  useEffect(() => {
    const tempChess = new Chess(variant.startingFen);
    tempChess.loadPgn(variant.pgnMoves);
    const history = tempChess.history();

    setMovesHistory(history);
    setIsCompleted(false);

    if (mode === 'study') {
      setCurrentMoveIndex(0);
      setFen(variant.startingFen);
      setFeedback(null);
    } else {
      startTraining(history);
    }
  }, [variant, mode]);

  const startTraining = (history: string[]) => {
    const chess = new Chess(variant.startingFen);
    let startIndex = 0;

    if (orientation === 'black' && history.length > 0) {
      chess.move(history[0]);
      startIndex = 1;
    }

    setCurrentMoveIndex(startIndex);
    setFen(chess.fen());
    setIsCompleted(false);
    setFeedback({
      type: 'info',
      text: `Twój ruch (${orientation === 'white' ? 'Białe' : 'Czarne'})! Wykonaj poprawne posunięcie z wariantu.`,
    });
  };

  const goToMove = (index: number) => {
    const chess = new Chess(variant.startingFen);
    for (let i = 0; i < index; i++) {
      chess.move(movesHistory[i]);
    }
    setCurrentMoveIndex(index);
    setFen(chess.fen());
  };

  const handlePieceDrop = ({ sourceSquare, targetSquare }: { sourceSquare: string; targetSquare: string | null }) => {
    if (mode !== 'train' || isCompleted || !targetSquare) return false;

    const chess = new Chess(fen);
    try {
      const move = chess.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });

      if (!move) return false;

      const expectedSan = movesHistory[currentMoveIndex];

      if (move.san === expectedSan) {
        let nextIndex = currentMoveIndex + 1;

        if (nextIndex < movesHistory.length) {
          chess.move(movesHistory[nextIndex]);
          nextIndex += 1;
        }

        setFen(chess.fen());
        setCurrentMoveIndex(nextIndex);

        if (nextIndex >= movesHistory.length) {
          setIsCompleted(true);
          setFeedback({
            type: 'success',
            text: 'Brawo! Wariant ukończony bezbłędnie! Punkty zostały dopisane do Twojego konta.',
          });
          onTrainingCompleted(variant.id);
        } else {
          setFeedback({
            type: 'success',
            text: `Dobry ruch (${move.san})! Wykonaj kolejny ruch.`,
          });
        }
        return true;
      } else {
        setFeedback({
          type: 'error',
          text: `Niepoprawny ruch (${move.san}). Spróbuj ponownie znaleźć kontynuację z tego wariantu!`,
        });
        return false;
      }
    } catch {
      return false;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <h3 style={{ margin: 0 }}>{variant.variantName} ({variant.difficulty})</h3>

        {/* Przełącznik trybu Nauka / Trening */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setMode('study')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', cursor: 'pointer',
              background: mode === 'study' ? '#2563eb' : '#374151', color: '#fff', border: 'none', borderRadius: '6px'
            }}
          >
            <BookOpen size={16} /> Nauka
          </button>
          <button
            onClick={() => setMode('train')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', cursor: 'pointer',
              background: mode === 'train' ? '#16a34a' : '#374151', color: '#fff', border: 'none', borderRadius: '6px'
            }}
          >
            <Target size={16} /> Trening
          </button>
        </div>
      </div>

      {/* Komunikat zwrotny w trybie treningu */}
      {mode === 'train' && feedback && (
        <div
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px',
            background: feedback.type === 'success' ? '#14532d' : feedback.type === 'error' ? '#7f1d1d' : '#1e3a8a',
            color: '#fff',
          }}
        >
          {feedback.type === 'success' && <CheckCircle2 size={18} />}
          {feedback.type === 'error' && <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div style={{ width: '420px', maxWidth: '100%' }}>
        <Chessboard
          options={{
            position: fen,
            allowDragging: mode === 'train' && !isCompleted,
            boardOrientation: orientation,
            onPieceDrop: handlePieceDrop,
          }}
        />
      </div>

      {/* Kontrolki w zależności od wybranego trybu */}
      {mode === 'study' ? (
        <>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button onClick={() => goToMove(0)} disabled={currentMoveIndex === 0} title="Resetuj">
              <RotateCcw size={18} />
            </button>
            <button onClick={() => goToMove(currentMoveIndex - 1)} disabled={currentMoveIndex === 0}>
              <ChevronLeft size={18} /> Poprzedni
            </button>
            <span>Ruch: <strong>{currentMoveIndex} / {movesHistory.length}</strong></span>
            <button onClick={() => goToMove(currentMoveIndex + 1)} disabled={currentMoveIndex === movesHistory.length}>
              Następny <ChevronRight size={18} />
            </button>
          </div>
          <p style={{ fontFamily: 'monospace', background: '#f4f4f4', padding: '8px 12px', borderRadius: '6px', color: '#111' }}>
            {variant.pgnMoves}
          </p>
        </>
      ) : (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span>Postęp zadania: <strong>{currentMoveIndex} / {movesHistory.length}</strong></span>
          <button
            onClick={() => startTraining(movesHistory)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', cursor: 'pointer' }}
          >
            <RotateCcw size={16} /> Powtórz zadanie
          </button>
        </div>
      )}
    </div>
  );
};