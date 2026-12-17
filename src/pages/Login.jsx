import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (mode) => {
    setMsg(''); setBusy(true);
    const fn = mode === 'up' ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { error } = await fn.call(supabase.auth, { email, password });
    setBusy(false);
    if (error) setMsg(error.message);
  };
  return (
    <div className="auth">
      <span className="brand">piso/compartido</span>
      <div className="hero">
        <h1 className="big">Cuentas claras, piso en paz.</h1>
        <span>Gastos y tareas del piso, sin discusiones.</span>
      </div>
      <div className="panel">
        <label>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Contraseña<input type="password" placeholder="mín. 6 caracteres" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <div className="row2">
          <button className="btn" disabled={busy} onClick={() => go('in')}>Entrar</button>
          <button className="btn ghost" disabled={busy} onClick={() => go('up')}>Crear cuenta</button>
        </div>
        {msg && <p className="error">{msg}</p>}
      </div>
    </div>
  );
}
