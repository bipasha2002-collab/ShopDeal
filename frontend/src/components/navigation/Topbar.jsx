import { Menu, Moon, Sun, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuthContext } from '../../context/AuthContext.jsx';
import BrandButton from '../ui/BrandButton.jsx';

const Topbar = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuthContext();

  return (
    <header className="glass-panel flex items-center justify-between px-6 py-4 mb-6 shadow-lg">
      <div className="flex items-center gap-3">
        <button className="md:hidden text-brand-plum" onClick={onMenuToggle}>
          <Menu className="w-6 h-6" />
        </button>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-brand-plum/70">Welcome back</p>
          <h2 className="text-2xl font-display text-brand-plum">{user?.name || 'PriceDropper'}</h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <BrandButton
          variant="secondary"
          icon={theme === 'light' ? Moon : Sun}
          onClick={toggleTheme}
          size="md"
        >
          {theme === 'light' ? 'Dark' : 'Light'} mode
        </BrandButton>
        <BrandButton variant="ghost" icon={Bell} size="md" className="hidden md:flex">
          Alerts
        </BrandButton>
        <BrandButton variant="ghost" icon={LogOut} onClick={logout} size="md">
          Logout
        </BrandButton>
      </div>
    </header>
  );
};

export default Topbar;
