// Lógica pura de reparto de gastos (sin dependencias → fácil de testear)

/** Redondea a céntimos */
export const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Calcula el saldo neto de cada miembro.
 * expenses: [{ amount, paid_by, split_between: [memberId,...] }]
 * Saldo > 0 → le deben dinero. Saldo < 0 → debe dinero.
 */
export function computeBalances(members, expenses) {
  const bal = Object.fromEntries(members.map((m) => [m.id, 0]));
  for (const e of expenses) {
    const parts = e.split_between?.length ? e.split_between : members.map((m) => m.id);
    if (!(e.amount > 0)) throw new Error('El importe debe ser positivo');
    const share = e.amount / parts.length;
    bal[e.paid_by] = (bal[e.paid_by] ?? 0) + e.amount;
    for (const p of parts) bal[p] = (bal[p] ?? 0) - share;
  }
  for (const k in bal) bal[k] = round2(bal[k]);
  return bal;
}

/**
 * Minimiza transferencias: algoritmo voraz deudor mayor ↔ acreedor mayor.
 * Devuelve [{ from, to, amount }]
 */
export function settleUp(balances) {
  const debtors = [], creditors = [];
  for (const [id, v] of Object.entries(balances)) {
    if (v < -0.005) debtors.push({ id, v: -v });
    else if (v > 0.005) creditors.push({ id, v });
  }
  debtors.sort((a, b) => b.v - a.v);
  creditors.sort((a, b) => b.v - a.v);
  const out = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = round2(Math.min(debtors[i].v, creditors[j].v));
    if (amt > 0) out.push({ from: debtors[i].id, to: creditors[j].id, amount: amt });
    debtors[i].v = round2(debtors[i].v - amt);
    creditors[j].v = round2(creditors[j].v - amt);
    if (debtors[i].v <= 0.005) i++;
    if (creditors[j].v <= 0.005) j++;
  }
  return out;
}

/** Asigna tareas en rotación semanal: semana N → miembro (índice tarea + N) % n */
export function rotateChores(chores, members, week) {
  if (!members.length) return [];
  return chores.map((c, idx) => ({
    ...c,
    assignee: members[(idx + week) % members.length].id,
  }));
}

/** Número de semana ISO-ish desde epoch (estable para la rotación) */
export const weekNumber = (date = new Date()) =>
  Math.floor((date.getTime() / 86400000 + 3) / 7);

/** Código de invitación de 6 caracteres sin ambiguos (0/O, 1/I) */
export function inviteCode(rand = Math.random) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => abc[Math.floor(rand() * abc.length)]).join('');
}
