import { Loader2 } from 'lucide-react';
import { STICKERS } from '../lib/config';

const SplashLoader = ({ label = 'Warming up your deals...' }) => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-6 bg-gradient-to-br from-brand-plum via-brand-magenta to-brand-aqua text-white">
    <img src={STICKERS.dashboard} alt="PriceDropPro" className="w-40 animate-bounce drop-shadow-2xl" />
    <div className="flex items-center gap-3 text-xl font-semibold">
      <Loader2 className="animate-spin" />
      {label}
    </div>
  </div>
);

export default SplashLoader;
