import { NavLink } from 'react-router-dom';
import { ChartLine, Bell, Settings, Layers, PlusCircle, ListChecks, ShieldCheck } from 'lucide-react';
import clsx from 'clsx';
import { STICKERS } from '../../lib/config';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: ChartLine },
  { to: '/products', label: 'Watchlist', icon: ListChecks },
  { to: '/products/add', label: 'Add Product', icon: PlusCircle },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/compare', label: 'Compare', icon: Layers },
  { to: '/settings', label: 'Settings', icon: Settings }
];

const Sidebar = ({ isMobile = false, onNavigate }) => (
  <aside
    className={clsx(
      'flex flex-col bg-brand-plum/95 text-white rounded-3xl p-6 shadow-sticker border border-white/10',
      isMobile ? 'h-full' : 'hidden md:flex w-72 sticky top-4 h-[calc(100vh-2rem)]'
    )}
  >
    <div className="flex items-center gap-3 mb-10">
      <img src={STICKERS.dashboard} alt="PriceDropPro" className="w-14 drop-shadow-xl" />
      <div>
        <p className="text-sm text-white/70">PriceDropPro</p>
        <h1 className="text-2xl font-display">Deal HQ</h1>
      </div>
    </div>
    <nav className="flex-1 space-y-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold transition-all',
              isActive
                ? 'bg-white text-brand-plum shadow-lg'
                : 'text-white/70 hover:bg-white/10'
            )
          }
          onClick={() => onNavigate?.()}
        >
          <item.icon className="w-5 h-5" />
          {item.label}
        </NavLink>
      ))}
    </nav>
    <div className="rounded-3xl bg-gradient-to-br from-brand-berry to-brand-magenta p-4 text-sm">
      <p className="font-semibold mb-1">Pro tip</p>
      <p className="text-white/80">Trigger a fake drop from Settings → Testing to verify alerts instantly.</p>
      <ShieldCheck className="w-8 h-8 mt-3 text-white" />
    </div>
  </aside>
);

export default Sidebar;
