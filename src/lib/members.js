// Utilidades de miembros: nombre visible (incluidos excompañeros) y estadísticas.
export const isFormer = (m) => !!m?.left_at;

export const memberLabel = (m, t) => {
  if (!m) return '?';
  if (isFormer(m)) return t('formerMate', { n: String(m.display_name).replace(/^#/, '') });
  return m.display_name;
};

export function memberStats(memberId, expenses) {
  const paid = expenses.filter((e) => e.paid_by === memberId);
  return { count: paid.length, total: Math.round(paid.reduce((s, e) => s + Number(e.amount), 0) * 100) / 100 };
}
