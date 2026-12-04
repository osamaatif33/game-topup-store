import { useLang } from '../i18n';

const COLORS = { pending: '#b45309', processing: '#0369a1', completed: '#15803d', failed: '#b91c1c' };

export default function StatusBadge({ status }) {
  const { t } = useLang();
  return (
    <span className="badge" style={{ '--c': COLORS[status] || '#555' }}>
      {t(status)}
    </span>
  );
}
