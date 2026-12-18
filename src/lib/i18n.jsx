import { createContext, useContext, useState } from 'react';

const ES = {
  tagline: 'cuentas claras, piso en paz',
  loading: 'cargando…', loadingFlat: 'cargando piso…', loadingFlats: 'cargando pisos…',
  // onboarding
  skip: 'Saltar', next: 'Siguiente', start: 'Empezar', step: 'Paso {n} de {t}', goStep: 'Ir al paso {n}',
  ob1k: 'Apunta', ob1t: 'Cada gasto, en 10 segundos.', ob1x: 'Quien paga lo apunta. Se reparte entre todos o solo entre quienes elijas.',
  ob2k: 'Cuadra', ob2t: 'Las mínimas transferencias.', ob2x: 'Calculamos quién debe a quién y cómo quedar en paz con el menor número de Bizums.',
  ob3k: 'Turnos', ob3t: 'Las tareas rotan solas.', ob3x: 'Cada lunes cambia a quién le toca. Nadie tiene que acordarse ni discutirlo.',
  allSquare: '✓ todo cuadrado',
  // login
  heroTitle: 'Cuentas claras, piso en paz.', heroSub: 'Gastos y tareas del piso, sin discusiones.',
  email: 'Email', password: 'Contraseña', pwdHint: 'mín. 6 caracteres',
  signIn: 'Entrar', signUp: 'Crear cuenta', show: 'Mostrar', hide: 'Ocultar',
  showPwd: 'Mostrar contraseña', hidePwd: 'Ocultar contraseña', privacy: 'Política de privacidad',
  // home
  hello: 'Hola,', firstThing: 'Antes de nada', whatName: '¿Cómo te llamas?', nameSeen: 'Así te verán tus compañeros de piso.',
  yourName: 'Tu nombre', namePh: 'Ej. José', continue: 'Continuar',
  startHere: 'Empieza aquí', startHereT: 'Crea tu piso o únete al de tus compañeros.',
  myFlats: 'Mis pisos', createFlat: 'Crear piso', joinCode: 'Unirme con código', joinFlat: 'Unirme a un piso',
  flatName: 'Nombre del piso', flatNamePh: 'Ej. Ponzano 14', createEnter: 'Crear y entrar',
  inviteCode: 'Código de invitación', join: 'Unirme', cancel: 'Cancelar',
  // flat
  balance: 'Balance', expenses: 'Gastos', chores: 'Tareas', expense: 'Gasto',
  owedYou: 'Te deben', youOwe: 'Debes', even: 'Estás en paz',
  nothingPending: 'Nada pendiente en el piso', transfersN: '{n} transferencia(s) para cuadrar todo',
  ticketHead: '*** CUENTAS DE {m} ***', noExpenses: 'sin gastos todavía', paidBy: 'pagó', total: 'TOTAL',
  settle: 'Para quedar en paz', allGood: 'Todo cuadrado.', members: '{n} miembros',
  copyCode: 'Copiar código de invitación', copied: 'COPIADO', back: 'Volver', account: 'Mi cuenta', sections: 'Secciones',
  addExpense: 'Apuntar gasto', concept: 'Concepto', conceptPh: 'Compra Mercadona', amount: 'Importe (€)',
  paidByL: 'Pagado por', splitAmong: 'Entre quién se reparte', noneAll: '(ninguno = todos)', addExpenseBtn: 'Añadir gasto',
  history: 'Historial', del: 'Borrar {x}',
  noChores: '0 TAREAS', noChoresT: 'Aún no hay turnos.', noChoresX: 'Añade las tareas del piso y se repartirán solas cada lunes.',
  yourTurn: 'Esta semana te toca', choresN: '{n} tarea(s)', nothingToDo: 'Nada pendiente. Bien.', rotate: 'Los turnos rotan solos cada lunes.',
  newChore: 'Nueva tarea', chorePh: 'Sacar la basura', addChore: 'Añadir tarea', doneX: 'Hecha: {x}',
  // account
  noName: 'Sin nombre', profile: 'Perfil', nameInfo: 'Es como te ven tus compañeros en todos tus pisos.', saveName: 'Guardar nombre',
  nameSaved: 'Nombre actualizado en todos tus pisos', security: 'Seguridad', newPwd: 'Nueva contraseña', changePwd: 'Cambiar contraseña',
  pwdChanged: 'Contraseña cambiada', app: 'App', language: 'Idioma', replay: 'Ver la presentación otra vez', logout: 'Cerrar sesión',
  photo: 'Foto de perfil', changePhoto: 'Cambiar foto', addPhoto: 'Añadir foto', removePhoto: 'Quitar foto', uploading: 'Subiendo…',
  photoSaved: 'Foto actualizada', photoRemoved: 'Foto eliminada',
  credits: 'Créditos', creditsX: 'Proyecto Capstone · Grado en Ingeniería Informática · Universidad Alfonso X el Sabio · 2026/27',
  // privacy
  privacyTitle: 'Política de privacidad', updated: 'Última actualización: diciembre de 2026',
  // v0.5
  formerMate: 'Compañero {n}', formerTag: 'Ya no está', options: 'Opciones de {x}', edit: 'Editar', delete: 'Eliminar',
  editExpense: 'Editar gasto', saveChanges: 'Guardar cambios', confirmDelExp: '¿Eliminar «{x}»? Los saldos se recalcularán.',
  deleted: 'Eliminado', saved: 'Guardado',
  memberSince: 'En el piso desde {d}', paidTotal: 'Ha pagado', balanceIn: 'Saldo en el piso', expensesN: '{n} gasto(s)',
  choresWeek: 'Tareas esta semana', none: 'Ninguna', you: 'Tú', viewPhoto: 'Ver foto de {x}', close: 'Cerrar',
  formerInfo: 'Esta persona eliminó su cuenta. Sus gastos se conservan para que las cuentas cuadren, y ya no entra en los turnos.',
  danger: 'Zona peligrosa', deleteAccount: 'Eliminar mi cuenta',
  delIntro: 'Esto no se puede deshacer. Antes de seguir, revisa lo que pasará:',
  delP1: 'Se borran tu cuenta, tu email y tu foto.',
  delP2: 'En los pisos con más gente, tus gastos se conservan y aparecerás como «Compañero N».',
  delP3: 'Los pisos donde estás solo se eliminan.',
  delDebts: 'Tienes cuentas pendientes:', youOweIn: 'Debes {a} en {f}', owedIn: 'Te deben {a} en {f}',
  delSettleFirst: 'Lo ideal es saldarlas antes. Si sigues, el saldo quedará a nombre del excompañero.',
  typeToConfirm: 'Escribe {w} para confirmar', confirmWord: 'ELIMINAR', deleteForever: 'Eliminar definitivamente',
  deleting: 'Eliminando…',
};

const EN = {
  tagline: 'clear accounts, peaceful flat',
  loading: 'loading…', loadingFlat: 'loading flat…', loadingFlats: 'loading flats…',
  skip: 'Skip', next: 'Next', start: 'Get started', step: 'Step {n} of {t}', goStep: 'Go to step {n}',
  ob1k: 'Log it', ob1t: 'Every expense, in 10 seconds.', ob1x: 'Whoever pays logs it. Split it with everyone or just the people you pick.',
  ob2k: 'Settle', ob2t: 'The fewest transfers.', ob2x: 'We work out who owes whom and how to settle up with as few payments as possible.',
  ob3k: 'Rota', ob3t: 'Chores rotate on their own.', ob3x: 'Every Monday the rota moves on. Nobody has to remember or argue about it.',
  allSquare: '✓ all square',
  heroTitle: 'Clear accounts, peaceful flat.', heroSub: 'Shared bills and chores, minus the arguments.',
  email: 'Email', password: 'Password', pwdHint: 'min. 6 characters',
  signIn: 'Sign in', signUp: 'Create account', show: 'Show', hide: 'Hide',
  showPwd: 'Show password', hidePwd: 'Hide password', privacy: 'Privacy policy',
  hello: 'Hi,', firstThing: 'First things first', whatName: "What's your name?", nameSeen: "It's how your flatmates will see you.",
  yourName: 'Your name', namePh: 'e.g. Alex', continue: 'Continue',
  startHere: 'Start here', startHereT: 'Create your flat or join your flatmates.',
  myFlats: 'My flats', createFlat: 'Create flat', joinCode: 'Join with a code', joinFlat: 'Join a flat',
  flatName: 'Flat name', flatNamePh: 'e.g. 14 Baker St', createEnter: 'Create and open',
  inviteCode: 'Invite code', join: 'Join', cancel: 'Cancel',
  balance: 'Balance', expenses: 'Expenses', chores: 'Chores', expense: 'Expense',
  owedYou: "You're owed", youOwe: 'You owe', even: "You're all square",
  nothingPending: 'Nothing pending in the flat', transfersN: '{n} transfer(s) to settle everything',
  ticketHead: '*** {m} ACCOUNTS ***', noExpenses: 'no expenses yet', paidBy: 'paid', total: 'TOTAL',
  settle: 'To settle up', allGood: 'All square.', members: '{n} members',
  copyCode: 'Copy invite code', copied: 'COPIED', back: 'Back', account: 'My account', sections: 'Sections',
  addExpense: 'Add expense', concept: 'What for', conceptPh: 'Grocery shop', amount: 'Amount (€)',
  paidByL: 'Paid by', splitAmong: 'Split between', noneAll: '(none = everyone)', addExpenseBtn: 'Add expense',
  history: 'History', del: 'Delete {x}',
  noChores: '0 CHORES', noChoresT: 'No rota yet.', noChoresX: 'Add the flat chores and they will be shared out every Monday.',
  yourTurn: 'Your turn this week', choresN: '{n} chore(s)', nothingToDo: 'Nothing pending. Nice.', rotate: 'The rota moves on every Monday.',
  newChore: 'New chore', chorePh: 'Take out the bins', addChore: 'Add chore', doneX: 'Done: {x}',
  noName: 'No name', profile: 'Profile', nameInfo: 'This is how your flatmates see you in all your flats.', saveName: 'Save name',
  nameSaved: 'Name updated in all your flats', security: 'Security', newPwd: 'New password', changePwd: 'Change password',
  pwdChanged: 'Password changed', app: 'App', language: 'Language', replay: 'Watch the intro again', logout: 'Sign out',
  photo: 'Profile photo', changePhoto: 'Change photo', addPhoto: 'Add photo', removePhoto: 'Remove photo', uploading: 'Uploading…',
  photoSaved: 'Photo updated', photoRemoved: 'Photo removed',
  credits: 'Credits', creditsX: 'Capstone Project · BSc Computer Engineering · Universidad Alfonso X el Sabio · 2026/27',
  privacyTitle: 'Privacy policy', updated: 'Last updated: December 2026',
  formerMate: 'Flatmate {n}', formerTag: 'Left', options: 'Options for {x}', edit: 'Edit', delete: 'Delete',
  editExpense: 'Edit expense', saveChanges: 'Save changes', confirmDelExp: 'Delete “{x}”? Balances will be recalculated.',
  deleted: 'Deleted', saved: 'Saved',
  memberSince: 'In the flat since {d}', paidTotal: 'Has paid', balanceIn: 'Balance in this flat', expensesN: '{n} expense(s)',
  choresWeek: 'Chores this week', none: 'None', you: 'You', viewPhoto: "View {x}'s photo", close: 'Close',
  formerInfo: 'This person deleted their account. Their expenses are kept so balances still add up, and they are out of the rota.',
  danger: 'Danger zone', deleteAccount: 'Delete my account',
  delIntro: "This can't be undone. Before you continue, here's what will happen:",
  delP1: 'Your account, email and photo are deleted.',
  delP2: 'In flats with other people, your expenses are kept and you will show as “Flatmate N”.',
  delP3: 'Flats where you are the only member are deleted.',
  delDebts: 'You have pending balances:', youOweIn: 'You owe {a} in {f}', owedIn: "You're owed {a} in {f}",
  delSettleFirst: 'Ideally settle them first. If you continue, the balance stays under the former flatmate.',
  typeToConfirm: 'Type {w} to confirm', confirmWord: 'DELETE', deleteForever: 'Delete permanently',
  deleting: 'Deleting…',
};

export const DICTS = { es: ES, en: EN };
const KEY = 'pc_lang';

const initial = () => {
  try { const s = localStorage.getItem(KEY); if (s === 'es' || s === 'en') return s; } catch { /* sin almacenamiento */ }
  return (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
};

const Ctx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initial);
  const setLang = (l) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* sin almacenamiento */ }
    document.documentElement.lang = l;
  };
  const t = (k, vars = {}) => {
    let s = DICTS[lang][k] ?? DICTS.es[k] ?? k;
    for (const [v, val] of Object.entries(vars)) s = s.replaceAll(`{${v}}`, val);
    if ('n' in vars) s = s.replace(/\((s)\)/g, Number(vars.n) === 1 ? '' : '$1');
    return s;
  };
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);

export function LangSwitch({ compact }) {
  const { lang, setLang } = useI18n();
  return (
    <div className={`langs ${compact ? 'compact' : ''}`} role="group" aria-label="Idioma / Language">
      {['es', 'en'].map((l) => (
        <button key={l} className={lang === l ? 'on' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
