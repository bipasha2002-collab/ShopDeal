import { useEffect, useMemo, useState } from 'react';
import { TrendingDown, BellRing, Radar, Rocket } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import { STICKERS } from '../../lib/config.js';
import { fetchDashboardSnapshot, fetchProducts } from '../../api/products.js';
import { useAsync } from '../../hooks/useAsync.js';
import { formatCurrency, formatRelative } from '../../lib/formatters.js';
import MiniTrendChart from '../../components/charts/MiniTrendChart.jsx';

const DashboardPage = () => {
  const [products, setProducts] = useState([]);
  const { data: snapshot, loading } = useAsync(async () => {
    const [snapshotRes, productsRes] = await Promise.all([fetchDashboardSnapshot(), fetchProducts()]);
    setProducts(productsRes.data.products);
    return snapshotRes.data;
  }, []);

  useEffect(() => {
    if (!loading && !snapshot) {
      toast.error('Unable to load dashboard snapshot');
    }
  }, [loading, snapshot]);

  const chartData = useMemo(() => {
    if (!products?.length) return [];
    return products.slice(0, 7).map((product) => ({
      name: product.customName || product.title,
      price: product.currentPrice,
      target: product.targetPrice
    }));
  }, [products]);

  return (
    <div>
      <PageHeader
        title="Mission Control"
        subtitle="Glance over your tracking universe, alerts, and price trends."
        action={<BrandButton variant="primary">Add Product</BrandButton>}
      />

      <div className="grid md:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Rocket} label="Tracked items" value={snapshot?.totals?.tracked || '—'}>
          <p className="text-white/70 text-sm">Across Amazon, Flipkart, Myntra etc.</p>
        </StatCard>
        <StatCard icon={TrendingDown} label="Price drops" value={snapshot?.totals?.priceDrops || '—'}>
          <p className="text-white/70 text-sm">Items that smashed target price.</p>
        </StatCard>
        <StatCard icon={BellRing} label="Fake sales" value={snapshot?.totals?.fakeSales || '—'}>
          <p className="text-white/70 text-sm">Tracking suspicious hikes.</p>
        </StatCard>
        <StatCard icon={Radar} label="Scraped today" value={snapshot?.todayScrapes?.length || '—'}>
          <p className="text-white/70 text-sm">Already refreshed in last 24h.</p>
        </StatCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-display text-brand-plum">Trend flash</h3>
            <img src={STICKERS.dashboard} alt="trend" className="w-16" />
          </div>
          <MiniTrendChart data={chartData} />
        </div>
        <div className="glass-panel p-6 col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xl font-display text-brand-plum">Recent drops</h3>
            <BrandButton variant="ghost" size="md">
              View all
            </BrandButton>
          </div>
          <div className="space-y-4 max-h-64 overflow-auto pr-2">
            {products.slice(0, 5).map((product) => (
              <div key={product._id} className="flex items-center justify-between p-4 rounded-2xl bg-white/70">
                <div>
                  <p className="font-semibold text-brand-plum">{product.customName || product.title}</p>
                  <p className="text-sm text-brand-plum/60">Last updated {formatRelative(product.updatedAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-display text-brand-plum">{formatCurrency(product.currentPrice)}</p>
                  <p className="text-xs text-brand-plum/50">Target {formatCurrency(product.targetPrice)}</p>
                </div>
              </div>
            ))}
            {!products.length ? (
              <div className="text-center text-brand-plum/60">No products yet! Add your first tracking.</div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
