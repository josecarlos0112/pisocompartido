import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { useI18n } from '../lib/i18n.jsx';
import { friendly, msg } from '../lib/errors.js';
import TopBar from '../components/TopBar.jsx';
import Avatar from '../components/Avatar.jsx';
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

  const load = async () => {
    const [f, m, e, c] = await Promise.all([
      supabase.from('flats').select('*').eq('id', id).single(),
      supabase.from('members').select('*').eq('flat_id', id).order('display_name'),
      supabase.from('expenses').select('*').eq('flat_id', id).order('created_at', { ascending: false }),
      supabase.from('chores').select('*').eq('flat_id', id).order('created_at'),
    ]);
    setFlat(f.data); setMembers(m.data ?? []); setExpenses(e.data ?? []); setChores(c.data ?? []);
  };
  useEffect(() => { load(); }, [id]);

  const byId = (mid) => members.find((m) => m.id === mid);
  const name = (mid) => byId(mid)?.display_name ?? '?';
  const me = members.find((m) => m.user_id === session.user.id);
  const myPhoto = session.user.user_metadata?.avatar_url ?? me?.avatar_url ?? null;
  const week = weekNumber();
  const balances = useMemo(() => {
    try { return computeBalances(members, expenses.map((x) => ({ ...x, amount: Number(x.amount) }))); }
    catch { return {}; }
  }, [members, expenses]);
  const transfers = useMemo(() => settleUp(balances), [balances]);
  const assigned = useMemo(() => rotateChores(chores, members, week), [chores, members, week]);
  const total = round2(expenses.reduce((s, x) => s + Number(x.amount), 0));
  const mine = me ? balances[me.id] ?? 0 : 0;

  const copy = async () => {
    try { await navigator.clipboard.writeText(flat.invite_code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* sin portapapeles */ }
  };

  if (!flat) return <p className="center">{t('loadingFlat')}</p>;
  const ctx = { id, members, me, expenses, name, byId, load, setErr, t, lang, eur };
  return (
    <>
      <TopBar name={me?.display_name ?? ''} photo={myPhoto} back="/" right={
        <button className="code" onClick={copy} aria-label={t('copyCode')}>{copied ? t('copied') : flat.invite_code}</button>
      } />
      <div className="app has-nav" key={tab}>
        <div className="flat-head">
          <h1 style={{ fontSize: 26, minWidth: 0, overflowWrap: 'anywhere' }}>{flat.name}</h1>
          <div className="faces" aria-label={t('members', { n: members.length })}>
            {members.map((m) => <Avatar key={m.id} name={m.display_name} url={m.avatar_url} size={34} className="face" />)}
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
                        <Avatar name={name(tr.from)} url={byId(tr.from)?.avatar_url} size={30} />
                        <span className="arrow" aria-hidden="true">→</span>
                        <Avatar name={name(tr.to)} url={byId(tr.to)?.avatar_url} size={30} />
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
    </>
  );
}

function Expenses({ id, members, me, expenses, name, load, setErr, t, lang, eur }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [split, setSplit] = useState([]);
  const add = async () => {
    setErr('');
    const a = Number(String(amount).replace(',', '.'));
    if (!desc.trim() || !(a > 0)) return setErr(msg(lang, 'amount'));
    const { error } = await supabase.from('expenses').insert({
      flat_id: id, description: desc.trim(), amount: a, paid_by: payer || me?.id, split_between: split,
    });
    if (error) return setErr(friendly(lang, error));
    setDesc(''); setAmount(''); setSplit([]); load();
  };
  const del = async (eid) => { await supabase.from('expenses').delete().eq('id', eid); load(); };
  const toggle = (mid) => setSplit((s) => (s.includes(mid) ? s.filter((x) => x !== mid) : [...s, mid]));
  return (
    <>
      <div className="panel">
        <h3>{t('addExpense')}</h3>
        <label>{t('concept')}<input placeholder={t('conceptPh')} value={desc} onChange={(e) => setDesc(e.target.value)} enterKeyHint="next" /></label>
        <label>{t('amount')}<input inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} className="mono" enterKeyHint="done" /></label>
        <label>{t('paidByL')}
          <select value={payer || me?.id || ''} onChange={(e) => setPayer(e.target.value)}>
            {members.map((m) => <option key={m.id} value={m.id}>{m.display_name}</option>)}
          </select>
        </label>
        <div className="stack">
          <span style={{ fontSize: 13, fontWeight: 500 }}>{t('splitAmong')} <span className="muted">{t('noneAll')}</span></span>
          <div className="chips">
            {members.map((m) => (
              <button key={m.id} className={`chip ${split.includes(m.id) ? 'on' : ''}`} aria-pressed={split.includes(m.id)} onClick={() => toggle(m.id)}>
                <Avatar name={m.display_name} url={m.avatar_url} size={24} />{m.display_name}
              </button>
            ))}
          </div>
        </div>
        <button className="btn" onClick={add}>{t('addExpenseBtn')}</button>
      </div>

      <p className="label">{t('history')}</p>
      <div className="ticket">
        {expenses.length === 0 && <div className="sub" style={{ textAlign: 'center' }}>{t('noExpenses')}</div>}
        {expenses.map((x) => (
          <div key={x.id}>
            <div className="row"><span>{x.description.toUpperCase()}</span>
              <span>{eur(Number(x.amount))}<button className="x" onClick={() => del(x.id)} aria-label={t('del', { x: x.description })}>✕</button></span></div>
            <div className="sub">{t('paidBy')}: {name(x.paid_by).toUpperCase()} · {new Date(x.created_at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'es-ES')}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function Chores({ id, assigned, name, byId, week, load, setErr, me, t, lang }) {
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
            <Avatar name={name(c.assignee)} url={byId(c.assignee)?.avatar_url} size={28} />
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
