import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { InstallButton } from '../components/InstallButton';

const ERRORS = {
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/email-already-in-use': 'This email is already registered.',
  'auth/weak-password': 'Password must be at least 6 characters.',
};

const field = 'h-12 w-full rounded-xl border border-line bg-app px-3.5 text-base text-ink outline-none placeholder:text-muted/70 focus:border-brand focus:ring-4 focus:ring-brand-soft';

export const Login = () => {
  const { loginWithEmail, registerWithEmail } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) await loginWithEmail(email, password);
      else await registerWithEmail(email, password);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(ERRORS[err.code] || String(err.message || 'Something went wrong').replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-app px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))] text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.2),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(129,140,248,0.16),transparent_70%)]" />
      <div className="mx-auto flex max-w-sm flex-col">
        <img src="/logo.svg" alt="Fund Evde logo" className="mx-auto h-20 w-20 rounded-[22px] shadow-lg shadow-brand/20" />
        <h1 className="mt-5 text-center text-[28px] font-extrabold tracking-tight">Fund Evde</h1>
        <p className="mt-1 text-center text-sm text-muted">Track your spending. Never forget who owes you.</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4 rounded-3xl border border-line bg-surface p-5 shadow-sm">
          <h2 className="text-lg font-bold">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          {error && <div role="alert" className="rounded-xl bg-money-out/10 px-3 py-2.5 text-sm font-semibold text-money-out">{error}</div>}

          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Email</span>
            <input type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@email.com" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Password</span>
            <input type="password" required autoComplete={isLogin ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} className={field} placeholder="At least 6 characters" />
          </label>

          <button type="submit" disabled={loading} className="mt-1 h-14 w-full rounded-2xl bg-brand text-base font-bold text-white transition-opacity disabled:opacity-50 dark:text-app">
            {loading ? 'One moment…' : (isLogin ? 'Log in' : 'Create account')}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isLogin ? 'New here? ' : 'Already have an account? '}
          <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} className="font-bold text-brand-ink">
            {isLogin ? 'Create an account' : 'Log in'}
          </button>
        </p>

        <InstallButton className="mx-auto mt-4 flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-muted hover:text-brand">Install the app</InstallButton>
      </div>
    </div>
  );
};
