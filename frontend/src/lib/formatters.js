import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export const formatCurrency = (value) => {
  if (value === undefined || value === null) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
};

export const formatDateTime = (value) => (value ? dayjs(value).format('DD MMM, HH:mm') : '—');

export const formatRelative = (value) => (value ? dayjs(value).fromNow() : '—');

export const badgeVariantByStatus = (status) => {
  switch (status) {
    case 'price_drop':
      return 'bg-brand-aqua/20 text-brand-aqua border-brand-aqua/40';
    case 'tracking':
      return 'bg-brand-berry/10 text-brand-berry border-brand-berry/30';
    case 'alert_sent':
      return 'bg-brand-magenta/10 text-brand-magenta border-brand-magenta/30';
    case 'error':
      return 'bg-red-500/10 text-red-500 border-red-500/30';
    default:
      return 'bg-slate-500/10 text-slate-500 border-slate-500/30';
  }
};
