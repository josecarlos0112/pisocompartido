import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase.js';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Flat from './pages/Flat.jsx';

export default function App() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  if (session === undefined) return <p className="center">cargando…</p>;
  if (!session) return <Login />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/piso/:id" element={<Flat session={session} />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
