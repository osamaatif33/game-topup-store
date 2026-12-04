import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api';
import { useLang, money } from '../i18n';
import StatusBadge from '../components/StatusBadge';

export default function OrderDetail() {
  const { orderNo } = useParams();
  const { t, lang, isAr } = useLang();
  const location = useLocation();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    let timer;
    async function load() {
      const r = await api.get(`/orders/${orderNo}`);
      setOrder(r.data.order);
      if (r.data.order.status === 'processing' || r.data.order.status === 'pending') {
        timer = setTimeout(load, 3000);
      }
    }
    load();
    return () => clearTimeout(timer);
  }, [orderNo]);

  if (!order) return <p className="muted center">{t('loading')}</p>;

  const running = order.status === 'pending' || order.status === 'processing';

  return (
    <div className="page narrow">
      <Link to="/orders" className="muted">← {t('back')}</Link>
      {location.state?.justPlaced && <p className="notice">{t('orderSuccess')}</p>}

      <div className={`card status-hero ${order.status}`}>
        {running && <div className="spinner" />}
        {order.status === 'completed' && <div className="big-icon">✅</div>}
        {order.status === 'failed' && <div className="big-icon">❌</div>}
        <h1><StatusBadge status={order.status} /></h1>
        <p className="mono muted">{t('orderNo')}: {order.orderNo}</p>
        {order.status === 'failed' && order.refunded && <p className="refund-note">{t('refundedNote')}</p>}
        {order.providerNote ? <p className="muted">{order.providerNote}</p> : null}
      </div>

      <div className="card">
        <h2>{t('details')}</h2>
        <dl className="details">
          <dt>{t('product')}</dt>
          <dd>{order.snapshot.emoji} {isAr ? order.snapshot.productNameAr : order.snapshot.productNameEn}</dd>
          <dt>{t('package')}</dt>
          <dd>{isAr ? order.snapshot.packageNameAr : order.snapshot.packageNameEn}</dd>
          <dt>{t('price')}</dt>
          <dd className="mono">{money(order.snapshot.priceEgp, lang)}</dd>
          {Object.entries(order.accountData || {}).map(([k, v]) => {
            const field = (order.snapshot.accountFields || []).find((f) => f.key === k);
            return (
              <span key={k} style={{ display: 'contents' }}>
                <dt>{field ? (isAr ? field.labelAr : field.labelEn) : k}</dt>
                <dd className="mono" dir="ltr">{v}</dd>
              </span>
            );
          })}
        </dl>
      </div>

      <div className="card">
        <h2>{t('tracking')}</h2>
        <ul className="timeline">
          {order.timeline.map((step, i) => (
            <li key={i} className={step.status}>
              <span className="dot" />
              <div>
                <strong>{t(step.status) || step.status}</strong>
                <p className="muted">{step.message}</p>
                <small className="muted mono">{new Date(step.at).toLocaleString(isAr ? 'ar-EG' : 'en-GB')}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
