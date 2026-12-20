import { useEffect, useState } from 'react';
import { Flame, Trophy, Award, LogOut, Sun, Moon, Eye, BookOpen, Target, Heart, Users, BellRing } from 'lucide-react';
import { openingService } from './services/openingService';
import { gamificationService } from './services/gamificationService';
import { socialService, type PokeNotification } from './services/socialService';
import type { Opening, OpeningVariant, UserProfile } from './types/chess';
import { OpeningBoard } from './components/OpeningBoard';
import { MiniBoardPreview } from './components/MiniBoardPreview';
import { AuthForm } from './components/AuthForm';
import { FriendsTab } from './components/FriendsTab';

function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('chess_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [colorBlindMode, setColorBlindMode] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<'theory' | 'training' | 'friends' | 'leaderboard'>('theory');
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<OpeningVariant | null>(null);
  const [searchName, setSearchName] = useState('');
  const [searchVariant, setSearchVariant] = useState('');
  const [firstMoveFilter, setFirstMoveFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
  const [todayCompletions, setTodayCompletions] = useState<Record<number, number>>({});
  const [nextLifeTimer, setNextLifeTimer] = useState<string | null>(null);
  const [pokes, setPokes] = useState<PokeNotification[]>([]);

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
    if (!currentUser || currentUser.lives >= 5 || !currentUser.lastLifeLostAt) {
      setNextLifeTimer(null);
      return;
    }

    const updateTimer = () => {
      const lostTime = new Date(currentUser.lastLifeLostAt!).getTime();
      const targetTime = lostTime + 30 * 60 * 1000; // +30 minut
      const diffMs = targetTime - Date.now();

      if (diffMs <= 0) {
        setNextLifeTimer('00:00');
        refreshUserAndLeaderboard(currentUser.id);
        return;
      }

      const totalSeconds = Math.floor(diffMs / 1000);
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      setNextLifeTimer(
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [currentUser?.lives, currentUser?.lastLifeLostAt, currentUser?.id]);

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
      const [user, board, completions, unreadPokes] = await Promise.all([
        gamificationService.getUserProfile(userId),
        gamificationService.getLeaderboard(),
        gamificationService.getTodayCompletions(userId),
        socialService.getUnreadPokes(userId),
      ]);
      setCurrentUser(user);
      localStorage.setItem('chess_user', JSON.stringify(user));
      setLeaderboard(board);
      setTodayCompletions(completions);
      setPokes(unreadPokes);
    } catch (error) {
      console.error('Błąd odświeżania danych użytkownika:', error);
    }
  };

  const loadOpenings = async () => {
    try {
      const data = await openingService.getAllOpenings(searchName, firstMoveFilter, searchVariant);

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
      const [updatedBoard, updatedCompletions] = await Promise.all([
        gamificationService.getLeaderboard(),
        gamificationService.getTodayCompletions(currentUser.id),
      ]);
      setLeaderboard(updatedBoard);
      setTodayCompletions(updatedCompletions);
    } catch (error) {
      console.error('Błąd zapisu postępu:', error);
    }
  };

  const handleMistake = async () => {
    if (!currentUser) return;
    try {
      const updatedUser = await gamificationService.loseLife(currentUser.id);
      setCurrentUser(updatedUser);
      localStorage.setItem('chess_user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Błąd aktualizacji żyć:', error);
    }
  };

  if (!currentUser) {
    return <AuthForm onSuccess={handleAuthSuccess} />;
  }

  const cardBg = darkMode ? '#27272a' : '#ffffff';
  const borderColor = darkMode ? '#3f3f46' : '#cbd5e1';
  const mutedText = darkMode ? '#a1a1aa' : '#475569';
  const inputBg = darkMode ? '#18181b' : '#ffffff';
  const inputColor = darkMode ? '#f4f4f5' : '#0f172a';

  const selectedOrientation =
    openings.find((o) => o.variants.some((v) => v.id === selectedVariant?.id))?.playerColor || 'white';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px', borderBottom: `1px solid ${borderColor}`, paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: '24px' }}>♟️ Akademia Debiutów</h1>
          <nav style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setActiveTab('theory')}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'theory' ? '#2563eb' : (darkMode ? '#374151' : '#e2e8f0'),
                color: activeTab === 'theory' ? '#fff' : inputColor
              }}
            >
              <BookOpen size={16} /> Baza Teorii
            </button>
            <button
              onClick={() => setActiveTab('training')}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'training' ? (colorBlindMode ? '#0284c7' : '#16a34a') : (darkMode ? '#374151' : '#e2e8f0'),
                color: activeTab === 'training' ? '#fff' : inputColor
              }}
            >
              <Target size={16} /> Strefa Treningu
            </button>
            <button
              onClick={() => setActiveTab('friends')}
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', borderRadius: '6px', border: 'none', fontWeight: 'bold',
                background: activeTab === 'friends' ? '#ea580c' : (darkMode ? '#374151' : '#e2e8f0'),
                color: activeTab === 'friends' ? '#fff' : inputColor
              }}
            >
              <Users size={16} /> Znajomi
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
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontWeight: 'bold' }}
              title="Życia (regeneracja: +1 co 30 min)">
              <Heart size={18} fill={currentUser.lives > 0 ? '#ef4444' : 'none'} /> {currentUser.lives}/5 {currentUser.lives < 5 && nextLifeTimer && (
                <span style={{ fontSize: '12px', color: mutedText, fontWeight: 'normal' }}>
                  ({nextLifeTimer})
                </span>
              )}
            </span>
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

      {/* Baner z powiadomieniami o zaczepkach */}
      {pokes.length > 0 && (
        <div style={{
          background: '#7c2d12', border: '1px solid #ea580c', color: '#fff',
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
            <BellRing size={18} />
            <span>{pokes[0].message} {pokes.length > 1 ? `(+${pokes.length - 1} więcej)` : ''}</span>
          </div>
          <button
            onClick={async () => {
              await socialService.markPokesAsRead(currentUser.id);
              setPokes([]);
            }}
            style={{ background: '#ea580c', color: '#fff', border: 'none', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            OK, zrozumiałem
          </button>
        </div>
      )}

      {(activeTab === 'theory' || activeTab === 'training') && (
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
      )}

      {activeTab === 'theory' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {openings.map((opening) => (
              <div key={opening.id} style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <h2 style={{ margin: 0, fontSize: '20px' }}>{opening.name}</h2>
                  <span style={{ background: darkMode ? '#3f3f46' : '#e2e8f0', color: darkMode ? '#f4f4f5' : '#1e293b', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', fontSize: '11px' }}>
                    {opening.ecoCode}
                  </span>
                </div>
                <p style={{ color: mutedText, fontSize: '14px', lineHeight: 1.5, marginTop: '6px' }}>{opening.description}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                  {opening.variants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                      <div
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          border: isSelected ? '2px solid #2563eb' : `1px solid ${borderColor}`,
                          background: isSelected ? (darkMode ? '#1e3a8a33' : '#eff6ff') : (darkMode ? '#18181b' : '#f8fafc'),
                        }}
                      >
                        <MiniBoardPreview
                          pgnMoves={variant.pgnMoves}
                          startingFen={variant.startingFen}
                          orientation={opening.playerColor}
                          colorBlindMode={colorBlindMode}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 'bold', fontSize: '15px' }}>{variant.variantName}</div>
                          <div style={{ fontSize: '12px', color: mutedText, marginTop: '4px' }}>
                            Poziom: {variant.difficulty} • Kliknij, aby zobaczyć analizę
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '20px' }}>
            {selectedVariant ? (
              <OpeningBoard
                variant={selectedVariant}
                orientation={selectedOrientation}
                mode="study"
                colorBlindMode={colorBlindMode}
                darkMode={darkMode}
              />
            ) : (
              <p style={{ color: mutedText }}>Wybierz wariant z listy po lewej stronie, aby zobaczyć analizę.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'training' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>🎯 Wybierz zadanie (max 3 punktowane/dzień):</h2>
            {openings.map((opening) =>
              opening.variants.map((variant) => {
                const isSelected = selectedVariant?.id === variant.id;
                const points = variant.difficulty === 'ADVANCED' ? 30 : variant.difficulty === 'INTERMEDIATE' ? 20 : 10;
                const doneToday = todayCompletions[variant.id] || 0;
                const limitReached = doneToday >= 3;
                return (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      border: isSelected ? `2px solid ${colorBlindMode ? '#0284c7' : '#16a34a'}` : `1px solid ${borderColor}`,
                      background: isSelected ? (darkMode ? '#14532d44' : '#f0fdf4') : cardBg,
                      color: inputColor,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '15px' }}>{variant.variantName}</div>
                      <div style={{ fontSize: '12px', color: mutedText, marginTop: '2px' }}>
                        {opening.name} ({opening.ecoCode}) • {variant.difficulty}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 'bold', color: limitReached ? mutedText : (darkMode ? '#fbbf24' : '#d97706'), fontSize: '14px' }}>
                        {limitReached ? '0 pkt (limit)' : `+${points} pkt`}
                      </div>
                      <div style={{ fontSize: '11px', color: limitReached ? '#ef4444' : mutedText }}>
                        Dziś: {doneToday}/3
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '20px' }}>
            {selectedVariant ? (
              <OpeningBoard
                variant={selectedVariant}
                orientation={selectedOrientation}
                mode="train"
                lives={currentUser.lives}
                dailyCount={todayCompletions[selectedVariant.id] || 0}
                onTrainingCompleted={handleTrainingCompleted}
                onMistake={handleMistake}
                colorBlindMode={colorBlindMode}
                darkMode={darkMode}
              />
            ) : (
              <p style={{ color: mutedText }}>Wybierz zadanie z listy po lewej stronie, aby rozpocząć trening.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'friends' && (
        <FriendsTab
          currentUser={currentUser}
          darkMode={darkMode}
          cardBg={cardBg}
          borderColor={borderColor}
          mutedText={mutedText}
          inputBg={inputBg}
          inputColor={inputColor}
        />
      )}

      {activeTab === 'leaderboard' && (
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