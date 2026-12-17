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

  const load = async () => {
    const { data } = await supabase.from('flats').select('*').order('created_at');
    setFlats(data ?? []);
  };
  useEffect(() => { load(); }, []);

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
    <div className="grid">
      <section className="card">
        <h2>Mis pisos</h2>
        {flats.length === 0 && <p className="muted">Aún no estás en ningún piso.</p>}
        <ul className="list">
          {flats.map((f) => (
            <li key={f.id}><Link to={`/piso/${f.id}`}>{f.name}</Link>
              <span className="tag">{f.invite_code}</span></li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Crear o unirse</h2>
        <input placeholder="Tu nombre" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Nombre del piso" value={flatName} onChange={(e) => setFlatName(e.target.value)} />
        <button onClick={create}>Crear piso</button>
        <hr />
        <input placeholder="Código de invitación" value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className="ghost" onClick={join}>Unirme</button>
        {err && <p className="error">{err}</p>}
      </section>
    </div>
  );
}
