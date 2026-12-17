import { useState } from 'react';
import { useI18n, LangSwitch } from '../lib/i18n.jsx';

export default function Onboarding({ onDone }) {
  const { t, lang } = useI18n();
  const en = lang === 'en';
  const [i, setI] = useState(0);
  const steps = [
    {
      k: t('ob1k'), title: t('ob1t'), text: t('ob1x'),
      art: (
        <div className="ob-art ob-ticket">
          <div className="r"><span>MERCADONA</span><span>63,90</span></div>
          <div className="s">{t('paidBy')}: JOSÉ · ÷3</div>
          <div className="r"><span>LUZ / POWER</span><span>48,30</span></div>
          <div className="s">{t('paidBy')}: JORGE · ÷3</div>
          <hr />
          <div className="r b"><span>{t('total')}</span><span>112,20 €</span></div>
        </div>
      ),
    },
    {
      k: t('ob2k'), title: t('ob2t'), text: t('ob2x'),
      art: (
        <div className="ob-art ob-flow">
          <div className="pill">Dmitry <i>→</i> José <b>28,40 €</b></div>
          <div className="pill">Jorge <i>→</i> José <b>14,20 €</b></div>
          <div className="done">{t('allSquare')}</div>
        </div>
      ),
    },
    {
      k: t('ob3k'), title: t('ob3t'), text: t('ob3x'),
      art: (
        <div className="ob-art ob-chores">
          <div className="c"><span className="box on" />{t('chorePh')}<span className="who">JOSÉ</span></div>
          <div className="c"><span className="box" />{en ? 'Clean the bathroom' : 'Limpiar el baño'}<span className="who">DMITRY</span></div>
          <div className="c"><span className="box" />{en ? 'Do the dishes' : 'Fregar la cocina'}<span className="who">JORGE</span></div>
        </div>
      ),
    },
  ];
  const s = steps[i];
  const last = i === steps.length - 1;
  return (
    <div className="ob">
      <div className="ob-top">
        <span className="brand">piso/<b>compartido</b></span>
        <div className="row-c">
          <LangSwitch compact />
          {!last && <button className="link" onClick={onDone}>{t('skip')}</button>}
        </div>
      </div>
      <div className="ob-stage" key={i}>
        {s.art}
        <span className="ob-k">{String(i + 1).padStart(2, '0')} · {s.k}</span>
        <h1 className="ob-title">{s.title}</h1>
        <p className="ob-text">{s.text}</p>
      </div>
      <div className="ob-foot">
        <div className="dots" aria-label={t('step', { n: i + 1, t: steps.length })}>
          {steps.map((_, n) => (
            <button key={n} className={`dot ${n === i ? 'on' : ''}`} aria-label={t('goStep', { n: n + 1 })} onClick={() => setI(n)} />
          ))}
        </div>
        <button className="btn" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? t('start') : t('next')}</button>
      </div>
    </div>
  );
}
