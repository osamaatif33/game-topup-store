import { useEffect, useState } from 'react';
import { api, apiError } from '../api';
import { useLang, money } from '../i18n';
import StatusBadge from '../components/StatusBadge';

export default function Admin() {
  const { t } = useLang();
  const [tab, setTab] = useState('overview');
  return (
    <div className="page wide">
      <h1>{t('admin')}</h1>
      <div className="tabs">
        {[['overview', t('overview')], ['orders', t('ordersTab')], ['products', t('productsTab')]].map(([key, label]) => (
          <button key={key} className={`tab ${tab === key ? 'on' : ''}`} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'products' && <AdminProducts />}
    </div>
  );
}

function Overview() {
  const { t, lang } = useLang();
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get('/admin/stats').then((r) => setStats(r.data)); }, []);
  if (!stats) return <p className="muted">{t('loading')}</p>;
  const cards = [
    [t('revenue'), money(stats.revenue, lang), '#15803d'],
    [t('cost'), money(stats.cost, lang), '#b45309'],
    [t('profit'), money(stats.profit, lang), '#0369a1'],
    [t('totalOrders'), stats.totalOrders, '#7c3aed'],
  ];
  return (
    <div>
      <div className="grid stats">
        {cards.map(([label, value, color]) => (
          <div className="card stat" key={label} style={{ '--c': color }}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className="grid stats">
        {['pending', 'processing', 'completed', 'failed'].map((s) => (
          <div className="card stat" key={s}>
            <span className="muted"><StatusBadge status={s} /></span>
            <strong>{stats.byStatus[s] || 0}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminOrders() {
  const { t, lang, isAr } = useLang();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setOrders(null);
    api.get(`/admin/orders?status=${filter}`).then((r) => setOrders(r.data.orders));
  }, [filter]);

  return (
    <div>
      <div className="tabs small">
        {['all', 'processing', 'completed', 'failed'].map((s) => (
          <button key={s} className={`tab ${filter === s ? 'on' : ''}`} onClick={() => setFilter(s)}>
            {s === 'all' ? t('all') : t(s)}
          </button>
        ))}
      </div>
      {!orders ? <p className="muted">{t('loading')}</p> : (
        <div className="card table-card">
          <table>
            <thead>
              <tr><th>{t('orderNo')}</th><th>{t('customer')}</th><th>{t('product')}</th><th>{t('price')}</th><th>{t('profit')}</th><th>{t('status')}</th><th>{t('date')}</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderNo}>
                  <td className="mono">{o.orderNo}</td>
                  <td>{o.customer?.name}<br /><small className="muted">{o.customer?.email}</small></td>
                  <td>{o.snapshot.emoji} {isAr ? o.snapshot.productNameAr : o.snapshot.productNameEn} — {isAr ? o.snapshot.packageNameAr : o.snapshot.packageNameEn}</td>
                  <td className="mono">{money(o.snapshot.priceEgp, lang)}</td>
                  <td className="mono">{o.status === 'completed' ? money(o.snapshot.priceEgp - o.snapshot.costEgp, lang) : '—'}</td>
                  <td><StatusBadge status={o.status} />{o.refunded ? <small className="muted"> ↩</small> : null}</td>
                  <td className="muted mono">{new Date(o.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AdminProducts() {
  const { t, lang, isAr } = useLang();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [editingPkg, setEditingPkg] = useState(null); // {id, priceEgp, costEgp}
  const [addingPkgFor, setAddingPkgFor] = useState(null);
  const [newPkg, setNewPkg] = useState({ nameAr: '', nameEn: '', priceEgp: '', costEgp: '' });
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ slug: '', nameAr: '', nameEn: '', emoji: '🎮', category: 'game' });

  function load() {
    api.get('/admin/products').then((r) => setProducts(r.data.products)).catch((e) => setError(apiError(e)));
  }
  useEffect(load, []);

  async function toggleProduct(p) {
    await api.patch(`/admin/products/${p._id}`, { active: !p.active });
    load();
  }
  async function savePkg() {
    await api.patch(`/admin/packages/${editingPkg.id}`, { priceEgp: Number(editingPkg.priceEgp), costEgp: Number(editingPkg.costEgp) });
    setEditingPkg(null);
    load();
  }
  async function addPackage(productId) {
    await api.post('/admin/packages', { productId, ...newPkg, priceEgp: Number(newPkg.priceEgp), costEgp: Number(newPkg.costEgp) });
    setAddingPkgFor(null);
    setNewPkg({ nameAr: '', nameEn: '', priceEgp: '', costEgp: '' });
    load();
  }
  async function addProduct(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/admin/products', newProduct);
      setShowNewProduct(false);
      setNewProduct({ slug: '', nameAr: '', nameEn: '', emoji: '🎮', category: 'game' });
      load();
    } catch (err) {
      setError(apiError(err));
    }
  }

  if (error && !products) return <p className="error">{error}</p>;
  if (!products) return <p className="muted">{t('loading')}</p>;

  return (
    <div>
      <div className="row-end">
        <button className="btn primary small" onClick={() => setShowNewProduct((v) => !v)}>+ {t('addProduct')}</button>
      </div>
      {showNewProduct && (
        <form className="card inline-form" onSubmit={addProduct}>
          <input placeholder={t('slug')} dir="ltr" value={newProduct.slug} onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })} required />
          <input placeholder="الاسم بالعربي" value={newProduct.nameAr} onChange={(e) => setNewProduct({ ...newProduct, nameAr: e.target.value })} required />
          <input placeholder="Name in English" dir="ltr" value={newProduct.nameEn} onChange={(e) => setNewProduct({ ...newProduct, nameEn: e.target.value })} required />
          <input placeholder="Emoji" value={newProduct.emoji} onChange={(e) => setNewProduct({ ...newProduct, emoji: e.target.value })} />
          <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}>
            <option value="game">{t('games')}</option>
            <option value="app">{t('apps')}</option>
          </select>
          <button className="btn primary small">{t('save')}</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}

      {products.map((p) => (
        <div className="card product-admin" key={p._id}>
          <header>
            <div className="tile small" style={{ background: p.color }}><span>{p.emoji}</span></div>
            <h3>{isAr ? p.nameAr : p.nameEn}</h3>
            <span className={`badge ${p.active ? 'ok' : 'off'}`}>{p.active ? t('active') : t('inactive')}</span>
            <button className="btn ghost small" onClick={() => toggleProduct(p)}>{p.active ? t('inactive') : t('active')}</button>
          </header>
          <table>
            <thead><tr><th>{t('package')}</th><th>{t('price')}</th><th>{t('cost')}</th><th>{t('profit')}</th><th>{t('actions')}</th></tr></thead>
            <tbody>
              {p.packages.map((pkg) => (
                <tr key={pkg._id}>
                  <td>{isAr ? pkg.nameAr : pkg.nameEn} {pkg.badge ? <span className="badge best">{t('bestSeller')}</span> : null}</td>
                  {editingPkg?.id === pkg._id ? (
                    <>
                      <td><input className="mini" dir="ltr" type="number" value={editingPkg.priceEgp} onChange={(e) => setEditingPkg({ ...editingPkg, priceEgp: e.target.value })} /></td>
                      <td><input className="mini" dir="ltr" type="number" value={editingPkg.costEgp} onChange={(e) => setEditingPkg({ ...editingPkg, costEgp: e.target.value })} /></td>
                      <td className="mono">{money(Number(editingPkg.priceEgp) - Number(editingPkg.costEgp), lang)}</td>
                      <td>
                        <button className="btn primary small" onClick={savePkg}>{t('save')}</button>{' '}
                        <button className="btn ghost small" onClick={() => setEditingPkg(null)}>{t('cancel')}</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="mono">{money(pkg.priceEgp, lang)}</td>
                      <td className="mono">{money(pkg.costEgp, lang)}</td>
                      <td className="mono">{money(pkg.priceEgp - pkg.costEgp, lang)}</td>
                      <td><button className="btn ghost small" onClick={() => setEditingPkg({ id: pkg._id, priceEgp: pkg.priceEgp, costEgp: pkg.costEgp })}>{t('edit')}</button></td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {addingPkgFor === p._id ? (
            <div className="inline-form">
              <input placeholder="اسم الباقة" value={newPkg.nameAr} onChange={(e) => setNewPkg({ ...newPkg, nameAr: e.target.value })} />
              <input placeholder="Package name" dir="ltr" value={newPkg.nameEn} onChange={(e) => setNewPkg({ ...newPkg, nameEn: e.target.value })} />
              <input placeholder={t('price')} dir="ltr" type="number" value={newPkg.priceEgp} onChange={(e) => setNewPkg({ ...newPkg, priceEgp: e.target.value })} />
              <input placeholder={t('cost')} dir="ltr" type="number" value={newPkg.costEgp} onChange={(e) => setNewPkg({ ...newPkg, costEgp: e.target.value })} />
              <button className="btn primary small" onClick={() => addPackage(p._id)}>{t('save')}</button>
              <button className="btn ghost small" onClick={() => setAddingPkgFor(null)}>{t('cancel')}</button>
            </div>
          ) : (
            <button className="btn ghost small" onClick={() => setAddingPkgFor(p._id)}>+ {t('addPackage')}</button>
          )}
        </div>
      ))}
    </div>
  );
}
