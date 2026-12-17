export const initials = (n = '') =>
  n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';

export default function Avatar({ name, url, size = 40, className = '' }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.36) };
  return url ? (
    <img src={url} alt="" className={`avatar img ${className}`} style={style} />
  ) : (
    <span className={`avatar ${className}`} style={style} aria-hidden="true">{initials(name)}</span>
  );
}
