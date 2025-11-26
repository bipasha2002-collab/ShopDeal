import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowDownRight, ArrowUpRight, RefreshCcw, Eye, Trash2, ListFilter } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import { fetchProducts, refreshProduct, deleteProduct } from '../../api/products.js';
import { formatCurrency, formatRelative } from '../../lib/formatters.js';
import { PLATFORM_META, STICKERS } from '../../lib/config.js';
import Skeleton from '../../components/ui/Skeleton.jsx';

const sortOptions = [
  { label: 'Priority', value: 'priority' },
  { label: 'Price change %', value: 'delta' },
  { label: 'Newest first', value: 'newest' }
];

const priceDelta = (product) => {
  if (!product?.originalPrice || !product?.currentPrice) return 0;
  const delta = ((product.originalPrice - product.currentPrice) / product.originalPrice) * 100;
  return Number.isFinite(delta) ? delta : 0;
};

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('priority');
  const [actionId, setActionId] = useState(null);
  const navigate = useNavigate();

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data } = await fetchProducts();
      setProducts(data.products || []);
    } catch {
      toast.error('Unable to load your tracked products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const sortedProducts = useMemo(() => {
    const items = [...products];
    return items.sort((a, b) => {
      if (sortBy === 'delta') {
        return priceDelta(b) - priceDelta(a);
      }
      if (sortBy === 'newest') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (sortBy === 'priority') {
        return Number(b.isHighPriority) - Number(a.isHighPriority);
      }
      return 0;
    });
  }, [products, sortBy]);

  const handleRefresh = async (id) => {
    setActionId(id);
    try {
      await refreshProduct(id);
      toast.success('Price refreshed');
      await loadProducts();
    } catch {
      toast.error('Refresh failed');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this product from your mission control?')) return;
    setActionId(id);
    try {
      await deleteProduct(id);
      toast.success('Product removed');
      setProducts((prev) => prev.filter((item) => item._id !== id));
    } catch {
      toast.error('Unable to delete product');
    } finally {
      setActionId(null);
    }
  };

  const renderStatusPill = (product) => {
    const onSale = product.currentPrice && product.targetPrice && product.currentPrice <= product.targetPrice;
    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
          onSale
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-amber-50 text-amber-700 border-amber-200'
        }`}
      >
        {onSale ? 'ON SALE' : 'NOT ON SALE'}
      </span>
    );
  };

  return (
    <div>
      <PageHeader
        title="My Products"
        subtitle="Sticker-stacked watchlist of every price-drop experiment you're running."
        action={
          <BrandButton onClick={() => navigate('/products/add')} variant="primary">
            Add tracker
          </BrandButton>
        }
      />

      <div className="glass-panel p-6 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3 text-brand-plum">
          <img src={STICKERS.dashboard} alt="stickers" className="w-16 hidden sm:block" />
          <div>
            <p className="uppercase tracking-[0.35em] text-xs text-brand-plum/60">Control</p>
            <h3 className="text-2xl font-display">Live Watchlist</h3>
            <p className="text-sm text-brand-plum/70">{products.length} tracked products</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-brand-plum/80 bg-white/70 rounded-2xl px-3 py-2">
            <ListFilter className="w-4 h-4" />
            <select
              className="bg-transparent focus:outline-none"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <BrandButton variant="secondary" icon={RefreshCcw} disabled={loading} onClick={loadProducts}>
            Refresh list
          </BrandButton>
        </div>
      </div>

      <div className="grid gap-5">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-full" />
          ))
        ) : !products.length ? (
          <div className="glass-panel p-10 text-center text-brand-plum/70 space-y-4">
            <img src={STICKERS.empty} alt="Empty watchlist" className="w-28 mx-auto animate-bounce" />
            <p className="text-lg font-semibold">No products yet</p>
            <p>Add your first URL and we will start stalking prices immediately.</p>
            <BrandButton onClick={() => navigate('/products/add')} variant="secondary">
              Add product
            </BrandButton>
          </div>
        ) : (
          sortedProducts.map((product) => {
            const meta = PLATFORM_META[product.platform] || PLATFORM_META.generic;
            const delta = priceDelta(product);
            return (
              <div
                key={product._id}
                className="sticker-card p-5 flex flex-col gap-4 lg:flex-row lg:items-center hover:scale-[1.01] transition-transform duration-300"
              >
                <div className="flex items-start gap-4 flex-1">
                  <img
                    src={product.image || meta.badge}
                    alt={product.title}
                    className="w-20 h-20 object-cover rounded-2xl border border-white/40 shadow-md"
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-xl font-semibold text-brand-plum">
                        {product.customName || product.title}
                      </h3>
                      {renderStatusPill(product)}
                      {product.isHighPriority ? (
                        <span className="text-xs font-semibold uppercase tracking-wide text-white bg-brand-magenta/80 px-2 py-1 rounded-full">
                          Priority
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-brand-plum/70 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <ArrowDownRight className="w-4 h-4 text-brand-aqua" />
                        {formatCurrency(product.currentPrice)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ArrowUpRight className="w-4 h-4 text-brand-berry" /> Target {formatCurrency(product.targetPrice)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <img src={meta.badge} alt={meta.label} className="w-5 h-5" />
                        {meta.label}
                      </span>
                      <span>
                        Updated {formatRelative(product.updatedAt)}
                      </span>
                    </div>
                    <div className="text-sm text-brand-plum/70">
                      {delta ? (
                        <span className="inline-flex items-center gap-1">
                          {(delta > 0 ? '+' : '') + delta.toFixed(1)}% vs retail
                        </span>
                      ) : (
                        'Tracking baseline prices'
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-stretch lg:self-auto">
                  <BrandButton
                    variant="secondary"
                    icon={RefreshCcw}
                    disabled={actionId === product._id}
                    onClick={() => handleRefresh(product._id)}
                  >
                    Refresh now
                  </BrandButton>
                  <BrandButton
                    variant="ghost"
                    icon={Eye}
                    onClick={() => navigate(`/products/${product._id}`)}
                  >
                    View details
                  </BrandButton>
                  <BrandButton
                    variant="ghost"
                    icon={Trash2}
                    className="text-red-500 hover:bg-red-500/10"
                    disabled={actionId === product._id}
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </BrandButton>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
