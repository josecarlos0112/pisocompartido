import { useState } from 'react';

const STEPS = [
  {
    k: 'Apunta',
    title: 'Cada gasto, en 10 segundos.',
    text: 'Quien paga lo apunta. Se reparte entre todos o solo entre quienes elijas.',
    art: (
      <div className="ob-art ob-ticket">
        <div className="r"><span>MERCADONA</span><span>63,90</span></div>
        <div className="s">pagó: JOSÉ · ÷3</div>
        <div className="r"><span>FACTURA LUZ</span><span>48,30</span></div>
        <div className="s">pagó: JORGE · ÷3</div>
        <hr />
        <div className="r b"><span>TOTAL</span><span>112,20 €</span></div>
      </div>
    ),
  },
  {
    k: 'Cuadra',
    title: 'Las mínimas transferencias.',
    text: 'Calculamos quién debe a quién y cómo quedar en paz con el menor número de Bizums.',
    art: (
      <div className="ob-art ob-flow">
        <div className="pill">Dmitry <i>→</i> José <b>28,40 €</b></div>
        <div className="pill">Jorge <i>→</i> José <b>14,20 €</b></div>
        <div className="done">✓ todo cuadrado</div>
      </div>
    ),
  },
  {
    k: 'Turnos',
    title: 'Las tareas rotan solas.',
    text: 'Cada lunes cambia a quién le toca. Nadie tiene que acordarse ni discutirlo.',
    art: (
      <div className="ob-art ob-chores">
        <div className="c"><span className="box on" />Sacar la basura<span className="who">JOSÉ</span></div>
        <div className="c"><span className="box" />Limpiar el baño<span className="who">DMITRY</span></div>
        <div className="c"><span className="box" />Fregar la cocina<span className="who">JORGE</span></div>
      </div>
    ),
  },
];

export default function Onboarding({ onDone }) {
  const [i, setI] = useState(0);
  const s = STEPS[i];
  const last = i === STEPS.length - 1;
  return (
    <div className="ob">
      <div className="ob-top">
        <span className="brand">piso/compartido</span>
        {!last && <button className="link" onClick={onDone}>Saltar</button>}
      </div>
      <div className="ob-stage" key={i}>
        {s.art}
        <span className="ob-k">{String(i + 1).padStart(2, '0')} · {s.k}</span>
        <h1 className="ob-title">{s.title}</h1>
        <p className="ob-text">{s.text}</p>
      </div>
      <div className="ob-foot">
        <div className="dots" aria-label={`Paso ${i + 1} de ${STEPS.length}`}>
          {STEPS.map((_, n) => (
            <button key={n} className={`dot ${n === i ? 'on' : ''}`} aria-label={`Ir al paso ${n + 1}`} onClick={() => setI(n)} />
          ))}
        </div>
        <button className="btn" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Empezar' : 'Siguiente'}</button>
      </div>
    </div>
  );
}
