import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useLang, money } from '../i18n';
import StatusBadge from '../components/StatusBadge';

export default function Orders() {
  const { t, lang, isAr } = useLang();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders').then((r) => setOrders(r.data.orders));
  }, []);

  if (!orders) return <p className="muted center">{t('loading')}</p>;

  return (
    <div className="page">
      <h1>{t('myOrders')}</h1>
      {orders.length === 0 ? (
        <p className="muted">{t('emptyOrders')}</p>
      ) : (
        <div className="card table-card">
          <table>
            <thead>
              <tr><th>{t('orderNo')}</th><th>{t('product')}</th><th>{t('package')}</th><th>{t('price')}</th><th>{t('status')}</th><th>{t('date')}</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.orderNo}>
                  <td><Link to={`/orders/${o.orderNo}`} className="mono">{o.orderNo}</Link></td>
                  <td>{o.snapshot.emoji} {isAr ? o.snapshot.productNameAr : o.snapshot.productNameEn}</td>
                  <td>{isAr ? o.snapshot.packageNameAr : o.snapshot.packageNameEn}</td>
                  <td className="mono">{money(o.snapshot.priceEgp, lang)}</td>
                  <td><StatusBadge status={o.status} /></td>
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
