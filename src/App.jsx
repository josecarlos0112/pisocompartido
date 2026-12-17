import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase.js';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Flat from './pages/Flat.jsx';
import Account from './pages/Account.jsx';
import Privacy from './pages/Privacy.jsx';
import Splash from './components/Splash.jsx';
import Onboarding from './components/Onboarding.jsx';

const KEY = 'pc_onboarded_v1';
const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

export default function App() {
  const loc = useLocation();
  const [session, setSession] = useState(undefined);
  const [splash, setSplash] = useState(true);
  const [onboarded, setOnboarded] = useState(seen);
  const [replay, setReplay] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setSplash(false), reduce ? 400 : 1600);
    return () => { sub.subscription.unsubscribe(); clearTimeout(t); };
  }, []);

  const finishOnboarding = () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* sin almacenamiento */ }
    setOnboarded(true); setReplay(false);
  };

  // La política de privacidad es pública, con o sin sesión
  if (loc.pathname === '/privacidad') return <Privacy />;
  if (splash || session === undefined) return <Splash />;
  if (replay) return <Onboarding onDone={finishOnboarding} />;
  if (!onboarded && !session) return <Onboarding onDone={finishOnboarding} />;
  if (!session) return <Login />;
  return (
    <Routes>
      <Route path="/" element={<Home session={session} />} />
      <Route path="/cuenta" element={<Account session={session} onReplayOnboarding={() => setReplay(true)} />} />
      <Route path="/piso/:id" element={<Flat session={session} />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
