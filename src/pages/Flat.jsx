import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase.js';
import { computeBalances, settleUp, rotateChores, weekNumber } from '../lib/balances.js';

const eur = (n) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

export default function Flat({ session }) {
  const { id } = useParams();
  const [tab, setTab] = useState('gastos');
  const [flat, setFlat] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [chores, setChores] = useState([]);
  const [err, setErr] = useState('');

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

  if (!flat) return <p className="center">Cargando piso…</p>;
  return (
    <div>
      <div className="card">
        <h1>{flat.name}</h1>
        <p className="muted">Código para invitar: <span className="tag">{flat.invite_code}</span> ·
          {' '}{members.length} miembros: {members.map((m) => m.display_name).join(', ')}</p>
        <nav className="tabs">
          {['gastos', 'balance', 'tareas'].map((t) => (
            <button key={t} className={tab === t ? 'active' : 'ghost'} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </nav>
      </div>
      {err && <p className="error">{err}</p>}
      {tab === 'gastos' && <Expenses {...{ id, members, me, expenses, name, load, setErr }} />}
      {tab === 'balance' && (
        <div className="grid">
          <section className="card">
            <h2>Saldos</h2>
            <ul className="list">
              {members.map((m) => (
                <li key={m.id}>{m.display_name}
                  <b className={balances[m.id] >= 0 ? 'pos' : 'neg'}>{eur(balances[m.id] ?? 0)}</b></li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2>Cómo saldar cuentas</h2>
            {transfers.length === 0 ? <p className="muted">Todo cuadrado 🎉</p> : (
              <ul className="list" data-testid="transfers">
                {transfers.map((t, i) => (
                  <li key={i}>{name(t.from)} → {name(t.to)} <b>{eur(t.amount)}</b></li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
      {tab === 'tareas' && <Chores {...{ id, assigned, name, week, load, setErr }} />}
    </div>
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
    <div className="grid">
      <section className="card">
        <h2>Nuevo gasto</h2>
        <input placeholder="Descripción (ej. Compra Mercadona)" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <input placeholder="Importe €" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <label>Pagado por
          <select value={payer || me?.id || ''} onChange={(e) => setPayer(e.target.value)}>
            {members.map((m) => <option key={m.id} value={m.id}>{m.display_name}</option>)}
          </select>
        </label>
        <p className="muted">Repartir entre (vacío = todos):</p>
        <div className="chips">
          {members.map((m) => (
            <button key={m.id} className={split.includes(m.id) ? 'active' : 'ghost'}
              onClick={() => toggle(m.id)}>{m.display_name}</button>
          ))}
        </div>
        <button onClick={add}>Añadir gasto</button>
      </section>
      <section className="card">
        <h2>Historial</h2>
        {expenses.length === 0 && <p className="muted">Sin gastos todavía.</p>}
        <ul className="list">
          {expenses.map((x) => (
            <li key={x.id}>
              <span>{x.description}<br /><small className="muted">pagó {name(x.paid_by)}</small></span>
              <span><b>{eur(Number(x.amount))}</b>
                <button className="link" onClick={() => del(x.id)} title="Borrar">✕</button></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Chores({ id, assigned, name, week, load, setErr }) {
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
  return (
    <div className="grid">
      <section className="card">
        <h2>Tareas de esta semana</h2>
        <p className="muted">Se rotan automáticamente cada lunes.</p>
        <ul className="list">
          {assigned.map((c) => (
            <li key={c.id}>
              <label className="check">
                <input type="checkbox" checked={c.done_week === week} onChange={() => toggle(c)} />
                <span className={c.done_week === week ? 'done' : ''}>{c.title}</span>
              </label>
              <span className="tag">{name(c.assignee)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Nueva tarea</h2>
        <input placeholder="Ej. Sacar la basura" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button onClick={add}>Añadir tarea</button>
      </section>
    </div>
  );
}
