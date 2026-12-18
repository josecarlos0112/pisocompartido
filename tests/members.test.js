import { describe, it, expect } from 'vitest';
import { memberLabel, memberStats, isFormer } from '../src/lib/members.js';
import { rotateChores } from '../src/lib/balances.js';

const t = (k, v) => (k === 'formerMate' ? `Compañero ${v.n}` : k);

describe('excompañeros (cuenta eliminada)', () => {
  it('un miembro anonimizado se muestra como "Compañero N"', () => {
    expect(memberLabel({ display_name: '#3', left_at: '2026-12-18' }, t)).toBe('Compañero 3');
  });
  it('un miembro activo conserva su nombre', () => {
    expect(memberLabel({ display_name: 'Jorge', left_at: null }, t)).toBe('Jorge');
    expect(isFormer({ left_at: null })).toBe(false);
  });
  it('los excompañeros no entran en la rotación de tareas', () => {
    const members = [{ id: 'a' }, { id: 'b', left_at: 'x' }, { id: 'c' }];
    const active = members.filter((m) => !isFormer(m));
    const res = rotateChores([{ id: 1 }, { id: 2 }, { id: 3 }], active, 0).map((c) => c.assignee);
    expect(res).not.toContain('b');
  });
});

describe('memberStats (perfil)', () => {
  it('suma lo pagado y cuenta gastos', () => {
    const ex = [{ paid_by: 'a', amount: '10.50' }, { paid_by: 'a', amount: 4.5 }, { paid_by: 'b', amount: 7 }];
    expect(memberStats('a', ex)).toEqual({ count: 2, total: 15 });
  });
});
