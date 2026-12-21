import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const BASE = process.env.DEMO_URL || 'http://localhost:4174';
const OUT = process.env.DEMO_OUT || path.join(ROOT, '.demo-rec', 'hd');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--no-sandbox', '--font-render-hinting=none', '--force-device-scale-factor=2'] });

// Indicador de toque visible en el vídeo
const TAP_CSS = `
(() => {
  addEventListener('pointerdown', (e) => {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;width:44px;height:44px;border-radius:50%;'+
      'left:'+(e.clientX-22)+'px;top:'+(e.clientY-22)+'px;background:rgba(20,20,20,.28);border:3px solid rgba(20,20,20,.7);'+
      'transition:transform .45s ease,opacity .45s ease;transform:scale(.6)';
    document.body.appendChild(d);
    requestAnimationFrame(() => { d.style.transform = 'scale(1.4)'; d.style.opacity = '0'; });
    setTimeout(() => d.remove(), 500);
  }, true);
})();`;

async function clip(name, fn) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: false, hasTouch: false, locale: 'es-ES',
  });
  await ctx.addInitScript(TAP_CSS);
  await ctx.addInitScript(() => {
    const css = `@font-face{font-family:'Space Grotesk';src:url(/fonts/sg.woff2) format('woff2');font-weight:300 700}
@font-face{font-family:'JetBrains Mono';src:url(/fonts/jb4.woff2);font-weight:400}
@font-face{font-family:'JetBrains Mono';src:url(/fonts/jb6.woff2);font-weight:600}`;
    const add = () => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); };
    if (document.head) add(); else document.addEventListener('DOMContentLoaded', add);
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('pc_onboarded_v1', '1'); localStorage.setItem('pc_lang', 'es'); } catch {} });
  const page = await ctx.newPage();
  // Captura con CDP screencast a resolución completa (cada fotograma con su marca de tiempo)
  const dir = `${OUT}/${name}`; fs.mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: false });
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const i = frames.length; frames.push({ i, t: Date.now() });
    fs.writeFileSync(`${dir}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.data, 'base64'));
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 });
  const t0 = Date.now();
  const ev = [];
  const mark = (label, x, y, zoom = 1.6) => ev.push({ t: (Date.now() - t0) / 1000, label, x, y, zoom });
  const tap = async (loc, label, zoom) => {
    await loc.scrollIntoViewIfNeeded();
    const b = await loc.boundingBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    mark(label, x, y, zoom);
    await page.waitForTimeout(450);          // la cámara llega antes del toque
    await loc.click();
    await page.waitForTimeout(700);
    mark('idle', 195, 422, 1);
  };
  const type = async (loc, text, label) => {
    await tap(loc, label, 1.5);
    await page.waitForTimeout(500);
    const b2 = await loc.boundingBox();
    if (b2) mark(label + '-settled', b2.x + b2.width / 2, b2.y + b2.height / 2, 1.5);
    await page.keyboard.type(text, { delay: 90 });
    await page.waitForTimeout(400);
  };
  await fn({ page, tap, type, mark, t0 });
  await page.waitForTimeout(300);
  await cdp.send('Page.stopScreencast');
  await ctx.close();
  fs.writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ events: ev, frames: frames.map((f) => ({ i: f.i, t: (f.t - t0) / 1000 })) }, null, 0));
  console.log('ok', name, ev.length);
}

// 1) Onboarding
await clip('1-onboarding', async ({ page, tap, mark }) => {
  await page.goto(BASE + '/cuenta'); await page.waitForTimeout(2300);
  mark('start', 195, 422, 1);
  await tap(page.getByRole('button', { name: 'Ver la presentación otra vez' }), 'replay', 1.4);
  await page.waitForTimeout(800); mark('ob1', 195, 422, 1); await page.waitForTimeout(1400);
  await tap(page.getByRole('button', { name: 'Siguiente' }), 'next', 1.2);
  mark('ob2', 195, 422, 1); await page.waitForTimeout(1400);
  await tap(page.getByRole('button', { name: 'Siguiente' }), 'next', 1.2);
  mark('ob3', 195, 422, 1); await page.waitForTimeout(1400);
  await tap(page.getByRole('button', { name: 'Empezar' }), 'start', 1.2);
  mark('end', 195, 422, 1); await page.waitForTimeout(1200);
});

// 2) Apuntar un gasto y ver el balance
await clip('2-gasto', async ({ page, tap, type, mark }) => {
  await page.goto(BASE + '/piso/f1'); await page.waitForTimeout(2500);
  mark('hero', 195, 250, 1.3); await page.waitForTimeout(1300);
  await tap(page.getByRole('button', { name: 'Gasto', exact: true }), 'add', 1.45);
  await type(page.getByPlaceholder('Compra Mercadona'), 'Pizzas del viernes', 'concept');
  await type(page.getByPlaceholder('0,00'), '36', 'amount');
  await tap(page.getByRole('button', { name: 'Añadir gasto' }), 'save', 1.45);
  await tap(page.getByRole('button', { name: 'Balance' }), 'balance', 1.4);
  await page.waitForTimeout(500); mark('hero2', 195, 250, 1.35); await page.waitForTimeout(1500);
  const tr = page.getByTestId('transfers'); await tr.scrollIntoViewIfNeeded(); const b = await tr.boundingBox();
  mark('transfers', 195, b.y + b.height / 2, 1.5); await page.waitForTimeout(2000);
});

// 3) Editar un gasto
await clip('3-editar', async ({ page, tap, type, mark }) => {
  await page.goto(BASE + '/piso/f1'); await page.waitForTimeout(2400);
  await tap(page.getByRole('button', { name: 'Gastos' }), 'tab', 1.3);
  const more = page.getByRole('button', { name: 'Opciones de Internet' });
  await more.scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  const b = await more.boundingBox(); mark('history', 195, b.y, 1.4); await page.waitForTimeout(900);
  await tap(more, 'more', 1.45);
  await tap(page.getByRole('button', { name: /^Editar/ }), 'edit', 1.4);
  const amt = page.getByRole('dialog').getByPlaceholder('0,00');
  await amt.click({ clickCount: 3 }); await page.keyboard.press('Backspace');
  await type(amt, '32,50', 'amount');
  await tap(page.getByRole('button', { name: 'Guardar cambios' }), 'save', 1.45);
  await page.waitForTimeout(400); mark('toast', 195, 420, 1.3); await page.waitForTimeout(1600);
});

// 4) Perfil de un compañero y su foto
await clip('4-perfil', async ({ page, tap, mark }) => {
  await page.goto(BASE + '/piso/f1'); await page.waitForTimeout(2400);
  mark('faces', 300, 130, 1.6); await page.waitForTimeout(1000);
  await tap(page.getByRole('button', { name: 'Dmitry' }).first(), 'face', 1.45);
  await page.waitForTimeout(500); mark('sheet', 195, 560, 1.25); await page.waitForTimeout(1800);
  await tap(page.getByRole('button', { name: 'Ver foto de Dmitry' }), 'photo', 1.45);
  mark('lightbox', 195, 422, 1); await page.waitForTimeout(2000);
});

await browser.close();
