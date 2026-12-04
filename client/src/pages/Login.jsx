import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { useLang } from '../i18n';
import { apiError } from '../api';

export default function Login() {
  const { t } = useLang();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(email, password);
      navigate(location.state?.next || (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  }

  function fillDemo() {
    setEmail('demo@topup.com');
    setPassword('demo1234');
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={submit}>
        <h1>{t('loginTitle')}</h1>
        {location.state?.note === 'loginRequired' && <p className="notice">{t('loginRequired')}</p>}
        <label className="field">
          <span>{t('email')}</span>
          <input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span>{t('password')}</span>
          <input type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary" disabled={busy}>{t('login')}</button>
        <button type="button" className="btn ghost" onClick={fillDemo}>{t('useDemo')}</button>
        <p className="muted">{t('noAccount')} <Link to="/register">{t('register')}</Link></p>
      </form>
    </div>
  );
}
