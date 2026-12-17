import { Link } from 'react-router-dom';
import Avatar from './Avatar.jsx';
import { useI18n } from '../lib/i18n.jsx';

export default function TopBar({ name, photo, right, back, noAccount }) {
  const { t } = useI18n();
  return (
    <header className="topbar">
      <div className="topbar-in">
        {back ? (
          <Link to={back} className="back" aria-label={t('back')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </Link>
        ) : (
          <Link to="/" className="brand">piso/<b>compartido</b></Link>
        )}
        <div className="topbar-r">
          {right}
          {!noAccount && (
            <Link to="/cuenta" className="avatar-link" aria-label={t('account')}><Avatar name={name} url={photo} size={40} /></Link>
          )}
        </div>
      </div>
    </header>
  );
}
