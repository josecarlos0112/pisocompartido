import { useNavigate } from 'react-router-dom';
import { useI18n } from '../lib/i18n.jsx';

const ES = [
  ['Quién trata tus datos', 'piso/compartido es un proyecto académico (Capstone) del Grado en Ingeniería Informática de la Universidad Alfonso X el Sabio, desarrollado por José Carlos Zorrilla, Dmitry Kravets, Jorge Romojaro y Mohamed ElGhali Sabil. No es un servicio comercial.'],
  ['Qué datos guardamos', 'Tu email y contraseña (cifrada) para iniciar sesión; tu nombre visible y, si la subes, tu foto de perfil; los pisos a los que perteneces y los gastos y tareas que se apuntan en ellos.'],
  ['Para qué los usamos', 'Solo para que la app funcione: identificarte, mostrar a tus compañeros de piso quién ha pagado qué y calcular los saldos. No hay publicidad, no vendemos datos y no los cedemos a terceros.'],
  ['Quién los ve', 'Los datos de un piso solo los ven sus miembros. Tu foto y tu nombre los ven las personas de los pisos a los que te unes. Las reglas de seguridad de la base de datos lo impiden a cualquier otra persona.'],
  ['Dónde se guardan', 'En Supabase (servidores en la Unión Europea, Irlanda). La web se sirve desde Vercel.'],
  ['Cuánto tiempo', 'Mientras uses la app. Al terminar el proyecto académico la base de datos se eliminará.'],
  ['Tus derechos', 'Puedes cambiar tu nombre, tu contraseña y tu foto desde «Mi cuenta». Para borrar tu cuenta y todos tus datos, o ejercer cualquier derecho del RGPD (acceso, rectificación, supresión, portabilidad), escribe a cualquiera de los miembros del equipo.'],
];
const EN = [
  ['Who handles your data', 'piso/compartido is an academic (Capstone) project for the Computer Engineering degree at Universidad Alfonso X el Sabio, built by José Carlos Zorrilla, Dmitry Kravets, Jorge Romojaro and Mohamed ElGhali Sabil. It is not a commercial service.'],
  ['What we store', 'Your email and (encrypted) password to sign in; your display name and, if you upload one, your profile photo; the flats you belong to and the expenses and chores logged in them.'],
  ['Why', 'Only to make the app work: identify you, show your flatmates who paid what and calculate balances. No ads, no selling data, no sharing with third parties.'],
  ['Who can see it', 'A flat\u2019s data is visible only to its members. Your name and photo are visible to people in the flats you join. Database security rules block everyone else.'],
  ['Where it lives', 'On Supabase (servers in the European Union, Ireland). The website is served by Vercel.'],
  ['How long', 'While you use the app. When the academic project ends, the database will be deleted.'],
  ['Your rights', 'You can change your name, password and photo in \u201cMy account\u201d. To delete your account and all your data, or exercise any GDPR right (access, rectification, erasure, portability), contact any team member.'],
];

export default function Privacy() {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const items = lang === 'en' ? EN : ES;
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <button className="back" onClick={() => nav(-1)} aria-label={t('back')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <span className="brand">piso/<b>compartido</b></span>
          <span style={{ width: 44 }} />
        </div>
      </header>
      <div className="app">
        <h1 style={{ fontSize: 32 }}>{t('privacyTitle')}</h1>
        <p className="muted mono" style={{ fontSize: 12 }}>{t('updated')}</p>
        <div className="panel legal">
          {items.map(([h, p]) => (
            <section key={h}><h2>{h}</h2><p>{p}</p></section>
          ))}
        </div>
      </div>
    </>
  );
}
