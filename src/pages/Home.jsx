import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { inviteCode } from '../lib/balances.js';
import { useI18n } from '../lib/i18n.jsx';
import { friendly, msg } from '../lib/errors.js';
import TopBar from '../components/TopBar.jsx';

export default function Home({ session }) {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const meta = session.user.user_metadata ?? {};
  const photo = meta.avatar_url ?? null;
  const [profileName, setProfileName] = useState(meta.name ?? '');
  const [nameDraft, setNameDraft] = useState('');
  const [flats, setFlats] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [flatName, setFlatName] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    supabase.from('flats').select('*').order('created_at').then(({ data }) => setFlats(data ?? []));
  }, []);

  const saveName = async () => {
    const n = nameDraft.trim();
    if (!n) return setErr(msg(lang, 'nameEmpty'));
    const { error } = await supabase.auth.updateUser({ data: { name: n } });
    if (error) return setErr(friendly(lang, error));
    setErr(''); setProfileName(n);
  };
  const create = async () => {
    setErr('');
    if (!flatName.trim()) return setErr(msg(lang, 'flatName'));
    const { data: f, error } = await supabase.from('flats')
      .insert({ name: flatName.trim(), invite_code: inviteCode() }).select().single();
    if (error) return setErr(friendly(lang, error));
    await supabase.from('members').insert({ flat_id: f.id, display_name: profileName, avatar_url: photo });
    nav(`/piso/${f.id}`);
  };
  const join = async () => {
    setErr('');
    if (code.length !== 6) return setErr(msg(lang, 'codeLen'));
    const { data, error } = await supabase.rpc('join_flat', { code, name: profileName });
    if (error) return setErr(friendly(lang, error));
    if (photo) await supabase.from('members').update({ avatar_url: photo }).eq('flat_id', data).eq('user_id', session.user.id);
    nav(`/piso/${data}`);
  };
  const open = (s) => { setErr(''); setSheet(s); };

  if (!profileName) {
    return (
      <>
        <TopBar name="" photo={photo} />
        <div className="app">
          <div className="hero"><span>{t('firstThing')}</span><h1 className="big" style={{ fontSize: 40 }}>{t('whatName')}</h1><span>{t('nameSeen')}</span></div>
          <div className="panel">
            <label>{t('yourName')}<input autoComplete="given-name" value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && saveName()} placeholder={t('namePh')} /></label>
            {err && <p className="error-box" role="alert">{err}</p>}
            <button className="btn" onClick={saveName} disabled={!nameDraft.trim()}>{t('continue')}</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar name={profileName} photo={photo} />
      <div className="app">
        <div>
          <p className="muted">{t('hello')}</p>
          <h1 style={{ fontSize: 34, overflowWrap: 'anywhere' }}>{profileName}</h1>
        </div>

        {flats === null && <p className="muted mono">{t('loadingFlats')}</p>}

        {flats?.length === 0 && (
          <div className="hero">
            <span>{t('startHere')}</span>
            <h2 style={{ fontSize: 30, lineHeight: 1.05 }}>{t('startHereT')}</h2>
          </div>
        )}

        {flats?.length > 0 && (
          <>
            <p className="label">{t('myFlats')}</p>
            <ul className="list">
              {flats.map((f) => (
                <li key={f.id}>
                  <Link to={`/piso/${f.id}`} className="card flatlink">
                    <span className="flat-ic" aria-hidden="true">{f.name.slice(0, 1).toUpperCase()}</span>
                    <span style={{ flex: 1, fontSize: 18, fontWeight: 700, minWidth: 0, overflowWrap: 'anywhere' }}>{f.name}</span>
                    <span className="chev" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="row2">
          <button className="tile" onClick={() => open('create')}><b>+</b><span>{t('createFlat')}</span></button>
          <button className="tile dark" onClick={() => open('join')}><b>#</b><span>{t('joinCode')}</span></button>
        </div>
      </div>

      {sheet && (
        <div className="sheet-bg" onClick={() => setSheet(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={sheet === 'create' ? t('createFlat') : t('joinFlat')} onClick={(e) => e.stopPropagation()}>
            <span className="grab" aria-hidden="true" />
            {sheet === 'create' ? (
              <>
                <h2>{t('createFlat')}</h2>
                <label>{t('flatName')}<input value={flatName} onChange={(e) => setFlatName(e.target.value)} placeholder={t('flatNamePh')} enterKeyHint="go" onKeyDown={(e) => e.key === 'Enter' && create()} /></label>
                {err && <p className="error-box" role="alert">{err}</p>}
                <button className="btn" onClick={create}>{t('createEnter')}</button>
              </>
            ) : (
              <>
                <h2>{t('joinFlat')}</h2>
                <label>{t('inviteCode')}<input maxLength={6} autoCapitalize="characters" autoCorrect="off" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} placeholder="K7MQ2P" className="mono code-in" enterKeyHint="go" onKeyDown={(e) => e.key === 'Enter' && join()} /></label>
                {err && <p className="error-box" role="alert">{err}</p>}
                <button className="btn" onClick={join}>{t('join')}</button>
              </>
            )}
            <button className="link" onClick={() => setSheet(null)}>{t('cancel')}</button>
          </div>
        </div>
      )}
    </>
  );
}
