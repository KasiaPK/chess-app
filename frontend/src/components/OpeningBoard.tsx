import { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle2, AlertCircle, Lightbulb, HeartOff } from 'lucide-react';
import type { OpeningVariant } from '../types/chess';

interface OpeningBoardProps {
  variant: OpeningVariant;
  orientation: 'white' | 'black';
  mode: 'study' | 'train';
  onTrainingCompleted?: (variantId: number) => void;
  onMistake?: () => void;
  lives?: number;
  dailyCount?: number;
  colorBlindMode?: boolean;
  darkMode?: boolean;
}

export const OpeningBoard = ({
  variant,
  orientation,
  mode,
  onTrainingCompleted,
  onMistake,
  lives = 5,
  dailyCount = 0,
  colorBlindMode = false,
  darkMode = true,
}: OpeningBoardProps) => {
  const [movesHistory, setMovesHistory] = useState<string[]>([]);
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(0);
  const [fen, setFen] = useState<string>(variant.startingFen);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const isDailyLimitReached = dailyCount >= 3;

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

    if (lives <= 0) {
      setFeedback({
        type: 'error',
        text: 'Brak żyć (0/5)! Poczekaj 30 minut na regenerację kolejnego serca.',
      });
    } else if (isDailyLimitReached) {
      setFeedback({
        type: 'info',
        text: 'Osiągnięto dzienny limit punktów (3/3). Możesz ćwiczyć dla powtórki, ale bez dodatkowych punktów.',
      });
    } else {
      setFeedback({
        type: 'info',
        text: `Twój ruch (${orientation === 'white' ? 'Białe' : 'Czarne'})! Wykonaj poprawne posunięcie z wariantu.`,
      });
    }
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
    if (mode !== 'train' || isCompleted || !targetSquare || lives <= 0) return false;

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
            text: isDailyLimitReached
              ? 'Brawo! Wariant ukończony (limit dzienny 3/3 - brak dodatkowych punktów).'
              : 'Brawo! Wariant ukończony bezbłędnie! Punkty zostały dopisane do Twojego konta.',
          });
          onTrainingCompleted?.(variant.id);
        } else {
          setFeedback({
            type: 'success',
            text: `Dobry ruch (${move.san})! Wykonaj kolejny ruch.`,
          });
        }
        return true;
      } else {
        onMistake?.();
        setFeedback({
          type: 'error',
          text: `Niepoprawny ruch (${move.san})! Tracisz 1 życie. Spróbuj ponownie.`,
        });
        return false;
      }
    } catch {
      return false;
    }
  };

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
      <h3 style={{ margin: 0, textAlign: 'center' }}>{variant.variantName} ({variant.difficulty})</h3>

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
          {lives <= 0 ? <HeartOff size={18} /> : feedback.type === 'success' ? <CheckCircle2 size={18} /> : feedback.type === 'error' ? <AlertCircle size={18} /> : null}
          <span>{feedback.text}</span>
        </div>
      )}

      <div style={{ width: '100%', maxWidth: '420px', opacity: mode === 'train' && lives <= 0 ? 0.5 : 1 }}>
        <Chessboard
          options={{
            position: fen,
            allowDragging: mode === 'train' && !isCompleted && lives > 0,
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
          <p style={{ fontFamily: 'monospace', background: darkMode ? '#f4f4f4' : '#e5e7eb', padding: '8px 12px', borderRadius: '6px', color: '#111', wordBreak: 'break-word', textAlign: 'center', margin: 0 }}>
            {variant.pgnMoves}
          </p>

          <div style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px 14px',
            borderRadius: '8px',
            background: darkMode ? '#1e293b' : '#eff6ff',
            border: `1px solid ${darkMode ? '#334155' : '#bfdbfe'}`,
            fontSize: '14px',
            lineHeight: 1.5,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', marginBottom: '6px', color: darkMode ? '#60a5fa' : '#1d4ed8' }}>
              <Lightbulb size={16} /> Analiza strategiczna (dlaczego tak gramy?)
            </div>
            <p style={{ margin: 0, color: darkMode ? '#e2e8f0' : '#1e293b' }}>
              {variant.analysis || 'Brak zapisanej analizy w bazie dla tego wariantu.'}
            </p>
          </div>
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