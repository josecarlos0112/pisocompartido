import { describe, it, expect } from 'vitest';
import { friendly, isEmail } from '../src/lib/errors.js';

describe('friendly (mensajes de error)', () => {
  it('traduce "Anonymous sign-ins are disabled" a un mensaje claro', () => {
    expect(friendly('es', { message: 'Anonymous sign-ins are disabled' })).toMatch(/email/i);
  });
  it('credenciales incorrectas en ES y EN', () => {
    expect(friendly('es', 'Invalid login credentials')).toMatch(/incorrectos/);
    expect(friendly('en', 'Invalid login credentials')).toMatch(/Wrong email/);
  });
  it('código de piso inexistente', () => {
    expect(friendly('es', 'Codigo no valido')).toMatch(/código no existe/);
  });
  it('error desconocido → mensaje genérico, nunca el texto técnico', () => {
    const m = friendly('es', 'PGRST116 something weird');
    expect(m).not.toMatch(/PGRST/);
  });
});

describe('isEmail', () => {
  it('valida formatos', () => {
    expect(isEmail('ana@gmail.com')).toBe(true);
    expect(isEmail('ana@gmail')).toBe(false);
    expect(isEmail('')).toBe(false);
  });
});
