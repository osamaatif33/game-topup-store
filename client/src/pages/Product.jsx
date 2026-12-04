import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, apiError } from '../api';
import { useLang, money } from '../i18n';
import { useAuth } from '../auth';

export default function Product() {
  const { slug } = useParams();
  const { t, lang, isAr } = useLang();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [packageId, setPackageId] = useState('');
  const [accountData, setAccountData] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/catalog/${slug}`).then((r) => {
      setData(r.data);
      const best = r.data.packages.find((p) => p.badge) || r.data.packages[0];
      if (best) setPackageId(best._id);
    }).catch((e) => setError(apiError(e)));
  }, [slug]);

  const product = data?.product;
  const packages = data?.packages || [];
  const selected = useMemo(() => packages.find((p) => p._id === packageId), [packages, packageId]);

  async function submit(e) {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { next: `/p/${slug}`, note: 'loginRequired' } });
      return;
    }
    setBusy(true);
    setError('');
    try {
      const r = await api.post('/orders', { productSlug: slug, packageId, accountData });
      navigate(`/orders/${r.data.order.orderNo}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  }

  if (error && !data) return <p className="error center">{error}</p>;
  if (!product) return <p className="muted center">{t('loading')}</p>;

  return (
    <form className="product-page" onSubmit={submit}>
      <header className="product-head card">
        <div className="tile big" style={{ background: `linear-gradient(135deg, ${product.color}, ${product.color}cc)` }}>
          <span>{product.emoji}</span>
        </div>
        <div>
          <h1>{isAr ? product.nameAr : product.nameEn}</h1>
          <p className="muted">{isAr ? product.descriptionAr : product.descriptionEn}</p>
        </div>
      </header>

      <section>
        <h2>{t('choosePackage')}</h2>
        <div className="grid packages">
          {packages.map((p) => (
            <button
              type="button"
              key={p._id}
              className={`card package-card ${p._id === packageId ? 'on' : ''}`}
              onClick={() => setPackageId(p._id)}
            >
              {p.badge ? <span className="badge best">{t('bestSeller')}</span> : null}
              <strong>{isAr ? p.nameAr : p.nameEn}</strong>
              <span className="price">{money(p.priceEgp, lang)}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{t('accountData')}</h2>
        <div className="fields">
          {product.fields.map((f) => (
            <label key={f.key} className="field">
              <span>{isAr ? f.labelAr : f.labelEn}{f.required ? ' *' : ''}</span>
              <input
                type={f.type === 'email' ? 'email' : 'text'}
                placeholder={f.placeholder || ''}
                value={accountData[f.key] || ''}
                onChange={(e) => setAccountData((d) => ({ ...d, [f.key]: e.target.value }))}
                required={f.required}
                dir="ltr"
              />
            </label>
          ))}
          {product.fields.some((f) => f.type === 'email') && <p className="muted small-note">{t('perEmail')}</p>}
        </div>
      </section>

      {error && <p className="error">{error}</p>}

      <footer className="order-bar card">
        <div>
          <span className="muted">{t('total')}</span>
          <strong className="price">{selected ? money(selected.priceEgp, lang) : '—'}</strong>
        </div>
        <button className="btn primary" disabled={busy || !selected}>
          {busy ? t('ordering') : t('confirmOrder')}
        </button>
      </footer>
    </form>
  );
}
