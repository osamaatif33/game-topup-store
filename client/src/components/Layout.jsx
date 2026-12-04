import { Link, NavLink } from 'react-router-dom';
import { useLang } from '../i18n';
import { useAuth } from '../auth';

export default function Layout({ children }) {
  const { t, lang, setLang } = useLang();
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-bolt">⚡</span>
          <span>
            <strong>{t('brand')}</strong>
            <small>{t('tagline')}</small>
          </span>
        </Link>
        <nav className="nav">
          <button className="lang-btn" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
          {user && <NavLink to="/orders">{t('myOrders')}</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">{t('admin')}</NavLink>}
          {user ? (
            <button className="btn ghost" onClick={logout}>{t('logout')}</button>
          ) : (
            <NavLink to="/login" className="btn primary small">{t('login')}</NavLink>
          )}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="footer">{t('footerNote')}</footer>
    </div>
  );
}
