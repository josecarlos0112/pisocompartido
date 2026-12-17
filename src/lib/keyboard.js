// Con el teclado del móvil abierto: lleva el campo activo al centro visible
// y expone --kb (altura del teclado) para que las hojas inferiores suban con él.
export function installKeyboardHelpers() {
  const vv = window.visualViewport;
  const setKb = () => {
    if (!vv) return;
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--kb', `${kb}px`);
  };
  vv?.addEventListener('resize', setKb);
  vv?.addEventListener('scroll', setKb);

  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.matches('input, textarea, select')) return;
    // Espera a que el teclado termine de abrirse
    setTimeout(() => {
      setKb();
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 320);
  });
}
