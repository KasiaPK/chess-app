import { useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';
import { authService } from '../services/authService';
import type { UserProfile } from '../types/chess';

interface AuthFormProps {
  onSuccess: (user: UserProfile) => void;
}

export const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const user = isRegister
        ? await authService.register(username, email, password)
        : await authService.login(username, password);
      onSuccess(user);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Wystąpił błąd połączenia z serwerem.');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '80px auto', padding: '32px', border: '1px solid #444', borderRadius: '12px', background: '#1f2937' }}>
      <h2 style={{ marginTop: 0, textAlign: 'center' }}>
        ♟️ {isRegister ? 'Rejestracja w Akademii' : 'Logowanie do Akademii'}
      </h2>

      {error && (
        <div style={{ background: '#7f1d1d', color: '#fff', padding: '10px', borderRadius: '6px', marginBottom: '16px', fontSize: '14px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Nazwa użytkownika</label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="np. SzachowyMistrz"
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #555', boxSizing: 'border-box' }}
          />
        </div>

        {isRegister && (
          <div>
            <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Adres e-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="twoj@email.pl"
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #555', boxSizing: 'border-box' }}
            />
          </div>
        )}

        <div>
          <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px' }}>Hasło</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #555', boxSizing: 'border-box' }}
          />
        </div>

        <button
          type="submit"
          style={{
            marginTop: '8px', padding: '10px', background: '#2563eb', color: '#fff', border: 'none',
            borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px'
          }}
        >
          {isRegister ? <><UserPlus size={18} /> Załóż konto</> : <><LogIn size={18} /> Zaloguj się</>}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#a1a1aa' }}>
        {isRegister ? 'Masz już konto?' : 'Nie masz jeszcze konta?'}{' '}
        <button
          type="button"
          onClick={() => { setIsRegister(!isRegister); setError(null); }}
          style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
        >
          {isRegister ? 'Zaloguj się' : 'Zarejestruj się'}
        </button>
      </p>
    </div>
  );
};