import { useEffect } from 'react';

export default function Lightbox({ src, alt, onClose, closeLabel }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button className="lb-close" onClick={onClose} aria-label={closeLabel}>✕</button>
      <img src={src} alt={alt} onClick={(e) => e.stopPropagation()} />
      <span className="lb-name">{alt}</span>
    </div>
  );
}
