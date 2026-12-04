import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLang, money } from '../i18n';

export default function Home() {
  const { t, lang, isAr } = useLang();
  const [products, setProducts] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    api.get('/catalog').then((r) => setProducts(r.data.products));
  }, []);

  const filtered = (products || []).filter((p) => tab === 'all' || p.category === (tab === 'games' ? 'game' : 'app'));

  return (
    <div>
      <section className="hero">
        <h1>{t('heroTitle')}</h1>
        <p>{t('heroSub')}</p>
      </section>

      <div className="tabs">
        {[['all', t('all')], ['games', t('games')], ['apps', t('apps')]].map(([key, label]) => (
          <button key={key} className={`tab ${tab === key ? 'on' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {!products ? (
        <p className="muted center">{t('loading')}</p>
      ) : (
        <div className="grid">
          {filtered.map((p) => (
            <Link key={p.slug} to={`/p/${p.slug}`} className="card product-card">
              <div className="tile" style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}cc)` }}>
                <span>{p.emoji}</span>
              </div>
              <div className="card-body">
                <h3>{isAr ? p.nameAr : p.nameEn}</h3>
                <p className="muted">{isAr ? p.descriptionAr : p.descriptionEn}</p>
                <div className="card-foot">
                  <span className="price">{t('from')} {money(p.minPrice, lang)}</span>
                  <span className="muted">{p.packageCount} {t('packages')}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
