import { useEffect, useState } from 'react';
import { UserPlus, BellRing, CheckCircle2, Clock, Flame } from 'lucide-react';
import { socialService } from '../services/socialService';
import type { UserProfile } from '../types/chess';

interface FriendsTabProps {
  currentUser: UserProfile;
  darkMode: boolean;
  cardBg: string;
  borderColor: string;
  mutedText: string;
  inputBg: string;
  inputColor: string;
}

export const FriendsTab = ({
  currentUser,
  darkMode,
  cardBg,
  borderColor,
  mutedText,
  inputBg,
  inputColor,
}: FriendsTabProps) => {
  const [friends, setFriends] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [pokeMessage, setPokeMessage] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const loadFriends = async () => {
    try {
      const data = await socialService.getFriends(currentUser.id);
      setFriends(data);
    } catch (e) {
      console.error('Błąd pobierania znajomych:', e);
    }
  };

  const loadSearch = async (q: string) => {
    try {
      const data = await socialService.searchUsers(currentUser.id, q);
      setSearchResults(data);
    } catch (e) {
      console.error('Błąd wyszukiwania użytkowników:', e);
    }
  };

  useEffect(() => {
    loadFriends();
    loadSearch('');
  }, [currentUser.id]);

  useEffect(() => {
    loadSearch(searchQuery);
  }, [searchQuery]);

  const handleAddFriend = async (friendId: number) => {
    await socialService.addFriend(currentUser.id, friendId);
    await loadFriends();
    await loadSearch(searchQuery);
  };

  const handlePoke = async (friend: UserProfile) => {
    try {
      await socialService.pokeFriend(currentUser.id, friend.id);
      setPokeMessage(`👋 Wysłano zaczepkę do ${friend.username}!`);
      setTimeout(() => setPokeMessage(null), 3500);
    } catch {
      setPokeMessage('Nie udało się wysłać zaczepki (znajomy może mieć już zrobiony trening).');
      setTimeout(() => setPokeMessage(null), 3500);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
      {/* Lista Twoich znajomych */}
      <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '20px' }}>
        <h2 style={{ marginTop: 0, fontSize: '20px' }}>👥 Twoi znajomi ({friends.length})</h2>

        {pokeMessage && (
          <div style={{ padding: '10px 12px', borderRadius: '6px', background: '#1e3a8a', color: '#fff', marginBottom: '12px', fontSize: '14px' }}>
            {pokeMessage}
          </div>
        )}

        {friends.length === 0 ? (
          <p style={{ color: mutedText, fontSize: '14px' }}>
            Nie masz jeszcze żadnych znajomych. Dodaj kogoś z listy po prawej stronie!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {friends.map((friend) => {
              const didToday = friend.lastActiveDate === todayStr;
              return (
                <div
                  key={friend.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '12px',
                    borderRadius: '8px',
                    border: `1px solid ${borderColor}`,
                    background: darkMode ? '#18181b' : '#f8fafc',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', fontSize: '15px' }}>{friend.username}</div>
                    <div style={{ fontSize: '12px', color: mutedText, display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <span>🏆 {friend.score} pkt</span>
                      <span style={{ color: '#ea580c', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Flame size={13} fill="#ea580c" /> {friend.dailyStreak} dni
                      </span>
                    </div>
                  </div>

                  {didToday ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#22c55e', fontWeight: 'bold' }}>
                      <CheckCircle2 size={16} /> Zrobił dziś
                    </span>
                  ) : (
                    <button
                      onClick={() => handlePoke(friend)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: 'none',
                        background: '#ea580c',
                        color: '#fff',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '13px',
                      }}
                    >
                      <BellRing size={15} /> Zaczep
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Wyszukiwanie i dodawanie nowych znajomych */}
      <div style={{ border: `1px solid ${borderColor}`, background: cardBg, borderRadius: '8px', padding: '20px' }}>
        <h2 style={{ marginTop: 0, fontSize: '20px' }}>🔍 Dodaj znajomego</h2>
        <input
          type="text"
          placeholder="Wpisz nazwę gracza..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '8px 12px',
            fontSize: '15px',
            borderRadius: '6px',
            border: `1px solid ${borderColor}`,
            background: inputBg,
            color: inputColor,
            marginBottom: '14px',
          }}
        />

        {searchResults.length === 0 ? (
          <p style={{ color: mutedText, fontSize: '14px' }}>Brak innych graczy do dodania.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {searchResults.map((user) => (
              <div
                key={user.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${borderColor}`,
                  background: darkMode ? '#18181b' : '#f8fafc',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.username}</div>
                  <div style={{ fontSize: '12px', color: mutedText }}>
                    {user.score} pkt • {user.lastActiveDate === todayStr ? 'Aktywny dziś' : <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}><Clock size={12} /> Nieaktywny dziś</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleAddFriend(user.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#2563eb',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  <UserPlus size={15} /> Dodaj
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};