import { useEffect, useState } from 'react';
import { Flame, Trophy, Award, LogOut } from 'lucide-react';
import { openingService } from './services/openingService';
import { gamificationService } from './services/gamificationService';
import type { Opening, OpeningVariant, UserProfile } from './types/chess';
import { OpeningBoard } from './components/OpeningBoard';
import { AuthForm } from './components/AuthForm';

function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('chess_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'openings' | 'leaderboard'>('openings');
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<OpeningVariant | null>(null);
  const [searchName, setSearchName] = useState('');
  const [searchVariant, setSearchVariant] = useState('');
  const [firstMoveFilter, setFirstMoveFilter] = useState('');
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);

  useEffect(() => {
    if (currentUser) {
      refreshUserAndLeaderboard(currentUser.id);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      loadOpenings();
    }
  }, [searchName, searchVariant, firstMoveFilter, currentUser?.id]);

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('chess_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('chess_user');
  };

  const refreshUserAndLeaderboard = async (userId: number) => {
    try {
      const [user, board] = await Promise.all([
        gamificationService.getUserProfile(userId),
        gamificationService.getLeaderboard(),
      ]);
      setCurrentUser(user);
      localStorage.setItem('chess_user', JSON.stringify(user));
      setLeaderboard(board);
    } catch (error) {
      console.error('Błąd odświeżania danych użytkownika:', error);
    }
  };

  const loadOpenings = async () => {
    try {
      const data = await openingService.getAllOpenings(searchName, firstMoveFilter, searchVariant);
      setOpenings(data);
      if (data.length > 0 && data[0].variants.length > 0) {
        const stillExists = data.some((o) =>
          o.variants.some((v) => v.id === selectedVariant?.id)
        );
        if (!selectedVariant || !stillExists) {
          setSelectedVariant(data[0].variants[0]);
        }
      } else {
        setSelectedVariant(null);
      }
    } catch (error) {
      console.error('Błąd pobierania debiutów:', error);
    }
  };

  const handleTrainingCompleted = async (variantId: number) => {
    if (!currentUser) return;
    try {
      const updatedUser = await gamificationService.completeTraining(currentUser.id, variantId);
      setCurrentUser(updatedUser);
      localStorage.setItem('chess_user', JSON.stringify(updatedUser));
      const updatedBoard = await gamificationService.getLeaderboard();
      setLeaderboard(updatedBoard);
    } catch (error) {
      console.error('Błąd zapisu postępu:', error);
    }
  };

  if (!currentUser) {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '24px', fontFamily: 'sans-serif' }}>
      {/* Górny pasek nawigacji i grywalizacji */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #444', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <h1 style={{ margin: 0, fontSize: '26px' }}>♟️ Akademia Debiutów</h1>
          <nav style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setActiveTab('openings')}
              style={{
                padding: '8px 16px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'openings' ? '#2563eb' : '#374151', color: '#fff'
              }}
            >
              Baza Debiutów
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'leaderboard' ? '#2563eb' : '#374151', color: '#fff'
              }}
            >
              <Trophy size={16} /> Ranking
            </button>
          </nav>
        </div>

        {/* Widżet statystyk użytkownika + przycisk wylogowania */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#1f2937', padding: '8px 16px', borderRadius: '8px', border: '1px solid #374151' }}>
          <span style={{ fontWeight: 'bold', color: '#e5e7eb' }}>👤 {currentUser.username}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#fbbf24', fontWeight: 'bold' }}>
            <Award size={18} /> {currentUser.score} pkt
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f97316', fontWeight: 'bold' }} title="Codzienna aktywność (Daily Streak)">
            <Flame size={18} fill="#f97316" /> {currentUser.dailyStreak} dni
          </span>
          <button
            onClick={handleLogout}
            title="Wyloguj się"
            style={{ background: '#374151', color: '#e5e7eb', border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <LogOut size={16} /> Wyloguj
          </button>
        </div>
      </header>

      {activeTab === 'openings' ? (
        <>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Szukaj po nazwie debiutu..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '16px', minWidth: '220px', borderRadius: '6px', border: '1px solid #555' }}
            />
            <input
              type="text"
              placeholder="Szukaj po nazwie wariantu..."
              value={searchVariant}
              onChange={(e) => setSearchVariant(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '16px', minWidth: '220px', borderRadius: '6px', border: '1px solid #555' }}
            />
            <select
              value={firstMoveFilter}
              onChange={(e) => setFirstMoveFilter(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '16px', borderRadius: '6px', border: '1px solid #555' }}
            >
              <option value="">Wszystkie pierwsze ruchy</option>
              <option value="e4">1. e4</option>
              <option value="d4">1. d4</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {openings.map((opening) => (
                <div key={opening.id} style={{ border: '1px solid #444', borderRadius: '8px', padding: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0 }}>{opening.name}</h2>
                    <span style={{ background: '#e5e7eb', color: '#111827', padding: '4px 8px', borderRadius: '4px', fontWeight: 'bold', fontSize: '14px' }}>
                      {opening.ecoCode}
                    </span>
                  </div>
                  <p style={{ color: '#a1a1aa', fontSize: '14px', lineHeight: 1.5 }}>{opening.description}</p>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                    {opening.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        style={{
                          padding: '6px 12px',
                          cursor: 'pointer',
                          background: selectedVariant?.id === variant.id ? '#2563eb' : '#f3f4f6',
                          color: selectedVariant?.id === variant.id ? '#fff' : '#111827',
                          fontWeight: 500,
                          border: 'none',
                          borderRadius: '6px',
                        }}
                      >
                        {variant.variantName}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ border: '1px solid #444', borderRadius: '8px', padding: '24px' }}>
              {selectedVariant ? (
                <OpeningBoard
                  variant={selectedVariant}
                  orientation={
                    openings.find((o) => o.variants.some((v) => v.id === selectedVariant.id))
                      ?.playerColor || 'white'
                  }
                  onTrainingCompleted={handleTrainingCompleted}
                />
              ) : (
                <p style={{ color: '#a1a1aa' }}>Wybierz wariant z listy po lewej stronie.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <div style={{ border: '1px solid #444', borderRadius: '8px', padding: '24px', maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Trophy color="#fbbf24" /> Ranking Graczy
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #444', color: '#a1a1aa' }}>
                <th style={{ padding: '12px' }}>Miejsce</th>
                <th style={{ padding: '12px' }}>Gracz</th>
                <th style={{ padding: '12px' }}>Daily Streak</th>
                <th style={{ padding: '12px' }}>Punkty</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((user, index) => (
                <tr
                  key={user.id}
                  style={{
                    borderBottom: '1px solid #333',
                    background: user.id === currentUser.id ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                  }}
                >
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>#{index + 1}</td>
                  <td style={{ padding: '12px' }}>{user.username} {user.id === currentUser.id && '(Ty)'}</td>
                  <td style={{ padding: '12px', color: '#f97316' }}>🔥 {user.dailyStreak} dni</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#fbbf24' }}>{user.score} pkt</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;