import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const go = async (mode) => {
    setMsg('');
    const fn = mode === 'up' ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { error } = await fn.call(supabase.auth, { email, password });
    if (error) setMsg(error.message);
  };
  return (
    <div className="card narrow">
      <h1>🏠 PisoCompartido</h1>
      <p className="muted">Gastos y tareas del piso, sin discusiones.</p>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder="Contraseña (mín. 6)" type="password" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <div className="row">
        <button onClick={() => go('in')}>Entrar</button>
        <button className="ghost" onClick={() => go('up')}>Crear cuenta</button>
      </div>
      {msg && <p className="error">{msg}</p>}
    </div>
  );
}
