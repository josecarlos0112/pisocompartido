import { describe, it, expect } from 'vitest';
import { computeBalances, settleUp, rotateChores, inviteCode } from '../src/lib/balances.js';

const M = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('computeBalances', () => {
  it('reparte a partes iguales entre todos si no se indica', () => {
    const b = computeBalances(M, [{ amount: 30, paid_by: 'a' }]);
    expect(b).toEqual({ a: 20, b: -10, c: -10 });
  });
  it('respeta split_between parcial', () => {
    const b = computeBalances(M, [{ amount: 10, paid_by: 'a', split_between: ['a', 'b'] }]);
    expect(b).toEqual({ a: 5, b: -5, c: 0 });
  });
  it('la suma de saldos es 0', () => {
    const b = computeBalances(M, [
      { amount: 10, paid_by: 'a' }, { amount: 7.5, paid_by: 'b' }, { amount: 3.33, paid_by: 'c' },
    ]);
    expect(Math.abs(Object.values(b).reduce((x, y) => x + y, 0))).toBeLessThan(0.02);
  });
  it('rechaza importes no positivos', () => {
    expect(() => computeBalances(M, [{ amount: 0, paid_by: 'a' }])).toThrow();
  });
});

describe('settleUp', () => {
  it('genera transferencias que saldan las deudas', () => {
    const t = settleUp({ a: 20, b: -10, c: -10 });
    expect(t).toEqual([
      { from: 'b', to: 'a', amount: 10 },
      { from: 'c', to: 'a', amount: 10 },
    ]);
  });
  it('sin deudas → sin transferencias', () => {
    expect(settleUp({ a: 0, b: 0 })).toEqual([]);
  });
});

describe('rotateChores', () => {
  it('rota la asignación cada semana', () => {
    const ch = [{ id: 1 }, { id: 2 }];
    expect(rotateChores(ch, M, 0).map((c) => c.assignee)).toEqual(['a', 'b']);
    expect(rotateChores(ch, M, 1).map((c) => c.assignee)).toEqual(['b', 'c']);
  });
});

describe('inviteCode', () => {
  it('tiene 6 caracteres válidos', () => {
    expect(inviteCode()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  });
});
