import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import TopBar, { initials } from '../components/TopBar.jsx';

export default function Account({ session, onReplayOnboarding }) {
  const nav = useNavigate();
  const user = session.user;
  const [name, setName] = useState(user.user_metadata?.name ?? '');
  const [pwd, setPwd] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const flash = (m) => { setMsg(m); setErr(''); setTimeout(() => setMsg(''), 2500); };

  const saveName = async () => {
    if (!name.trim()) return setErr('El nombre no puede estar vacío');
    const { error } = await supabase.auth.updateUser({ data: { name: name.trim() } });
    if (error) return setErr(error.message);
    await supabase.from('members').update({ display_name: name.trim() }).eq('user_id', user.id);
    flash('Nombre actualizado en todos tus pisos');
  };
  const savePwd = async () => {
    if (pwd.length < 6) return setErr('Mínimo 6 caracteres');
    const { error } = await supabase.auth.updateUser({ password: pwd });
    if (error) return setErr(error.message);
    setPwd(''); flash('Contraseña cambiada');
  };
  const logout = async () => { await supabase.auth.signOut(); nav('/'); };

  return (
    <>
      <TopBar name={name} back="/" />
      <div className="app">
        <div className="profile">
          <span className="avatar xl" aria-hidden="true">{initials(name)}</span>
          <div>
            <h1 style={{ fontSize: 28 }}>{name || 'Sin nombre'}</h1>
            <p className="muted mono">{user.email}</p>
          </div>
        </div>

        {msg && <p className="toast" role="status">{msg}</p>}
        {err && <p className="error">{err}</p>}

        <p className="label">Perfil</p>
        <div className="panel">
          <label>Tu nombre<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <p className="muted" style={{ fontSize: 13 }}>Es como te ven tus compañeros en todos tus pisos.</p>
          <button className="btn" onClick={saveName}>Guardar nombre</button>
        </div>

        <p className="label">Seguridad</p>
        <div className="panel">
          <label>Nueva contraseña<input type="password" value={pwd} autoComplete="new-password" onChange={(e) => setPwd(e.target.value)} placeholder="mín. 6 caracteres" /></label>
          <button className="btn ghost" onClick={savePwd}>Cambiar contraseña</button>
        </div>

        <p className="label">App</p>
        <ul className="menu">
          <li><button onClick={onReplayOnboarding}>Ver la presentación otra vez<span aria-hidden="true">›</span></button></li>
          <li><a href="https://github.com/josecarlos0112/pisocompartido" target="_blank" rel="noreferrer">Código del proyecto<span aria-hidden="true">↗</span></a></li>
          <li><button className="danger" onClick={logout}>Cerrar sesión<span aria-hidden="true">›</span></button></li>
        </ul>
        <p className="muted mono" style={{ fontSize: 11, textAlign: 'center' }}>piso/compartido · v0.3 · Capstone UAX 2026/27</p>
      </div>
    </>
  );
}
