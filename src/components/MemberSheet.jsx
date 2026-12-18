import { useState } from 'react';
import Sheet from './Sheet.jsx';
import Avatar from './Avatar.jsx';
import Lightbox from './Lightbox.jsx';
import { isFormer, memberLabel, memberStats } from '../lib/members.js';

export default function MemberSheet({ member, me, expenses, balances, assigned, week, t, eur, locale, onClose }) {
  const [zoom, setZoom] = useState(false);
  const label = memberLabel(member, t);
  const st = memberStats(member.id, expenses);
  const bal = balances[member.id] ?? 0;
  const myChores = assigned.filter((c) => c.assignee === member.id);
  const since = member.joined_at ? new Date(member.joined_at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  const former = isFormer(member);
  return (
    <>
      <Sheet label={label} onClose={onClose}>
        <div className="ms-head">
          {member.avatar_url ? (
            <button className="ms-photo" onClick={() => setZoom(true)} aria-label={t('viewPhoto', { x: label })}>
              <Avatar name={label} url={member.avatar_url} size={96} />
            </button>
          ) : (
            <Avatar name={former ? '?' : label} size={96} className={former ? 'former' : ''} />
          )}
          <div style={{ minWidth: 0 }}>
            <h2 style={{ fontSize: 26, overflowWrap: 'anywhere' }}>{label}{member.id === me?.id && <span className="tag-you">{t('you')}</span>}</h2>
            {former ? <span className="pill-former">{t('formerTag')}</span> : since && <p className="muted" style={{ fontSize: 14 }}>{t('memberSince', { d: since })}</p>}
          </div>
        </div>

        {former && <p className="muted" style={{ fontSize: 14, lineHeight: 1.45 }}>{t('formerInfo')}</p>}

        <div className="ms-stats">
          <div><span>{t('paidTotal')}</span><b>{eur(st.total)} €</b><small>{t('expensesN', { n: st.count })}</small></div>
          <div className={bal < 0 ? 'neg-box' : bal > 0 ? 'pos-box' : ''}><span>{t('balanceIn')}</span><b>{bal > 0 ? '+' : ''}{eur(bal)} €</b></div>
        </div>

        {!former && (
          <div className="stack">
            <p className="label">{t('choresWeek')}</p>
            {myChores.length === 0 ? <p className="muted">{t('none')}</p> : (
              <ul className="list">
                {myChores.map((c) => (
                  <li key={c.id} className={`task ${c.done_week === week ? 'done' : ''}`}><span className="t">{c.title}</span></li>
                ))}
              </ul>
            )}
          </div>
        )}
        <button className="btn ghost" onClick={onClose}>{t('close')}</button>
      </Sheet>
      {zoom && <Lightbox src={member.avatar_url} alt={label} onClose={() => setZoom(false)} closeLabel={t('close')} />}
    </>
  );
}
