import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, RotateCcw, BookOpen, Target, CheckCircle2, AlertCircle } from 'lucide-react';
import type { OpeningVariant } from '../types/chess';

interface OpeningBoardProps {
  variant: OpeningVariant;
  orientation: 'white' | 'black';
  onTrainingCompleted: (variantId: number) => void;
  colorBlindMode?: boolean;
  darkMode?: boolean;
}

export const OpeningBoard = ({
  variant,
  orientation,
  onTrainingCompleted,
  colorBlindMode = false,
  darkMode = true,
}: OpeningBoardProps) => {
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

  // Paleta kolorów dla daltonistów (niebiesko-kremowa o wysokim kontraście zamiast czerwono-zielonej/brązowej)
  const darkSquareStyle = colorBlindMode ? { backgroundColor: '#2b5c8f' } : { backgroundColor: '#b58863' };
  const lightSquareStyle = colorBlindMode ? { backgroundColor: '#f0f4f8' } : { backgroundColor: '#f0d9b5' };

  const getFeedbackColors = (type: 'info' | 'success' | 'error') => {
    if (colorBlindMode) {
      if (type === 'success') return { bg: '#0369a1', border: '2px solid #bae6fd' };
      if (type === 'error') return { bg: '#b45309', border: '2px dashed #fde68a' };
      return { bg: '#1e3a8a', border: '2px solid #93c5fd' };
    }
    if (type === 'success') return { bg: '#14532d', border: 'none' };
    if (type === 'error') return { bg: '#7f1d1d', border: 'none' };
    return { bg: '#1e3a8a', border: 'none' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '8px' }}>
        <h3 style={{ margin: 0 }}>{variant.variantName} ({variant.difficulty})</h3>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setMode('study')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', cursor: 'pointer',
              background: mode === 'study' ? '#2563eb' : (darkMode ? '#374151' : '#e5e7eb'),
              color: mode === 'study' ? '#fff' : (darkMode ? '#fff' : '#111'),
              border: 'none', borderRadius: '6px', fontWeight: 500
            }}
          >
            <BookOpen size={16} /> Nauka
          </button>
          <button
            onClick={() => setMode('train')}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', cursor: 'pointer',
              background: mode === 'train' ? (colorBlindMode ? '#0284c7' : '#16a34a') : (darkMode ? '#374151' : '#e5e7eb'),
              color: mode === 'train' ? '#fff' : (darkMode ? '#fff' : '#111'),
              border: 'none', borderRadius: '6px', fontWeight: 500
            }}
          >
            <Target size={16} /> Trening
          </button>
        </div>
      </div>

      {mode === 'train' && feedback && (
        <div
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '10px 14px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px',
            background: getFeedbackColors(feedback.type).bg,
            border: getFeedbackColors(feedback.type).border,
            color: '#fff',
          }}
        >
          {feedback.type === 'success' && <CheckCircle2 size={18} />}
          {feedback.type === 'error' && <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Responsywny kontener szachownicy */}
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <Chessboard
          options={{
            position: fen,
            allowDragging: mode === 'train' && !isCompleted,
            boardOrientation: orientation,
            onPieceDrop: handlePieceDrop,
            darkSquareStyle,
            lightSquareStyle,
          }}
        />
      </div>

      {mode === 'study' ? (
        <>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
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
          <p style={{ fontFamily: 'monospace', background: darkMode ? '#f4f4f4' : '#e5e7eb', padding: '8px 12px', borderRadius: '6px', color: '#111', wordBreak: 'break-word', textAlign: 'center' }}>
            {variant.pgnMoves}
          </p>
        </>
      ) : (
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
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