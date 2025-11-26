import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Link2, Tag, Type, Rocket, Star, ToggleLeft } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import InputField from '../../components/ui/InputField.jsx';
import { createProduct, previewProduct } from '../../api/products.js';
import { STICKERS, PLATFORM_META } from '../../lib/config.js';
import { formatCurrency } from '../../lib/formatters.js';

const AddProductPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ url: '', customName: '', desiredPrice: '', isHighPriority: false });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [lastPreviewUrl, setLastPreviewUrl] = useState('');

  const handleChange = (evt) => {
    const { name, value, type, checked } = evt.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  useEffect(() => {
    if (!form.url || form.url === lastPreviewUrl) return undefined;
    const handler = setTimeout(async () => {
      try {
        setPreviewLoading(true);
        const { data } = await previewProduct(form.url);
        setPreview(data.preview);
        setLastPreviewUrl(form.url);
      } catch (error) {
        if (form.url) {
          toast.error(error.response?.data?.message || 'Unable to fetch preview');
        }
      } finally {
        setPreviewLoading(false);
      }
    }, 650);

    return () => clearTimeout(handler);
  }, [form.url, lastPreviewUrl]);

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    if (!form.url) {
      toast.error('Product URL is required');
      return;
    }
    setLoading(true);
    try {
      await createProduct({
        url: form.url,
        customName: form.customName || undefined,
        desiredPrice: form.desiredPrice ? Number(form.desiredPrice) : undefined,
        isHighPriority: form.isHighPriority
      });
      toast.success('Product added to watchlist');
      navigate('/products');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const platformMeta = useMemo(() => {
    const key = preview?.platform?.toLowerCase();
    return (key && PLATFORM_META[key]) || PLATFORM_META.generic;
  }, [preview]);

  return (
    <div>
      <PageHeader
        title="Add Product"
        subtitle="Paste a link, sprinkle sticker magic, and deploy an instant price mission."
        action={<img src={STICKERS.addProduct} alt="Add product" className="w-28 hidden md:block" />}
      />

      <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
        <form className="glass-panel p-6 space-y-5" onSubmit={handleSubmit}>
          <div className="flex items-center gap-3">
            <div>
              <p className="uppercase tracking-[0.3em] text-xs text-brand-plum/60">Step 01</p>
              <h3 className="text-2xl font-display text-brand-plum">Paste product URL</h3>
            </div>
          </div>

          <InputField
            label="Product URL"
            name="url"
            placeholder="https://amazon.in/..."
            icon={Link2}
            required
            value={form.url}
            onChange={handleChange}
          />

          <InputField
            label="Custom name"
            name="customName"
            placeholder="Gaming laptop"
            icon={Type}
            value={form.customName}
            onChange={handleChange}
          />

          <InputField
            label="Desired price"
            name="desiredPrice"
            type="number"
            placeholder="₹"
            icon={Tag}
            value={form.desiredPrice}
            onChange={handleChange}
          />

          <label className="flex items-center gap-3 text-brand-plum font-medium">
            <input
              type="checkbox"
              name="isHighPriority"
              checked={form.isHighPriority}
              onChange={handleChange}
              className="w-5 h-5 rounded-lg border-brand-plum"
            />
            High priority tracker
          </label>

          <div className="flex items-center gap-3">
            <BrandButton type="submit" size="lg" icon={Rocket} className="flex-1" disabled={loading}>
              {loading ? 'Adding...' : 'Launch tracker'}
            </BrandButton>
            <BrandButton type="button" variant="ghost" onClick={() => navigate('/products')}>
              Cancel
            </BrandButton>
          </div>
        </form>

        <div className="glass-panel p-6 space-y-4 relative overflow-hidden">
          <div className="absolute -top-6 -right-8 opacity-30 rotate-12">
            <img src={STICKERS.addProduct} alt="sticker" className="w-32" />
          </div>
          <p className="uppercase tracking-[0.3em] text-xs text-brand-plum/60">Live preview</p>
          {previewLoading ? (
            <div className="text-brand-plum/70">Scanning storefronts...</div>
          ) : !preview ? (
            <div className="text-brand-plum/70">
              Paste a link to auto-detect title, platform, and current price.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img src={preview.image || platformMeta.badge} alt={preview.title} className="w-20 h-20 rounded-2xl object-cover" />
                <div>
                  <h3 className="text-xl font-semibold text-brand-plum">{preview.title}</h3>
                  <p className="text-sm text-brand-plum/70 flex items-center gap-1">
                    <img src={platformMeta.badge} alt={platformMeta.label} className="w-5 h-5" />
                    {platformMeta.label}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 text-sm text-brand-plum">
                <span className="px-3 py-1 rounded-full bg-white/70 border border-white/60 flex items-center gap-1">
                  <Star className="w-4 h-4 text-brand-magenta" />
                  {preview.currentPrice ? formatCurrency(preview.currentPrice) : 'Price TBD'}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/70 border border-white/60 flex items-center gap-1">
                  <ToggleLeft className="w-4 h-4 text-brand-aqua" />
                  Suggested target {preview.suggestedTarget ? formatCurrency(preview.suggestedTarget) : '—'}
                </span>
              </div>
              <p className="text-sm text-brand-plum/70">{preview.availability || preview.message || 'Fresh scrape complete.'}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;
