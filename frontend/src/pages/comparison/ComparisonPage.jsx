import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Sparkles, Wand2, RefreshCcw, Link2 } from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import InputField from '../../components/ui/InputField.jsx';
import { compareProducts } from '../../api/products.js';
import { formatCurrency } from '../../lib/formatters.js';
import { STICKERS } from '../../lib/config.js';
import Skeleton from '../../components/ui/Skeleton.jsx';

const DEFAULT_EXAMPLE = 'https://www.amazon.in/dp/B0B4F2M9X3';

const buildTargets = (raw) => {
  if (!raw) return [];
  return raw
    .split('\n')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((value) => (value.startsWith('http') ? { url: value } : { name: value }));
};

const ComparisonPage = () => {
  const [input, setInput] = useState('');
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const targets = buildTargets(input);
    if (!targets.length) {
      toast.error('Add at least one URL or keyword');
      return;
    }
    setLoading(true);
    try {
      const { data } = await compareProducts(targets);
      setResults(data.results || []);
      setSummary(data.summary || null);
      if (!data.results?.length) {
        toast('No matches yet – try another link or keyword.');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  const chartData = useMemo(() => {
    const successes = results.filter((item) => item.success && typeof item.currentPrice === 'number');
    return successes.map((item) => ({
      name: item.source || item.platform || item.input?.url || 'Entry',
      price: item.currentPrice,
      platform: item.platform
    }));
  }, [results]);

  const cheapest = useMemo(() => {
    if (!chartData.length) return null;
    return Math.min(...chartData.map((item) => item.price));
  }, [chartData]);

  const populateExample = () => {
    setInput((prev) => (prev ? `${prev}\n${DEFAULT_EXAMPLE}` : DEFAULT_EXAMPLE));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compare Prices"
        subtitle="Paste URLs or names to pit Amazon, Flipkart, Ajio, and more against each other."
        action={
          <BrandButton variant="secondary" icon={Sparkles} onClick={populateExample}>
            Add example
          </BrandButton>
        }
      />

      <div className="glass-panel p-6 space-y-6">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <InputField
            label="Product URLs or keywords"
            icon={Link2}
            placeholder="Drop multiple URLs or names on new lines"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full"
          />
          <textarea
            className="w-full rounded-3xl border border-white/50 bg-white/80 p-4 text-brand-plum focus:outline-none focus:ring-2 focus:ring-brand-aqua min-h-[140px]"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://amazon.in/...\nFlipkart keyword"
          />
          <div className="flex flex-wrap gap-3">
            <BrandButton type="submit" icon={Wand2} disabled={loading}>
              {loading ? 'Comparing...' : 'Compare now'}
            </BrandButton>
            <BrandButton type="button" variant="ghost" icon={RefreshCcw} onClick={() => setResults([])}>
              Clear
            </BrandButton>
          </div>
        </form>

        <div className="rounded-3xl bg-brand-gradient/10 border border-white/40 p-5 text-sm text-brand-plum relative overflow-hidden">
          <img src={STICKERS.comparison} alt="sticker" className="absolute -top-6 -right-6 w-28 opacity-30" />
          <p className="font-semibold">Summary</p>
          {summary ? (
            <div className="grid md:grid-cols-3 gap-4 mt-3">
              <div>
                <p className="text-brand-plum/60 text-xs">Best deal</p>
                <p className="text-xl font-display">{summary.bestDeal ? formatCurrency(summary.bestDeal) : '—'}</p>
              </div>
              <div>
                <p className="text-brand-plum/60 text-xs">Highest</p>
                <p className="text-xl font-display">{summary.highest ? formatCurrency(summary.highest) : '—'}</p>
              </div>
              <div>
                <p className="text-brand-plum/60 text-xs">Spread</p>
                <p className="text-xl font-display">{summary.spread ? formatCurrency(summary.spread) : '—'}</p>
              </div>
            </div>
          ) : (
            <p className="text-brand-plum/70">Run a comparison to populate stats.</p>
          )}
        </div>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : chartData.length ? (
          <div className="glass-panel bg-white/70 p-5">
            <h3 className="text-lg font-semibold text-brand-plum mb-3">Price bar chart</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fill: '#5a0e24' }} />
                  <YAxis tick={{ fill: '#5a0e24' }} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} cursor={{ fill: 'rgba(103,178,216,0.15)' }} />
                  <Bar dataKey="price" shape={null} radius={12}>
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.price === cheapest ? '#67b2d8' : '#bf124d'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : null}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full" />
            ))}
          </div>
        ) : results.length ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-brand-plum">Comparison table</h3>
            <div className="overflow-x-auto rounded-3xl border border-white/50">
              <table className="min-w-full text-sm text-brand-plum">
                <thead className="bg-white/60">
                  <tr>
                    <th className="py-3 px-4 text-left">Source</th>
                    <th className="py-3 px-4 text-left">Price</th>
                    <th className="py-3 px-4 text-left">Status</th>
                    <th className="py-3 px-4 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.input?.url || result.title || Math.random()} className="border-t border-white/40">
                      <td className="py-3 px-4 font-semibold">
                        {result.source || result.platform || result.title || 'Unknown'}
                      </td>
                      <td className="py-3 px-4">
                        {typeof result.currentPrice === 'number' ? formatCurrency(result.currentPrice) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {result.success ? (
                          <span className="inline-flex items-center gap-1 text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" /> Success
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-500">
                            <AlertTriangle className="w-4 h-4" /> {result.error || result.message || 'Failed'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {result.url ? (
                          <a
                            href={result.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-brand-aqua underline"
                          >
                            Visit
                          </a>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="glass-panel p-8 text-center text-brand-plum/70 space-y-4">
            <img src={STICKERS.empty} alt="Empty" className="w-28 mx-auto animate-bounce" />
            <p>No comparison data yet. Paste a couple of URLs above and hit compare.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparisonPage;
