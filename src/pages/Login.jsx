import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useI18n, LangSwitch } from '../lib/i18n.jsx';
import { friendly, msg, isEmail } from '../lib/errors.js';
import PasswordInput from '../components/PasswordInput.jsx';

export default function Login() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState({ text: '', field: null });
  const [busy, setBusy] = useState(false);

  const go = async (mode) => {
    // Validación previa: errores claros antes de llamar al servidor
    if (!email.trim()) return setErr({ text: msg(lang, 'emailEmpty'), field: 'email' });
    if (!isEmail(email)) return setErr({ text: msg(lang, 'emailBad'), field: 'email' });
    if (!password) return setErr({ text: msg(lang, 'pwdEmpty'), field: 'pwd' });
    if (password.length < 6) return setErr({ text: msg(lang, 'pwdShort'), field: 'pwd' });
    setErr({ text: '', field: null }); setBusy(true);
    const fn = mode === 'up' ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { data, error } = await fn.call(supabase.auth, { email: email.trim(), password });
    setBusy(false);
    if (error) return setErr({ text: friendly(lang, error), field: null });
    // signUp con email ya existente devuelve un usuario sin identidades
    if (mode === 'up' && data?.user && data.user.identities?.length === 0) setErr({ text: msg(lang, 'exists'), field: 'email' });
  };

  return (
    <div className="auth">
      <div className="ob-top">
        <span className="brand">piso/<b>compartido</b></span>
        <LangSwitch compact />
      </div>
      <div className="hero">
        <h1 className="big">{t('heroTitle')}</h1>
        <span>{t('heroSub')}</span>
      </div>
      <form className="panel" onSubmit={(e) => { e.preventDefault(); go('in'); }} noValidate>
        <label>{t('email')}
          <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" value={email}
            aria-invalid={err.field === 'email'} className={err.field === 'email' ? 'bad' : ''}
            onChange={(e) => { setEmail(e.target.value); if (err.field === 'email') setErr({ text: '', field: null }); }} />
        </label>
        <label>{t('password')}
          <PasswordInput value={password} placeholder={t('pwdHint')}
            onChange={(e) => { setPassword(e.target.value); if (err.field === 'pwd') setErr({ text: '', field: null }); }} />
        </label>
        {err.text && <p className="error-box" role="alert">{err.text}</p>}
        <div className="row2">
          <button type="submit" className="btn" disabled={busy}>{t('signIn')}</button>
          <button type="button" className="btn ghost" disabled={busy} onClick={() => go('up')}>{t('signUp')}</button>
        </div>
      </form>
      <Link to="/privacidad" className="foot-link">{t('privacy')}</Link>
    </div>
  );
}
