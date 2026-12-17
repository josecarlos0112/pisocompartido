import { Link } from 'react-router-dom';

export const initials = (n = '') =>
  n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';

export default function TopBar({ name, right, back }) {
  return (
    <header className="topbar">
      <div className="topbar-in">
        {back ? (
          <Link to={back} className="back" aria-label="Volver">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </Link>
        ) : (
          <Link to="/" className="brand">piso/<b>compartido</b></Link>
        )}
        <div className="topbar-r">
          {right}
          <Link to="/cuenta" className="avatar" aria-label="Mi cuenta">{initials(name)}</Link>
        </div>
      </div>
    </header>
  );
}
