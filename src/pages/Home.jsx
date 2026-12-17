import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { inviteCode } from '../lib/balances.js';
import TopBar from '../components/TopBar.jsx';

export default function Home({ session }) {
  const nav = useNavigate();
  const [profileName, setProfileName] = useState(session.user.user_metadata?.name ?? '');
  const [nameDraft, setNameDraft] = useState('');
  const [flats, setFlats] = useState(null);
  const [sheet, setSheet] = useState(null); // 'create' | 'join' | null
  const [flatName, setFlatName] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    supabase.from('flats').select('*').order('created_at').then(({ data }) => setFlats(data ?? []));
  }, []);

  const saveName = async () => {
    const n = nameDraft.trim();
    if (!n) return;
    const { error } = await supabase.auth.updateUser({ data: { name: n } });
    if (error) return setErr(error.message);
    setProfileName(n);
  };
  const create = async () => {
    setErr('');
    if (!flatName.trim()) return setErr('Ponle nombre al piso');
    const { data: f, error } = await supabase.from('flats')
      .insert({ name: flatName.trim(), invite_code: inviteCode() }).select().single();
    if (error) return setErr(error.message);
    await supabase.from('members').insert({ flat_id: f.id, display_name: profileName });
    nav(`/piso/${f.id}`);
  };
  const join = async () => {
    setErr('');
    if (code.length !== 6) return setErr('El código tiene 6 caracteres');
    const { data, error } = await supabase.rpc('join_flat', { code, name: profileName });
    if (error) return setErr(error.message.includes('valido') ? 'Ese código no existe' : error.message);
    nav(`/piso/${data}`);
  };
  const open = (s) => { setErr(''); setSheet(s); };

  // Paso 0: sin nombre → lo pedimos una sola vez
  if (!profileName) {
    return (
      <>
        <TopBar name="" />
        <div className="app">
          <div className="hero"><span>Antes de nada</span><h1 className="big" style={{ fontSize: 40 }}>¿Cómo te llamas?</h1><span>Así te verán tus compañeros de piso.</span></div>
          <div className="panel">
            <label>Tu nombre<input autoFocus autoComplete="given-name" value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} placeholder="Ej. José" /></label>
            <button className="btn" onClick={saveName} disabled={!nameDraft.trim()}>Continuar</button>
            {err && <p className="error">{err}</p>}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar name={profileName} />
      <div className="app">
        <div>
          <p className="muted">Hola,</p>
          <h1 style={{ fontSize: 34 }}>{profileName}</h1>
        </div>

        {flats === null && <p className="muted mono">cargando pisos…</p>}

        {flats?.length === 0 && (
          <div className="hero">
            <span>Empieza aquí</span>
            <h2 style={{ fontSize: 30, lineHeight: 1.05 }}>Crea tu piso o únete al de tus compañeros.</h2>
          </div>
        )}

        {flats?.length > 0 && (
          <>
            <p className="label">Mis pisos</p>
            <ul className="list">
              {flats.map((f) => (
                <li key={f.id}>
                  <Link to={`/piso/${f.id}`} className="card flatlink">
                    <span className="flat-ic" aria-hidden="true">{f.name.slice(0, 1).toUpperCase()}</span>
                    <span style={{ flex: 1, fontSize: 18, fontWeight: 700 }}>{f.name}</span>
                    <span className="chev" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="row2">
          <button className="tile" onClick={() => open('create')}><b>+</b><span>Crear piso</span></button>
          <button className="tile dark" onClick={() => open('join')}><b>#</b><span>Unirme con código</span></button>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" onClick={() => setSheet(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={sheet === 'create' ? 'Crear piso' : 'Unirme a un piso'} onClick={(e) => e.stopPropagation()}>
            <span className="grab" aria-hidden="true" />
            {sheet === 'create' ? (
              <>
                <h2>Crear piso</h2>
                <label>Nombre del piso<input autoFocus value={flatName} onChange={(e) => setFlatName(e.target.value)} placeholder="Ej. Ponzano 14" /></label>
                <button className="btn" onClick={create}>Crear y entrar</button>
              </>
            ) : (
              <>
                <h2>Unirme a un piso</h2>
                <label>Código de invitación<input autoFocus maxLength={6} value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="K7MQ2P" className="mono code-in" /></label>
                <button className="btn" onClick={join}>Unirme</button>
              </>
            )}
            {err && <p className="error">{err}</p>}
            <button className="link" onClick={() => setSheet(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </>
  );
}
