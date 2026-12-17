import { useI18n } from '../lib/i18n.jsx';

export default function Splash() {
  const { t } = useI18n();
  return (
    <div className="splash" role="status" aria-label={t('loading')}>
      <div className="splash-ticket" aria-hidden="true">
        <span>MERCADONA ....... 63,90</span>
        <span>LUZ ............. 48,30</span>
        <span>BASURA ........... 4,95</span>
        <span className="tot">EN PAZ ........... 0,00</span>
      </div>
      <div className="splash-brand">piso/<b>compartido</b></div>
      <div className="splash-tag">{t('tagline')}</div>
    </div>
  );
}
