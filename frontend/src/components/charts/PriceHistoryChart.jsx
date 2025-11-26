import { Line, LineChart, ResponsiveContainer, Tooltip, CartesianGrid, XAxis, YAxis } from 'recharts';

const formatLabel = (value) => {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
};

const PriceHistoryChart = ({ data = [] }) => {
  const isEmpty = !data?.length;
  const chartData = isEmpty ? [{ scrapedAt: new Date().toISOString(), price: 0 }] : data;

  return (
    <div className="h-72 w-full relative">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceLineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5a0e24" stopOpacity={1} />
              <stop offset="50%" stopColor="#bf124d" stopOpacity={1} />
              <stop offset="100%" stopColor="#67b2d8" stopOpacity={1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.2)" />
          <XAxis dataKey="scrapedAt" tickFormatter={(value) => new Date(value).getDate()} stroke="#fff" tick={{ fill: '#fff' }} />
          <YAxis tickFormatter={(value) => `₹${value}`} stroke="#fff" tick={{ fill: '#fff' }} />
          <Tooltip
            labelFormatter={(label) => formatLabel(label)}
            formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Price']}
            contentStyle={{
              background: 'rgba(10, 10, 20, 0.85)',
              borderRadius: '1rem',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff'
            }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="url(#priceLineGradient)"
            strokeWidth={3}
            dot={{ r: 3, fill: '#fff' }}
          />
        </LineChart>
      </ResponsiveContainer>
      {isEmpty ? (
        <div className="absolute inset-0 flex items-center justify-center text-brand-plum/60 text-sm bg-white/60 rounded-3xl">
          No price history yet. Trigger a refresh to start collecting data.
        </div>
      ) : null}
    </div>
  );
};

export default PriceHistoryChart;
