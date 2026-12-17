import { useEffect, useState } from 'react';
import { Flame, Trophy, Award, LogOut, Sun, Moon, Eye } from 'lucide-react';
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

  // Ustawienia UI: tryb ciemny/jasny oraz tryb dla daltonistów
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [colorBlindMode, setColorBlindMode] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'openings' | 'leaderboard'>('openings');
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<OpeningVariant | null>(null);
  const [searchName, setSearchName] = useState('');
  const [searchVariant, setSearchVariant] = useState('');
  const [firstMoveFilter, setFirstMoveFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);

  // Globalne tło strony dopasowane do motywu
  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#18181b' : '#f8fafc';
    document.body.style.color = darkMode ? '#f4f4f5' : '#0f172a';
    document.body.style.margin = '0';
  }, [darkMode]);

  useEffect(() => {
    if (currentUser) {
      refreshUserAndLeaderboard(currentUser.id);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (currentUser) {
      loadOpenings();
    }
  }, [searchName, searchVariant, firstMoveFilter, difficultyFilter, currentUser?.id]);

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

      // Filtrowanie po poziomie trudności wariantu
      const filteredData = difficultyFilter
        ? data
            .map((o) => ({
              ...o,
              variants: o.variants.filter((v) => v.difficulty === difficultyFilter),
            }))
            .filter((o) => o.variants.length > 0)
        : data;

      setOpenings(filteredData);
      if (filteredData.length > 0 && filteredData[0].variants.length > 0) {
        const stillExists = filteredData.some((o) =>
          o.variants.some((v) => v.id === selectedVariant?.id)
        );
        if (!selectedVariant || !stillExists) {
          setSelectedVariant(filteredData[0].variants[0]);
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

  // Zmienne stylów dla trybu ciemnego / jasnego
  const cardBg = darkMode ? '#27272a' : '#ffffff';
  const borderColor = darkMode ? '#3f3f46' : '#cbd5e1';
  const mutedText = darkMode ? '#a1a1aa' : '#475569';
  const inputBg = darkMode ? '#18181b' : '#ffffff';
  const inputColor = darkMode ? '#f4f4f5' : '#0f172a';

  return (
    <div style={{ maxWidth: '1180px', margin: '0 auto', padding: '16px 20px', fontFamily: 'sans-serif' }}>
      {/* Górny pasek nawigacji, dostępności i grywalizacji */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: '24px' }}>♟️ Akademia Debiutów</h1>
          <nav style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => setActiveTab('openings')}
              style={{
                padding: '8px 14px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'openings' ? '#2563eb' : (darkMode ? '#374151' : '#e2e8f0'),
                color: activeTab === 'openings' ? '#fff' : inputColor
              }}
            >
              Baza Debiutów
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'leaderboard' ? '#2563eb' : (darkMode ? '#374151' : '#e2e8f0'),
                color: activeTab === 'leaderboard' ? '#fff' : inputColor
              }}
            >
              <Trophy size={16} /> Ranking
            </button>
          </nav>
        </div>

        {/* Przyciski dostępności (Tryb Jasny/Ciemny + Daltoniści) + Statystyki */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            title="Przełącz motyw jasny/ciemny"
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 10px', borderRadius: '6px',
              border: `1px solid ${borderColor}`, background: cardBg, color: inputColor, cursor: 'pointer', fontSize: '13px'
            }}
          >
            {darkMode ? <><Sun size={16} color="#fbbf24" /> Jasny</> : <><Moon size={16} /> Ciemny</>}
          </button>

          <button
            onClick={() => setColorBlindMode(!colorBlindMode)}
            title="Wysoki kontrast i przyjazne kolory dla daltonistów"
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 10px', borderRadius: '6px',
              border: colorBlindMode ? '2px solid #0284c7' : `1px solid ${borderColor}`,
              background: colorBlindMode ? '#0369a1' : cardBg,
              color: colorBlindMode ? '#fff' : inputColor, cursor: 'pointer', fontSize: '13px', fontWeight: colorBlindMode ? 'bold' : 'normal'
            }}
          >
            <Eye size={16} /> {colorBlindMode ? 'Daltoniści: WŁ.' : 'Daltoniści'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: cardBg, padding: '6px 12px', borderRadius: '8px', border: `1px solid ${borderColor}`, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 'bold' }}>👤 {currentUser.username}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: darkMode ? '#fbbf24' : '#d97706', fontWeight: 'bold' }}>
              <Award size={18} /> {currentUser.score} pkt
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ea580c', fontWeight: 'bold' }} title="Codzienna aktywność (Daily Streak)">
              <Flame size={18} fill="#ea580c" /> {currentUser.dailyStreak} dni
            </span>
            <button
              onClick={handleLogout}
              title="Wyloguj się"
              style={{ background: darkMode ? '#374151' : '#e2e8f0', color: inputColor, border: 'none', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'openings' ? (
        <>
          {/* Pasek filtrów */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Szukaj debiutu..."
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '15px', flex: '1 1 180px', borderRadius: '6px', border: `1px solid ${borderColor}`, background: inputBg, color: inputColor }}
            />
            <input
              type="text"
              placeholder="Szukaj wariantu..."
              value={searchVariant}
              onChange={(e) => setSearchVariant(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '15px', flex: '1 1 180px', borderRadius: '6px', border: `1px solid ${borderColor}`, background: inputBg, color: inputColor }}
            />
            <select
              value={firstMoveFilter}
              onChange={(e) => setFirstMoveFilter(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '15px', borderRadius: '6px', border: `1px solid ${borderColor}`, background: inputBg, color: inputColor }}
            >
              <option value="">Wszystkie ruchy</option>
              <option value="e4">1. e4</option>
              <option value="d4">1. d4</option>
              <option value="c4">1. c4</option>
            </select>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '15px', borderRadius: '6px', border: `1px solid ${borderColor}`, background: inputBg, color: inputColor }}
            >
              <option value="">Wszystkie poziomy</option>
              <option value="BEGINNER">BEGINNER (Łatwy)</option>
              <option value="INTERMEDIATE">INTERMEDIATE (Średni)</option>
              <option value="ADVANCED">ADVANCED (Trudny)</option>
            </select>
          </div>

          {/* Responsywny układ */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {openings.length === 0 && (
                <p style={{ color: mutedText }}>Brak wariantów spełniających kryteria filtrowania.</p>
              )}

              {openings.map((opening) => (
                <div key={opening.id} style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '16px' }}>
                  {/* Nazwa debiutu + mała plakietka ECO bezpośrednio obok nazwy */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '20px' }}>{opening.name}</h2>
                    <span
                      style={{
                        background: darkMode ? '#3f3f46' : '#e2e8f0',
                        color: darkMode ? '#f4f4f5' : '#1e293b',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        fontSize: '11px',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {opening.ecoCode}
                    </span>
                  </div>
                  <p style={{ color: mutedText, fontSize: '14px', lineHeight: 1.5, marginTop: '8px' }}>{opening.description}</p>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                    {opening.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        style={{
                          padding: '6px 12px',
                          cursor: 'pointer',
                          background: selectedVariant?.id === variant.id ? '#2563eb' : (darkMode ? '#3f3f46' : '#f1f5f9'),
                          color: selectedVariant?.id === variant.id ? '#fff' : inputColor,
                          fontWeight: 500,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '6px',
                          fontSize: '13px'
                        }}
                      >
                        {variant.variantName}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '20px' }}>
              {selectedVariant ? (
                <OpeningBoard
                  variant={selectedVariant}
                  orientation={
                    openings.find((o) => o.variants.some((v) => v.id === selectedVariant.id))
                      ?.playerColor || 'white'
                  }
                  onTrainingCompleted={handleTrainingCompleted}
                  colorBlindMode={colorBlindMode}
                  darkMode={darkMode}
                />
              ) : (
                <p style={{ color: mutedText }}>Wybierz wariant z listy, aby rozpocząć.</p>
              )}
            </div>
          </div>
        </>
      ) : (
        <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '24px', maxWidth: '700px', margin: '0 auto', overflowX: 'auto' }}>
          <h2 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Trophy color="#fbbf24" /> Ranking Graczy
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${borderColor}`, color: mutedText }}>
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
                    borderBottom: `1px solid ${borderColor}`,
                    background: user.id === currentUser.id ? 'rgba(37, 99, 235, 0.15)' : 'transparent',
                  }}
                >
                  <td style={{ padding: '12px', fontWeight: 'bold' }}>#{index + 1}</td>
                  <td style={{ padding: '12px' }}>{user.username} {user.id === currentUser.id && '(Ty)'}</td>
                  <td style={{ padding: '12px', color: '#ea580c' }}>🔥 {user.dailyStreak} dni</td>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: darkMode ? '#fbbf24' : '#d97706' }}>{user.score} pkt</td>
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