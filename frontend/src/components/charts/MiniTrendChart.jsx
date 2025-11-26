import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

const MiniTrendChart = ({ data = [] }) => {
  const chartData = data?.length ? data : [{ name: 'No data', price: 0, target: 0 }];

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5a0e24" stopOpacity={1} />
              <stop offset="55%" stopColor="#bf124d" stopOpacity={1} />
              <stop offset="100%" stopColor="#67b2d8" stopOpacity={1} />
            </linearGradient>
          </defs>
          <XAxis dataKey="name" hide tick={{ fill: '#fff' }} />
          <Tooltip
            contentStyle={{
              background: 'rgba(255,255,255,0.9)',
              borderRadius: '12px',
              border: '1px solid rgba(90,14,36,0.2)'
            }}
            formatter={(value) => [`₹${Number(value || 0).toLocaleString('en-IN')}`, 'Price']}
          />
          <Line type="monotone" dataKey="price" stroke="url(#priceGradient)" strokeWidth={3} dot={false} />
          <Line type="natural" dataKey="target" stroke="#ffffff" strokeDasharray="4 4" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MiniTrendChart;
