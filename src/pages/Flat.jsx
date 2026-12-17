import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import TopBar from '../components/TopBar.jsx';
import { supabase } from '../lib/supabase.js';
import { IconBalance, IconReceipt, IconBroom, IconPlus } from '../components/Icons.jsx';
import { computeBalances, settleUp, rotateChores, weekNumber, round2 } from '../lib/balances.js';

const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MONTH = new Date().toLocaleString('es-ES', { month: 'long' }).toUpperCase();

export default function Flat({ session }) {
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

  const name = (mid) => members.find((m) => m.id === mid)?.display_name ?? '?';
  const me = members.find((m) => m.user_id === session.user.id);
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

  if (!flat) return <p className="center">cargando piso…</p>;
  return (
    <>
    <TopBar name={me?.display_name ?? ''} back="/" right={
      <button className="code" onClick={copy} aria-label="Copiar código de invitación">{copied ? 'COPIADO' : flat.invite_code}</button>
    } />
    <div className="app has-nav" key={tab}>
      <div className="flat-head">
        <h1 style={{ fontSize: 26 }}>{flat.name}</h1>
        <div className="faces" aria-label={`${members.length} miembros`}>
          {members.map((m) => <span key={m.id} className="face" title={m.display_name}>{m.display_name.slice(0, 1).toUpperCase()}</span>)}
        </div>
      </div>
      {err && <p className="error">{err}</p>}

      {tab === 'balance' && (
        <>
          <div className={`hero ${mine < 0 ? 'neg' : ''}`}>
            <span>{mine > 0 ? 'Te deben' : mine < 0 ? 'Debes' : 'Estás en paz'}</span>
            <h1 className="big">{eur(Math.abs(mine))} €</h1>
            <span>{transfers.length === 0 ? 'Nada pendiente en el piso' : `${transfers.length} transferencia${transfers.length > 1 ? 's' : ''} para cuadrar todo`}</span>
          </div>

          <div className="ticket" data-testid="ticket">
            <div className="head">*** CUENTAS DE {MONTH} ***</div>
            <hr />
            {expenses.length === 0 && <div className="sub" style={{ textAlign: 'center' }}>sin gastos todavía</div>}
            {expenses.slice(0, 6).map((x) => (
              <div key={x.id}>
                <div className="row"><span>{x.description.toUpperCase()}</span><span>{eur(Number(x.amount))}</span></div>
                <div className="sub">pagó: {name(x.paid_by).toUpperCase()} · ÷{x.split_between?.length || members.length}</div>
              </div>
            ))}
            <hr />
            <div className="row total"><span>TOTAL</span><span>{eur(total)} €</span></div>
          </div>

          <div className="stack" style={{ marginTop: 8 }}>
            <p className="label">Para quedar en paz</p>
            {transfers.length === 0 ? <p className="muted">Todo cuadrado.</p> : (
              <ul className="list" data-testid="transfers">
                {transfers.map((t, i) => (
                  <li key={i} className="card"><span>{name(t.from)} → {name(t.to)}</span><b>{eur(t.amount)} €</b></li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {tab === 'gastos' && <Expenses {...{ id, members, me, expenses, name, load, setErr }} />}
      {tab === 'tareas' && <Chores {...{ id, assigned, name, week, load, setErr, me }} />}

      <nav className="nav" aria-label="Secciones">
        {[['balance', 'Balance', IconBalance], ['gastos', 'Gastos', IconReceipt], ['tareas', 'Tareas', IconBroom]].map(([k, l, I]) => (
          <button key={k} className={`tab ${tab === k ? 'on' : ''}`} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}><I /><span>{l}</span></button>
        ))}
        <button className="add" onClick={() => setTab('gastos')}><IconPlus />Gasto</button>
      </nav>
    </div>
    </>
  );
}

function Expenses({ id, members, me, expenses, name, load, setErr }) {
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [payer, setPayer] = useState('');
  const [split, setSplit] = useState([]);
  const add = async () => {
    setErr('');
    const a = Number(String(amount).replace(',', '.'));
    if (!desc || !(a > 0)) return setErr('Descripción e importe positivo obligatorios');
    const { error } = await supabase.from('expenses').insert({
      flat_id: id, description: desc, amount: a, paid_by: payer || me?.id, split_between: split,
    });
    if (error) return setErr(error.message);
    setDesc(''); setAmount(''); setSplit([]); load();
  };
  const del = async (eid) => { await supabase.from('expenses').delete().eq('id', eid); load(); };
  const toggle = (mid) => setSplit((s) => (s.includes(mid) ? s.filter((x) => x !== mid) : [...s, mid]));
  return (
    <>
      <div className="panel">
        <h3>Apuntar gasto</h3>
        <label>Concepto<input placeholder="Compra Mercadona" value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
        <label>Importe (€)<input inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)} style={{ fontFamily: 'var(--mono)' }} /></label>
        <label>Pagado por
          <select value={payer || me?.id || ''} onChange={(e) => setPayer(e.target.value)}>
            {members.map((m) => <option key={m.id} value={m.id}>{m.display_name}</option>)}
          </select>
        </label>
        <div className="stack">
          <span style={{ fontSize: 13, fontWeight: 500 }}>Entre quién se reparte <span className="muted">(ninguno = todos)</span></span>
          <div className="chips">
            {members.map((m) => (
              <button key={m.id} className={`chip ${split.includes(m.id) ? 'on' : ''}`} onClick={() => toggle(m.id)}>{m.display_name}</button>
            ))}
          </div>
        </div>
        <button className="btn" onClick={add}>Añadir gasto</button>
      </div>

      <p className="label">Historial</p>
      <div className="ticket">
        {expenses.length === 0 && <div className="sub" style={{ textAlign: 'center' }}>sin gastos todavía</div>}
        {expenses.map((x) => (
          <div key={x.id}>
            <div className="row"><span>{x.description.toUpperCase()}</span>
              <span>{eur(Number(x.amount))}<button className="x" onClick={() => del(x.id)} aria-label={`Borrar ${x.description}`}>✕</button></span></div>
            <div className="sub">pagó: {name(x.paid_by).toUpperCase()} · {new Date(x.created_at).toLocaleDateString('es-ES')}</div>
          </div>
        ))}
      </div>
    </>
  );
}

function Chores({ id, assigned, name, week, load, setErr, me }) {
  const [title, setTitle] = useState('');
  const add = async () => {
    if (!title) return;
    const { error } = await supabase.from('chores').insert({ flat_id: id, title });
    if (error) return setErr(error.message);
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
        <div className="empty"><span className="mono">0 TAREAS</span><h2>Aún no hay turnos.</h2><p className="muted">Añade las tareas del piso y se repartirán solas cada lunes.</p></div>
      ) : (
      <div className="hero">
        <span>Esta semana te toca</span>
        <h1 className="big">{mineCount} tarea{mineCount === 1 ? '' : 's'}</h1>
        <span>{mineCount === 0 ? 'Nada pendiente. Bien.' : 'Los turnos rotan solos cada lunes.'}</span>
      </div>
      )}
      <ul className="list">
        {assigned.map((c) => (
          <li key={c.id} className={`task ${c.done_week === week ? 'done' : ''}`}>
            <input type="checkbox" aria-label={`Hecha: ${c.title}`} checked={c.done_week === week} onChange={() => toggle(c)} />
            <span className="t">{c.title}</span>
            <span className="who">{name(c.assignee).toUpperCase()}</span>
          </li>
        ))}
      </ul>
      <div className="panel">
        <label>Nueva tarea<input placeholder="Sacar la basura" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <button className="btn" onClick={add}>Añadir tarea</button>
      </div>
    </>
  );
}
