import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft,
  RefreshCcw,
  Beaker,
  MailPlus,
  ShieldAlert,
  Activity,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import PriceHistoryChart from '../../components/charts/PriceHistoryChart.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { fetchProduct, fetchProductHistory, refreshProduct, fetchProductComparison } from '../../api/products.js';
import { forcePriceDrop, sendTestEmail } from '../../api/testing.js';
import { formatCurrency, formatDateTime, formatRelative } from '../../lib/formatters.js';
import { PLATFORM_META, STICKERS } from '../../lib/config.js';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  const loadProduct = async () => {
    try {
      setLoading(true);
      const [productRes, historyRes, comparisonRes] = await Promise.all([
        fetchProduct(id),
        fetchProductHistory(id),
        fetchProductComparison(id).catch(() => ({ data: null }))
      ]);
      setProduct(productRes.data.product);
      setHistory(historyRes.data.history || []);
      setComparison(comparisonRes.data || null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load product');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id]);

  const platformMeta = useMemo(() => {
    const key = product?.platform?.toLowerCase();
    return (key && PLATFORM_META[key]) || PLATFORM_META.generic;
  }, [product]);

  const availabilityHistory = useMemo(() => (history || []).slice(-6).reverse(), [history]);

  const alertChips = useMemo(() => {
    if (!product) return [];
    const chips = [];
    if (product.fakeSaleFlag) {
      chips.push({ label: 'Fake sale suspected', tone: 'warning', icon: ShieldAlert });
    }
    if (product.consecutiveFailures >= 3) {
      chips.push({ label: `${product.consecutiveFailures} scrape failures`, tone: 'danger', icon: AlertTriangle });
    }
    if (product.status === 'price_drop') {
      chips.push({ label: 'Price drop achieved', tone: 'success', icon: CheckCircle2 });
    }
    return chips;
  }, [product]);

  const handleRefresh = async () => {
    setActionLoading('refresh');
    try {
      await refreshProduct(id);
      toast.success('Price refreshed');
      await loadProduct();
    } catch {
      toast.error('Refresh failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleSimulateDrop = async () => {
    setActionLoading('simulate');
    try {
      await forcePriceDrop({ productId: id });
      toast.success('Simulated drop triggered');
      await loadProduct();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Simulation failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleTestEmail = async () => {
    setActionLoading('email');
    try {
      await sendTestEmail();
      toast.success('Test email dispatched');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setActionLoading('');
    }
  };

  if (loading && !product) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="glass-panel p-10 text-center text-brand-plum/70 space-y-4">
        <img src={STICKERS.empty} alt="No product" className="w-28 mx-auto animate-bounce" />
        <p>We couldn’t find this product. Head back to the watchlist.</p>
        <BrandButton variant="secondary" onClick={() => navigate('/products')}>
          Go to watchlist
        </BrandButton>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.customName || product.title}
        subtitle={`Tracking since ${formatDateTime(product.createdAt)} • Last updated ${formatRelative(product.updatedAt)}`}
        action={
          <div className="flex flex-wrap gap-3">
            <BrandButton variant="ghost" icon={ArrowLeft} onClick={() => navigate(-1)}>
              Back
            </BrandButton>
            <BrandButton icon={RefreshCcw} onClick={handleRefresh} disabled={actionLoading === 'refresh'}>
              Refresh price
            </BrandButton>
            <BrandButton
              variant="secondary"
              icon={Beaker}
              onClick={handleSimulateDrop}
              disabled={actionLoading === 'simulate'}
            >
              Simulate drop
            </BrandButton>
            <BrandButton
              variant="secondary"
              icon={MailPlus}
              onClick={handleTestEmail}
              disabled={actionLoading === 'email'}
            >
              Test email
            </BrandButton>
          </div>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 space-y-4 lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={product.image || platformMeta.badge}
                alt={product.title}
                className="w-24 h-24 rounded-3xl object-cover border border-white/60"
              />
              <div>
                <p className="uppercase tracking-[0.35em] text-xs text-brand-plum/60">Current price</p>
                <h2 className="text-3xl font-display text-brand-plum">{formatCurrency(product.currentPrice)}</h2>
                <p className="text-brand-plum/60 text-sm">Target {formatCurrency(product.targetPrice)}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-brand-plum/70">Platform</p>
              <p className="flex items-center justify-end gap-2 text-brand-plum font-semibold">
                <img src={platformMeta.badge} alt={platformMeta.label} className="w-6 h-6" />
                {platformMeta.label}
              </p>
            </div>
          </div>

          {alertChips.length ? (
            <div className="flex flex-wrap gap-2">
              {alertChips.map((chip) => (
                <span
                  key={chip.label}
                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
                    chip.tone === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                      : chip.tone === 'danger'
                        ? 'bg-red-50 border-red-200 text-red-600'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-600'
                  }`}
                >
                  <chip.icon className="w-3.5 h-3.5" />
                  {chip.label}
                </span>
              ))}
            </div>
          ) : null}

          <div>
            <h3 className="text-lg font-semibold text-brand-plum mb-3 flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand-aqua" /> Price history
            </h3>
            <PriceHistoryChart data={history} />
          </div>
        </div>

        <div className="glass-panel p-6 space-y-4 relative overflow-hidden">
          <img src={STICKERS.dashboard} alt="decor" className="absolute -top-10 -right-6 w-28 opacity-20" />
          <p className="uppercase tracking-[0.3em] text-xs text-brand-plum/60">Availability trail</p>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
            {availabilityHistory.map((entry) => (
              <div key={entry._id || entry.scrapedAt} className="p-3 rounded-2xl bg-white/80 border border-white/50">
                <p className="text-sm font-semibold text-brand-plum">{entry.availability || '—'}</p>
                <p className="text-xs text-brand-plum/60">{formatDateTime(entry.scrapedAt)}</p>
              </div>
            ))}
            {!availabilityHistory.length ? (
              <div className="text-brand-plum/60 text-sm">No availability history yet.</div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-brand-plum">Platform comparisons</h3>
            <span className="text-sm text-brand-plum/60">Auto-refreshed via scraper</span>
          </div>
          {!comparison ? (
            <div className="text-sm text-brand-plum/60">Comparison data not ready yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-brand-plum/60">
                    <th className="py-2">Source</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Link</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.related?.map((item) => (
                    <tr key={item._id} className="border-t border-white/40">
                      <td className="py-3 font-semibold text-brand-plum">{item.source}</td>
                      <td className="py-3">{formatCurrency(item.currentPrice)}</td>
                      <td className="py-3">
                        <a href={item.url} target="_blank" rel="noreferrer" className="text-brand-aqua underline">
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-lg font-semibold text-brand-plum flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-brand-magenta" /> Alert log
          </h3>
          <ul className="space-y-3 text-sm text-brand-plum/80">
            <li>Alerts enabled: {product.alertsEnabled ? 'Yes' : 'No'}</li>
            <li>Fake sale flag: {product.fakeSaleFlag ? 'Triggered' : 'Normal'}</li>
            <li>Consecutive scrape failures: {product.consecutiveFailures}</li>
            <li>Last refreshed: {formatRelative(product.lastScrapedAt)}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
