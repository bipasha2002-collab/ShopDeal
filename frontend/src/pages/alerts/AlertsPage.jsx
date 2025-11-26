import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BellRing,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Inbox
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { fetchAlerts, dismissAlert, dismissAllAlerts } from '../../api/alerts.js';
import { formatDateTime } from '../../lib/formatters.js';
import { STICKERS } from '../../lib/config.js';

const CATEGORY_META = {
  PRICE_DROP: {
    label: 'Price Drop',
    icon: BellRing,
    classes: 'from-emerald-100/80 to-white/90 border-emerald-300 text-emerald-900'
  },
  AVAILABILITY: {
    label: 'Availability Change',
    icon: AlertTriangle,
    classes: 'from-amber-100/80 to-white/90 border-amber-300 text-amber-900'
  },
  SCRAPE_FAILURE: {
    label: 'Scrape Failure',
    icon: Inbox,
    classes: 'from-cyan-100/80 to-white/90 border-cyan-300 text-cyan-900'
  },
  FAKE_SALE: {
    label: 'Fake Sale Warning',
    icon: ShieldAlert,
    classes: 'from-rose-100/80 to-white/90 border-rose-300 text-rose-900'
  }
};

const detectCategory = (alert) => {
  if (alert.type === 'PRICE_DROP') return 'PRICE_DROP';
  if (alert.type === 'FAKE_SALE') return 'FAKE_SALE';
  if (alert.message?.toLowerCase().includes('unavailable')) return 'AVAILABILITY';
  if (alert.message?.toLowerCase().includes('failed')) return 'SCRAPE_FAILURE';
  return 'AVAILABILITY';
};

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const navigate = useNavigate();

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const { data } = await fetchAlerts();
      setAlerts(data.alerts || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to fetch alerts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const groupedAlerts = useMemo(() => {
    return alerts.reduce((acc, alert) => {
      const category = detectCategory(alert);
      acc[category] = acc[category] || [];
      acc[category].push(alert);
      return acc;
    }, {});
  }, [alerts]);

  const handleDismiss = async (id) => {
    setActionId(id);
    try {
      await dismissAlert(id);
      setAlerts((prev) => prev.filter((alert) => alert._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to dismiss alert');
    } finally {
      setActionId(null);
    }
  };

  const handleDismissAll = async () => {
    setActionId('all');
    try {
      await dismissAllAlerts();
      setAlerts([]);
      toast.success('All alerts dismissed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to dismiss alerts');
    } finally {
      setActionId(null);
    }
  };

  const renderAlerts = (categoryKey, categoryAlerts) => {
    const meta = CATEGORY_META[categoryKey];
    return (
      <div key={categoryKey} className="space-y-4">
        <div className="flex items-center gap-3">
          <meta.icon className="w-5 h-5 text-brand-plum" />
          <h3 className="text-lg font-semibold text-brand-plum">{meta.label}</h3>
          <span className="text-xs text-brand-plum/60">{categoryAlerts.length} alerts</span>
        </div>
        <div className="space-y-3">
          {categoryAlerts.map((alert) => (
            <div
              key={alert._id}
              className={`rounded-3xl border px-5 py-4 bg-gradient-to-br ${meta.classes} cursor-pointer transition hover:translate-x-1 hover:scale-[1.01]`}
              onClick={() => alert.product ? navigate(`/products/${alert.product}`) : null}
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="font-semibold">{alert.message}</p>
                  <p className="text-xs opacity-70">{formatDateTime(alert.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <BrandButton
                    variant="ghost"
                    size="md"
                    icon={XCircle}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDismiss(alert._id);
                    }}
                    disabled={actionId === alert._id}
                  >
                    Dismiss
                  </BrandButton>
                  {alert.product ? (
                    <BrandButton
                      variant="secondary"
                      size="md"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/products/${alert.product}`);
                      }}
                    >
                      View product
                    </BrandButton>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts Center"
        subtitle="Price drops, availability flips, and warning flags – all sticker-wrapped for focus."
        action={
          <div className="flex flex-wrap gap-3">
            <BrandButton variant="secondary" onClick={loadAlerts} disabled={loading} icon={BellRing}>
              Refresh
            </BrandButton>
            <BrandButton variant="ghost" onClick={handleDismissAll} disabled={!alerts.length || actionId === 'all'}>
              Dismiss all
            </BrandButton>
          </div>
        }
      />

      <div className="glass-panel p-6 relative overflow-hidden">
        <img src={STICKERS.alerts} alt="alerts" className="absolute -top-6 -right-8 w-32 opacity-30" />
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full" />
            ))}
          </div>
        ) : !alerts.length ? (
          <div className="text-brand-plum/70 flex flex-col items-center gap-3">
            <ShieldAlert className="w-10 h-10" />
            You are all clear. No alerts yet!
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedAlerts).map(([categoryKey, categoryAlerts]) =>
              renderAlerts(categoryKey, categoryAlerts)
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsPage;
