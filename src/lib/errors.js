// Traduce errores técnicos (Supabase, red, validación) a mensajes claros y accionables.
const M = {
  es: {
    emailEmpty: 'Escribe tu email para continuar.',
    emailBad: 'Ese email no parece válido. Revisa que tenga @ y un dominio (ej. nombre@gmail.com).',
    pwdEmpty: 'Escribe tu contraseña.',
    pwdShort: 'La contraseña debe tener al menos 6 caracteres.',
    badLogin: 'Email o contraseña incorrectos. Revísalos o pulsa «Crear cuenta» si aún no tienes una.',
    exists: 'Ya hay una cuenta con ese email. Pulsa «Entrar» en lugar de «Crear cuenta».',
    notConfirmed: 'Tienes que confirmar tu email antes de entrar. Revisa tu bandeja de entrada.',
    rate: 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.',
    network: 'No hay conexión. Comprueba tu internet y vuelve a intentarlo.',
    samePwd: 'La nueva contraseña debe ser distinta de la actual.',
    weakPwd: 'Esa contraseña es demasiado débil. Usa al menos 6 caracteres mezclando letras y números.',
    badCode: 'Ese código no existe. Comprueba las 6 letras con quien te invitó.',
    codeLen: 'El código tiene 6 caracteres.',
    flatName: 'Ponle un nombre al piso.',
    nameEmpty: 'El nombre no puede estar vacío.',
    amount: 'Escribe un concepto y un importe mayor que 0.',
    imgType: 'Elige una imagen (JPG, PNG o HEIC).',
    imgBig: 'La imagen es demasiado grande. Prueba con otra de menos de 10 MB.',
    perm: 'No tienes permiso para hacer eso en este piso.',
    generic: 'Algo ha fallado. Vuelve a intentarlo en unos segundos.',
  },
  en: {
    emailEmpty: 'Enter your email to continue.',
    emailBad: "That email doesn't look right. Check it has an @ and a domain (e.g. name@gmail.com).",
    pwdEmpty: 'Enter your password.',
    pwdShort: 'Your password needs at least 6 characters.',
    badLogin: "Wrong email or password. Check them, or tap 'Create account' if you don't have one yet.",
    exists: "There's already an account with that email. Tap 'Sign in' instead.",
    notConfirmed: 'Please confirm your email before signing in. Check your inbox.',
    rate: 'Too many attempts. Wait a minute and try again.',
    network: 'No connection. Check your internet and try again.',
    samePwd: 'Your new password must be different from the current one.',
    weakPwd: 'That password is too weak. Use at least 6 characters with letters and numbers.',
    badCode: "That code doesn't exist. Double-check the 6 characters with whoever invited you.",
    codeLen: 'The code has 6 characters.',
    flatName: 'Give your flat a name.',
    nameEmpty: "Name can't be empty.",
    amount: 'Enter a description and an amount above 0.',
    imgType: 'Pick an image (JPG, PNG or HEIC).',
    imgBig: 'That image is too large. Try one under 10 MB.',
    perm: "You don't have permission to do that in this flat.",
    generic: 'Something went wrong. Try again in a few seconds.',
  },
};

export const msg = (lang, key) => (M[lang] ?? M.es)[key] ?? M.es[key];

const RULES = [
  [/anonymous sign-ins are disabled|missing email/i, 'emailEmpty'],
  [/invalid email|unable to validate email|email address .* is invalid/i, 'emailBad'],
  [/invalid login credentials/i, 'badLogin'],
  [/already registered|already been registered|user already exists/i, 'exists'],
  [/email not confirmed/i, 'notConfirmed'],
  [/rate limit|too many requests|security purposes/i, 'rate'],
  [/failed to fetch|networkerror|network request failed|load failed/i, 'network'],
  [/should be different from the old password/i, 'samePwd'],
  [/weak password|password should contain/i, 'weakPwd'],
  [/password should be at least/i, 'pwdShort'],
  [/codigo no valido|código no válido/i, 'badCode'],
  [/row-level security|permission denied/i, 'perm'],
];

export function friendly(lang, error) {
  const text = typeof error === 'string' ? error : error?.message ?? '';
  for (const [re, key] of RULES) if (re.test(text)) return msg(lang, key);
  return msg(lang, 'generic');
}

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
