import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { inviteCode } from '../lib/balances.js';

export default function Home() {
  const nav = useNavigate();
  const [flats, setFlats] = useState([]);
  const [name, setName] = useState('');
  const [flatName, setFlatName] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    supabase.from('flats').select('*').order('created_at').then(({ data }) => setFlats(data ?? []));
  }, []);

  const create = async () => {
    setErr('');
    if (!flatName || !name) return setErr('Pon tu nombre y el del piso');
    const { data: f, error } = await supabase.from('flats')
      .insert({ name: flatName, invite_code: inviteCode() }).select().single();
    if (error) return setErr(error.message);
    await supabase.from('members').insert({ flat_id: f.id, display_name: name });
    nav(`/piso/${f.id}`);
  };
  const join = async () => {
    setErr('');
    if (!code || !name) return setErr('Pon tu nombre y el código');
    const { data, error } = await supabase.rpc('join_flat', { code, name });
    if (error) return setErr(error.message);
    nav(`/piso/${data}`);
  };

  return (
    <div className="app" style={{ paddingBottom: 32 }}>
      <div className="bar">
        <span className="brand">piso/compartido</span>
        <button className="link" onClick={() => supabase.auth.signOut()}>Salir</button>
      </div>

      <p className="label">Mis pisos</p>
      {flats.length === 0 ? (
        <div className="hero"><span>Aún no estás en ningún piso.</span><h2 style={{ fontSize: 28 }}>Crea uno o únete con un código.</h2></div>
      ) : (
        <ul className="list">
          {flats.map((f) => (
            <li key={f.id}>
              <Link to={`/piso/${f.id}`} className="card flatlink">
                <span style={{ fontSize: 18, fontWeight: 700 }}>{f.name}</span>
                <span className="code">{f.invite_code}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="panel">
        <label>Tu nombre<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Cómo te verán en el piso" /></label>
      </div>

      <div className="panel">
        <h3>Crear piso</h3>
        <label>Nombre del piso<input value={flatName} onChange={(e) => setFlatName(e.target.value)} placeholder="Ej. Ponzano 14" /></label>
        <button className="btn" onClick={create}>Crear piso</button>
      </div>

      <div className="panel">
        <h3>Unirme a un piso</h3>
        <label>Código de invitación<input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="K7MQ2P" style={{ fontFamily: 'var(--mono)', letterSpacing: '.1em' }} /></label>
        <button className="btn ghost" onClick={join}>Unirme</button>
      </div>
      {err && <p className="error">{err}</p>}
    </div>
  );
}
