import clsx from 'clsx';

const StatCard = ({ icon: Icon, label, value, accent = 'brand-plum', children }) => (
  <div className={clsx('sticker-card p-5 transition-all duration-300 hover:-translate-y-1', `border-${accent}/30`)}>
    <div className="flex items-center gap-3 mb-4">
      {Icon ? <Icon className="w-10 h-10 text-brand-aqua bg-white/20 rounded-2xl p-2" /> : null}
      <div>
        <p className="text-sm uppercase tracking-widest text-white/70 font-semibold">{label}</p>
        <p className="text-3xl font-bold text-white">{value}</p>
      </div>
    </div>
    {children}
  </div>
);

export default StatCard;
