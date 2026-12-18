// Backend en memoria SOLO para grabar demos (VITE_DEMO=1). No se usa en producción.
const now = Date.now();
const day = (n) => new Date(now - n * 86400000).toISOString();
const U = { id: 'u-jose', email: 'jose@demo.piso', user_metadata: { name: 'José', avatar_url: '/demo/jose.jpg' } };

const db = {
  flats: [{ id: 'f1', name: 'Ponzano 14', invite_code: 'K7MQ2P', created_at: day(30) }],
  members: [
    { id: 'm1', flat_id: 'f1', user_id: 'u-jose', display_name: 'José', avatar_url: '/demo/jose.jpg', joined_at: day(30), left_at: null },
    { id: 'm2', flat_id: 'f1', user_id: 'u-dmitry', display_name: 'Dmitry', avatar_url: '/demo/dmitry.jpg', joined_at: day(29), left_at: null },
    { id: 'm3', flat_id: 'f1', user_id: 'u-jorge', display_name: 'Jorge', avatar_url: '/demo/jorge.jpg', joined_at: day(28), left_at: null },
  ],
  expenses: [
    { id: 'e1', flat_id: 'f1', description: 'Mercadona', amount: 63.9, paid_by: 'm1', split_between: [], created_at: day(1) },
    { id: 'e2', flat_id: 'f1', description: 'Factura luz', amount: 48.3, paid_by: 'm3', split_between: [], created_at: day(3) },
    { id: 'e3', flat_id: 'f1', description: 'Internet', amount: 30, paid_by: 'm1', split_between: [], created_at: day(5) },
    { id: 'e4', flat_id: 'f1', description: 'Bolsas de basura', amount: 4.95, paid_by: 'm2', split_between: [], created_at: day(6) },
  ],
  chores: [
    { id: 'c1', flat_id: 'f1', title: 'Sacar la basura', done_week: null, created_at: day(20) },
    { id: 'c2', flat_id: 'f1', title: 'Limpiar el baño', done_week: null, created_at: day(20) },
    { id: 'c3', flat_id: 'f1', title: 'Fregar la cocina', done_week: null, created_at: day(20) },
  ],
};
let seq = 100;
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 60));

function query(table) {
  let rows = null, filters = [], order = null, single = false, op = 'select', payload = null;
  const q = {
    select() { return q; }, eq(k, v) { filters.push([k, v]); return q; },
    order(k, o = {}) { order = [k, o.ascending !== false]; return q; },
    single() { single = true; return q; },
    insert(p) { op = 'insert'; payload = p; return q; }, update(p) { op = 'update'; payload = p; return q; },
    delete() { op = 'delete'; return q; },
    then(res, rej) { return run().then(res, rej); },
  };
  async function run() {
    const t = db[table];
    const match = (r) => filters.every(([k, v]) => r[k] === v);
    if (op === 'insert') {
      const r = { id: `x${seq++}`, created_at: new Date().toISOString(), joined_at: new Date().toISOString(), split_between: [], ...payload };
      t.push(r); return wait({ data: single ? r : [r], error: null });
    }
    if (op === 'update') { t.filter(match).forEach((r) => Object.assign(r, payload)); return wait({ data: null, error: null }); }
    if (op === 'delete') { db[table] = t.filter((r) => !match(r)); return wait({ data: null, error: null }); }
    rows = t.filter(match).map((r) => ({ ...r }));
    if (order) rows.sort((a, b) => (a[order[0]] > b[order[0]] ? 1 : -1) * (order[1] ? 1 : -1));
    return wait({ data: single ? rows[0] ?? null : rows, error: null });
  }
  return q;
}

const listeners = [];
let session = { user: U };
export const supabase = {
  from: query,
  rpc: async () => ({ data: 'f1', error: null }),
  storage: { from: () => ({ upload: async () => ({ error: null }), remove: async () => ({ error: null }), getPublicUrl: () => ({ data: { publicUrl: '/demo/jose.jpg' } }) }) },
  auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: (fn) => { listeners.push(fn); return { data: { subscription: { unsubscribe() {} } } }; },
    signInWithPassword: async () => { session = { user: U }; listeners.forEach((f) => f('SIGNED_IN', session)); return { data: session, error: null }; },
    signUp: async () => ({ data: { user: U }, error: null }),
    signOut: async () => { session = null; listeners.forEach((f) => f('SIGNED_OUT', null)); return { error: null }; },
    updateUser: async ({ data }) => { if (data) Object.assign(U.user_metadata, data); session = { user: { ...U } }; listeners.forEach((f) => f('USER_UPDATED', session)); return { data: { user: U }, error: null }; },
  },
};
