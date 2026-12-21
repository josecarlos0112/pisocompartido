import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useI18n, LangSwitch } from '../lib/i18n.jsx';
import { friendly, msg } from '../lib/errors.js';
import { uploadAvatar, removeAvatar } from '../lib/avatar.js';
import TopBar from '../components/TopBar.jsx';
import Avatar from '../components/Avatar.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import Sheet from '../components/Sheet.jsx';
import { computeBalances } from '../lib/balances.js';

const TEAM = ['José Carlos Zorrilla', 'Dmitry Kravets', 'Jorge Romojaro', 'Mohamed ElGhali Sabil'];

export default function Account({ session, onReplayOnboarding }) {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const user = session.user;
  const photo = user.user_metadata?.avatar_url ?? null;
  const [name, setName] = useState(user.user_metadata?.name ?? '');
  const [pwd, setPwd] = useState('');
  const [toast, setToast] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const flash = (m) => { setToast(m); setErr(''); setTimeout(() => setToast(''), 2500); };

  const saveName = async () => {
    if (!name.trim()) return setErr(msg(lang, 'nameEmpty'));
    const { error } = await supabase.auth.updateUser({ data: { name: name.trim() } });
    if (error) return setErr(friendly(lang, error));
    await supabase.from('members').update({ display_name: name.trim() }).eq('user_id', user.id);
    flash(t('nameSaved'));
  };
  const savePwd = async () => {
    if (pwd.length < 6) return setErr(msg(lang, 'pwdShort'));
    const { error } = await supabase.auth.updateUser({ password: pwd });
    if (error) return setErr(friendly(lang, error));
    setPwd(''); flash(t('pwdChanged'));
  };
  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) return setErr(msg(lang, 'imgType'));
    if (f.size > 10 * 1024 * 1024) return setErr(msg(lang, 'imgBig'));
    setBusy(true);
    try { await uploadAvatar(user.id, f); flash(t('photoSaved')); }
    catch (x) { setErr(friendly(lang, x)); }
    setBusy(false);
  };
  const dropPhoto = async () => {
    setBusy(true);
    try { await removeAvatar(user.id); flash(t('photoRemoved')); } catch (x) { setErr(friendly(lang, x)); }
    setBusy(false);
  };
  const logout = async () => { await supabase.auth.signOut(); nav('/'); };

  // ---- Eliminar cuenta ----
  const [delOpen, setDelOpen] = useState(false);
  const [debts, setDebts] = useState(null);
  const [confirmTxt, setConfirmTxt] = useState('');
  const [deleting, setDeleting] = useState(false);
  const locale = lang === 'en' ? 'en-GB' : 'es-ES';
  const eur = (n) => `${Math.abs(n).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

  const openDelete = async () => {
    setDelOpen(true); setConfirmTxt(''); setDebts(null);
    // Calcula el saldo del usuario en cada piso para avisar antes de borrar
    const { data: mine } = await supabase.from('members').select('id, flat_id, flats(name)').eq('user_id', user.id);
    const out = [];
    for (const m of mine ?? []) {
      const [{ data: ms }, { data: ex }] = await Promise.all([
        supabase.from('members').select('id').eq('flat_id', m.flat_id),
        supabase.from('expenses').select('amount, paid_by, split_between').eq('flat_id', m.flat_id),
      ]);
      try {
        const b = computeBalances(ms ?? [], (ex ?? []).map((x) => ({ ...x, amount: Number(x.amount) })))[m.id] ?? 0;
        if (Math.abs(b) >= 0.01) out.push({ flat: m.flats?.name ?? '?', amount: b });
      } catch { /* sin gastos válidos */ }
    }
    setDebts(out);
  };
  const doDelete = async () => {
    setDeleting(true); setErr('');
    try { if (photo) await supabase.storage.from('avatars').remove([`${user.id}/avatar.jpg`]); } catch { /* la foto es opcional */ }
    const { error } = await supabase.rpc('delete_account');
    if (error) { setDeleting(false); return setErr(friendly(lang, error)); }
    await supabase.auth.signOut();
    nav('/');
  };
  const word = t('confirmWord');

  return (
    <>
      <TopBar name={name} photo={photo} back="/" noAccount />
      <div className="app">
        <div className="profile">
          <button className="avatar-edit" onClick={() => fileRef.current?.click()} disabled={busy} aria-label={photo ? t('changePhoto') : t('addPhoto')}>
            <Avatar name={name} url={photo} size={84} />
            <span className="cam" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
            </span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          <div style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 26, overflowWrap: 'anywhere' }}>{name || t('noName')}</h1>
            <p className="muted mono" style={{ fontSize: 13, overflowWrap: 'anywhere' }}>{user.email}</p>
            <div className="row-c" style={{ marginTop: 6 }}>
              <button className="mini" onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? t('uploading') : photo ? t('changePhoto') : t('addPhoto')}</button>
              {photo && !busy && <button className="mini ghost" onClick={dropPhoto}>{t('removePhoto')}</button>}
            </div>
          </div>
        </div>

        {toast && <p className="toast" role="status">{toast}</p>}
        {err && <p className="error-box" role="alert">{err}</p>}

        <p className="label">{t('profile')}</p>
        <div className="panel">
          <label>{t('yourName')}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <p className="muted" style={{ fontSize: 13 }}>{t('nameInfo')}</p>
          <button className="btn" onClick={saveName}>{t('saveName')}</button>
        </div>

        <p className="label">{t('security')}</p>
        <div className="panel">
          <label>{t('newPwd')}<PasswordInput value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder={t('pwdHint')} autoComplete="new-password" /></label>
          <button className="btn ghost" onClick={savePwd}>{t('changePwd')}</button>
        </div>

        <p className="label">{t('app')}</p>
        <ul className="menu">
          <li className="menu-row"><span className="menu-l">{t('language')}</span><LangSwitch /></li>
          <li><button onClick={onReplayOnboarding}>{t('replay')}<span aria-hidden="true">›</span></button></li>
          <li><Link to="/privacidad">{t('privacy')}<span aria-hidden="true">›</span></Link></li>
          <li><button className="danger" onClick={logout}>{t('logout')}<span aria-hidden="true">›</span></button></li>
        </ul>

        <p className="label">{t('danger')}</p>
        <ul className="menu">
          <li><button className="danger" onClick={openDelete}>{t('deleteAccount')}<span aria-hidden="true">›</span></button></li>
        </ul>

        <p className="label">{t('credits')}</p>
        <div className="credits">
          {TEAM.map((n) => (
            <div key={n} className="credit"><Avatar name={n} size={36} /><span>{n}</span></div>
          ))}
          <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>{t('creditsX')}</p>
        </div>
        <p className="muted mono" style={{ fontSize: 11, textAlign: 'center' }}>piso/compartido · v0.4</p>
      </div>

      {delOpen && (
        <Sheet label={t('deleteAccount')} onClose={() => !deleting && setDelOpen(false)}>
          <h2>{t('deleteAccount')}</h2>
          <p className="muted" style={{ fontSize: 15 }}>{t('delIntro')}</p>
          <ul className="del-list">
            <li>{t('delP1')}</li>
            <li>{t('delP2')}</li>
            <li>{t('delP3')}</li>
          </ul>
          {debts === null && <p className="muted mono" style={{ fontSize: 13 }}>{t('loading')}</p>}
          {debts?.length > 0 && (
            <div className="error-box">
              <b>{t('delDebts')}</b>
              <ul style={{ margin: '6px 0', paddingLeft: 18 }}>
                {debts.map((d, i) => (
                  <li key={i}>{d.amount < 0 ? t('youOweIn', { a: eur(d.amount), f: d.flat }) : t('owedIn', { a: eur(d.amount), f: d.flat })}</li>
                ))}
              </ul>
              <span>{t('delSettleFirst')}</span>
            </div>
          )}
          <label>{t('typeToConfirm', { w: word })}
            <input value={confirmTxt} onChange={(e) => setConfirmTxt(e.target.value.toUpperCase())} autoCapitalize="characters" autoCorrect="off" className="mono" placeholder={word} />
          </label>
          {err && <p className="error-box" role="alert">{err}</p>}
          <button className="btn danger-btn" disabled={confirmTxt !== word || deleting || debts === null} onClick={doDelete}>
            {deleting ? t('deleting') : t('deleteForever')}
          </button>
          <button className="link" onClick={() => setDelOpen(false)} disabled={deleting}>{t('cancel')}</button>
        </Sheet>
      )}
    </>
  );
}
