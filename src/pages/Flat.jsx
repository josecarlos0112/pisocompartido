import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useI18n } from '../lib/i18n.jsx';
import { friendly, msg } from '../lib/errors.js';
import { isFormer, memberLabel } from '../lib/members.js';
import TopBar from '../components/TopBar.jsx';
import Avatar from '../components/Avatar.jsx';
import Sheet from '../components/Sheet.jsx';
import MemberSheet from '../components/MemberSheet.jsx';
import { IconBalance, IconReceipt, IconBroom, IconPlus } from '../components/Icons.jsx';
import { computeBalances, settleUp, rotateChores, weekNumber, round2 } from '../lib/balances.js';

export default function Flat({ session }) {
  const { t, lang } = useI18n();
  const locale = lang === 'en' ? 'en-GB' : 'es-ES';
  const eur = (n) => n.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const month = new Date().toLocaleString(locale, { month: 'long' }).toUpperCase();
  const { id } = useParams();
  const [tab, setTab] = useState('balance');
  const [flat, setFlat] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [chores, setChores] = useState([]);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState(false);
  const [profile, setProfile] = useState(null); // miembro cuyo perfil se muestra

  const load = async () => {
    const [f, m, e, c] = await Promise.all([
      supabase.from('flats').select('*').eq('id', id).single(),
      supabase.from('members').select('*').eq('flat_id', id).order('joined_at'),
      supabase.from('expenses').select('*').eq('flat_id', id).order('created_at', { ascending: false }),
      supabase.from('chores').select('*').eq('flat_id', id).order('created_at'),
    ]);
    setFlat(f.data); setMembers(m.data ?? []); setExpenses(e.data ?? []); setChores(c.data ?? []);
  };
  useEffect(() => { load(); }, [id]);

  const active = useMemo(() => members.filter((m) => !isFormer(m)), [members]);
  const byId = (mid) => members.find((m) => m.id === mid);
  const name = (mid) => memberLabel(byId(mid), t);
  const me = members.find((m) => m.user_id === session.user.id);
  const myPhoto = session.user.user_metadata?.avatar_url ?? me?.avatar_url ?? null;
  const week = weekNumber();
  const balances = useMemo(() => {
    try { return computeBalances(members, expenses.map((x) => ({ ...x, amount: Number(x.amount) }))); }
    catch { return {}; }
  }, [members, expenses]);
  const transfers = useMemo(() => settleUp(balances), [balances]);
  // Los excompañeros no entran en la rotación de tareas
  const assigned = useMemo(() => rotateChores(chores, active, week), [chores, active, week]);
  const total = round2(expenses.reduce((s, x) => s + Number(x.amount), 0));
  const mine = me ? balances[me.id] ?? 0 : 0;
  const openProfile = (mid) => { const m = byId(mid); if (m) setProfile(m); };

  const copy = async () => {
    try { await navigator.clipboard.writeText(flat.invite_code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* sin portapapeles */ }
  };

  if (!flat) return <p className="center">{t('loadingFlat')}</p>;
  const ctx = { id, members, active, me, expenses, name, byId, load, setErr, t, lang, eur, locale, openProfile };
  return (
    <>
      <TopBar name={me?.display_name ?? ''} photo={myPhoto} back="/" right={
        <button className="code" onClick={copy} aria-label={t('copyCode')}>{copied ? t('copied') : flat.invite_code}</button>
      } />
      <div className="app has-nav" key={tab}>
        <div className="flat-head">
          <h1 style={{ fontSize: 26, minWidth: 0, overflowWrap: 'anywhere' }}>{flat.name}</h1>
          <div className="faces" aria-label={t('members', { n: active.length })}>
            {members.map((m) => (
              <button key={m.id} className="face-btn" onClick={() => setProfile(m)} aria-label={memberLabel(m, t)}>
                <Avatar name={isFormer(m) ? '?' : m.display_name} url={m.avatar_url} size={34} className={`face ${isFormer(m) ? 'former' : ''}`} />
              </button>
            ))}
          </div>
        </div>
        {err && <p className="error-box" role="alert">{err}</p>}

        {tab === 'balance' && (
          <>
            <div className={`hero ${mine < 0 ? 'neg' : ''}`}>
              <span>{mine > 0 ? t('owedYou') : mine < 0 ? t('youOwe') : t('even')}</span>
              <h2 className="big">{eur(Math.abs(mine))} €</h2>
              <span>{transfers.length === 0 ? t('nothingPending') : t('transfersN', { n: transfers.length })}</span>
            </div>

            <div className="ticket" data-testid="ticket">
              <div className="head">{t('ticketHead', { m: month })}</div>
              <hr />
              {expenses.length === 0 && <div className="sub" style={{ textAlign: 'center' }}>{t('noExpenses')}</div>}
              {expenses.slice(0, 6).map((x) => (
                <div key={x.id}>
                  <div className="row"><span>{x.description.toUpperCase()}</span><span>{eur(Number(x.amount))}</span></div>
                  <div className="sub">{t('paidBy')}: {name(x.paid_by).toUpperCase()} · ÷{x.split_between?.length || members.length}</div>
                </div>
              ))}
              <hr />
              <div className="row total"><span>{t('total')}</span><span>{eur(total)} €</span></div>
            </div>

            <div className="stack" style={{ marginTop: 8 }}>
              <p className="label">{t('settle')}</p>
              {transfers.length === 0 ? <p className="muted">{t('allGood')}</p> : (
                <ul className="list" data-testid="transfers">
                  {transfers.map((tr, i) => (
                    <li key={i} className="card transfer">
                      <span className="pair">
                        <button className="face-btn" onClick={() => openProfile(tr.from)} aria-label={name(tr.from)}><Avatar name={name(tr.from)} url={byId(tr.from)?.avatar_url} size={30} /></button>
                        <span className="arrow" aria-hidden="true">→</span>
                        <button className="face-btn" onClick={() => openProfile(tr.to)} aria-label={name(tr.to)}><Avatar name={name(tr.to)} url={byId(tr.to)?.avatar_url} size={30} /></button>
                        <span className="who-t">{name(tr.from)} → {name(tr.to)}</span>
                      </span>
                      <b>{eur(tr.amount)} €</b>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {tab === 'gastos' && <Expenses {...ctx} />}
        {tab === 'tareas' && <Chores {...ctx} assigned={assigned} week={week} />}

        <nav className="nav" aria-label={t('sections')}>
          {[['balance', t('balance'), IconBalance], ['gastos', t('expenses'), IconReceipt], ['tareas', t('chores'), IconBroom]].map(([k, l, I]) => (
            <button key={k} className={`tab ${tab === k ? 'on' : ''}`} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><I /><span>{l}</span></button>
          ))}
          <button className="add" onClick={() => setTab('gastos')}><IconPlus />{t('expense')}</button>
        </nav>
      </div>

      {profile && (
        <MemberSheet member={profile} me={me} expenses={expenses} balances={balances} assigned={assigned}
          week={week} t={t} eur={eur} locale={locale} onClose={() => setProfile(null)} />
      )}
    </>
  );
}

/* Formulario de gasto, reutilizado para crear y editar */
function ExpenseForm({ active, me, initial, onSubmit, submitLabel, name, t }) {
  const [desc, setDesc] = useState(initial?.description ?? '');
  const [amount, setAmount] = useState(initial ? String(initial.amount).replace('.', ',') : '');
  const [payer, setPayer] = useState(initial?.paid_by ?? '');
  const [split, setSplit] = useState(initial?.split_between ?? []);
  const toggle = (mid) => setSplit((s) => (s.includes(mid) ? s.filter((x) => x !== mid) : [...s, mid]));
  // Si el pagador original ya no está, se mantiene como opción para no perder el dato
  const payerOptions = initial && !active.some((m) => m.id === initial.paid_by)
    ? [...active, { id: initial.paid_by, display_name: name(initial.paid_by) }] : active;
  const submit = async () => {
    const ok = await onSubmit({ description: desc.trim(), amount: Number(String(amount).replace(',', '.')), paid_by: payer || me?.id, split_between: split });
    if (ok && !initial) { setDesc(''); setAmount(''); setSplit([]); }
  };
  return (
    <>
      <label>{t('concept')}<input placeholder={t('conceptPh')} value={desc} onChange={(e) => setDesc(e.target.value)} enterKeyHint="next" /></label>
      <label>{t('amount')}<input inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} className="mono" enterKeyHint="done" /></label>
      <label>{t('paidByL')}
        <select value={payer || me?.id || ''} onChange={(e) => setPayer(e.target.value)}>
          {payerOptions.map((m) => <option key={m.id} value={m.id}>{m.display_name}</option>)}
        </select>
      </label>
      <div className="stack">
        <span style={{ fontSize: 13, fontWeight: 500 }}>{t('splitAmong')} <span className="muted">{t('noneAll')}</span></span>
        <div className="chips">
          {active.map((m) => (
            <button key={m.id} className={`chip ${split.includes(m.id) ? 'on' : ''}`} aria-pressed={split.includes(m.id)} onClick={() => toggle(m.id)}>
              <Avatar name={m.display_name} url={m.avatar_url} size={24} />{m.display_name}
            </button>
          ))}
        </div>
      </div>
      <button className="btn" onClick={submit}>{submitLabel}</button>
    </>
  );
}

function Expenses({ id, active, me, expenses, name, load, setErr, t, lang, eur, locale }) {
  const [menu, setMenu] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [toast, setToast] = useState('');
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2000); };

  const validate = (v) => {
    if (!v.description || !(v.amount > 0)) { setErr(msg(lang, 'amount')); return false; }
    setErr(''); return true;
  };
  const create = async (v) => {
    if (!validate(v)) return false;
    const { error } = await supabase.from('expenses').insert({ flat_id: id, ...v });
    if (error) { setErr(friendly(lang, error)); return false; }
    load(); return true;
  };
  const update = async (v) => {
    if (!validate(v)) return false;
    const { error } = await supabase.from('expenses').update(v).eq('id', editing.id);
    if (error) { setErr(friendly(lang, error)); return false; }
    setEditing(null); flash(t('saved')); load(); return true;
  };
  const remove = async () => {
    const { error } = await supabase.from('expenses').delete().eq('id', confirmDel.id);
    if (error) return setErr(friendly(lang, error));
    setConfirmDel(null); flash(t('deleted')); load();
  };

  return (
    <>
      <div className="panel">
        <h3>{t('addExpense')}</h3>
        <ExpenseForm active={active} me={me} onSubmit={create} submitLabel={t('addExpenseBtn')} name={name} t={t} />
      </div>

      {toast && <p className="toast" role="status">{toast}</p>}
      <p className="label">{t('history')}</p>
      <div className="ticket">
        {expenses.length === 0 && <div className="sub" style={{ textAlign: 'center' }}>{t('noExpenses')}</div>}
        {expenses.map((x) => (
          <div key={x.id} className="exp-row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row"><span className="ell">{x.description.toUpperCase()}</span><span>{eur(Number(x.amount))}</span></div>
              <div className="sub">{t('paidBy')}: {name(x.paid_by).toUpperCase()} · {new Date(x.created_at).toLocaleDateString(locale)}</div>
            </div>
            <button className="more" onClick={() => setMenu(x)} aria-label={t('options', { x: x.description })}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
            </button>
          </div>
        ))}
      </div>

      {menu && (
        <Sheet label={t('options', { x: menu.description })} onClose={() => setMenu(null)}>
          <div>
            <h2 style={{ fontSize: 22, overflowWrap: 'anywhere' }}>{menu.description}</h2>
            <p className="muted mono">{eur(Number(menu.amount))} € · {t('paidBy')}: {name(menu.paid_by)}</p>
          </div>
          <ul className="menu">
            <li><button onClick={() => { setEditing(menu); setMenu(null); }}>{t('edit')}<span aria-hidden="true">›</span></button></li>
            <li><button className="danger" onClick={() => { setConfirmDel(menu); setMenu(null); }}>{t('delete')}<span aria-hidden="true">›</span></button></li>
          </ul>
          <button className="link" onClick={() => setMenu(null)}>{t('cancel')}</button>
        </Sheet>
      )}

      {editing && (
        <Sheet label={t('editExpense')} onClose={() => setEditing(null)}>
          <h2>{t('editExpense')}</h2>
          <ExpenseForm active={active} me={me} initial={editing} onSubmit={update} submitLabel={t('saveChanges')} name={name} t={t} />
          <button className="link" onClick={() => setEditing(null)}>{t('cancel')}</button>
        </Sheet>
      )}

      {confirmDel && (
        <Sheet label={t('delete')} onClose={() => setConfirmDel(null)}>
          <h2 style={{ fontSize: 22 }}>{t('confirmDelExp', { x: confirmDel.description })}</h2>
          <div className="row2">
            <button className="btn ghost" onClick={() => setConfirmDel(null)}>{t('cancel')}</button>
            <button className="btn danger-btn" onClick={remove}>{t('delete')}</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Chores({ id, assigned, name, byId, week, load, setErr, me, t, lang, openProfile }) {
  const [title, setTitle] = useState('');
  const add = async () => {
    if (!title.trim()) return;
    const { error } = await supabase.from('chores').insert({ flat_id: id, title: title.trim() });
    if (error) return setErr(friendly(lang, error));
    setTitle(''); load();
  };
  const toggle = async (c) => {
    await supabase.from('chores').update({ done_week: c.done_week === week ? null : week }).eq('id', c.id);
    load();
  };
  const mineCount = assigned.filter((c) => c.assignee === me?.id && c.done_week !== week).length;
  return (
    <>
      {assigned.length === 0 ? (
        <div className="empty"><span className="mono">{t('noChores')}</span><h2>{t('noChoresT')}</h2><p className="muted">{t('noChoresX')}</p></div>
      ) : (
        <div className="hero">
          <span>{t('yourTurn')}</span>
          <h2 className="big">{t('choresN', { n: mineCount })}</h2>
          <span>{mineCount === 0 ? t('nothingToDo') : t('rotate')}</span>
        </div>
      )}
      <ul className="list">
        {assigned.map((c) => (
          <li key={c.id} className={`task ${c.done_week === week ? 'done' : ''}`}>
            <input type="checkbox" aria-label={t('doneX', { x: c.title })} checked={c.done_week === week} onChange={() => toggle(c)} />
            <span className="t">{c.title}</span>
            <button className="face-btn" onClick={() => openProfile(c.assignee)} aria-label={name(c.assignee)}>
              <Avatar name={name(c.assignee)} url={byId(c.assignee)?.avatar_url} size={28} />
            </button>
          </li>
        ))}
      </ul>
      <div className="panel">
        <label>{t('newChore')}<input placeholder={t('chorePh')} value={title} onChange={(e) => setTitle(e.target.value)} enterKeyHint="done" onKeyDown={(e) => e.key === 'Enter' && add()} /></label>
        <button className="btn" onClick={add}>{t('addChore')}</button>
      </div>
    </>
  );
}
