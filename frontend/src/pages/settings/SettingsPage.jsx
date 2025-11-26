import { useEffect, useMemo, useState } from 'react';
import {
  LogOut,
  RefreshCcw,
  BellRing,
  Rocket,
  MailCheck,
  Zap,
  ShieldCheck,
  MonitorSmartphone,
  Server,
  Palette
} from 'lucide-react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import BrandButton from '../../components/ui/BrandButton.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { useAuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { sendTestEmail, runManualCron } from '../../api/testing.js';
import { fetchHealthStatus } from '../../api/system.js';
import { CRON_SECRET, API_BASE_URL, STICKERS } from '../../lib/config.js';
import { formatDateTime } from '../../lib/formatters.js';


const SettingsPage = () => {
  const { user, logout, refreshUser } = useAuthContext();
  const { theme, toggleTheme } = useTheme();
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [action, setAction] = useState('');
  const [apiMessage, setApiMessage] = useState('');

  const loadHealth = async () => {
    try {
      setHealthLoading(true);
      const { data } = await fetchHealthStatus();
      setHealth(data);
    } catch (error) {
      setHealth({ status: 'error', message: error.response?.data?.message || 'Unavailable' });
    } finally {
      setHealthLoading(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const handleTestEmail = async () => {
    setAction('email');
    setApiMessage('');
    try {
      const { data } = await sendTestEmail();
      setApiMessage(`Test email sent (id: ${data?.result?.messageId || 'n/a'})`);
    } catch (error) {
      setApiMessage(error.response?.data?.message || 'Failed to send test email');
    } finally {
      setAction('');
    }
  };

  const handleCron = async (mode) => {
    setAction(mode);
    setApiMessage('');
    try {
      const { data } = await runManualCron({ mode, secret: CRON_SECRET });
      setApiMessage(data.message);
    } catch (error) {
      setApiMessage(error.response?.data?.message || 'Cron trigger failed');
    } finally {
      setAction('');
    }
  };

  const handleRefreshProfile = async () => {
    setAction('profile');
    try {
      await refreshUser();
      setApiMessage('Profile refreshed');
    } catch (error) {
      setApiMessage(error.response?.data?.message || 'Unable to refresh profile');
    } finally {
      setAction('');
    }
  };

  const profileDetails = useMemo(() => (
    [
      { label: 'Email address', value: user?.email || '—' },
      { label: 'Member since', value: user?.createdAt ? formatDateTime(user.createdAt) : '—' },
      { label: 'User Id', value: user?._id || '—' }
    ]
  ), [user]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Manage your sticker HQ profile, emails, cron triggers, and theme preferences."
        action={
          <BrandButton variant="secondary" icon={MonitorSmartphone} onClick={toggleTheme}>
            Toggle {theme === 'light' ? 'dark' : 'light'} mode
          </BrandButton>
        }
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-brand-aqua" />
            <h3 className="text-lg font-semibold text-brand-plum">Profile</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {profileDetails.map((item) => (
              <div key={item.label} className="p-4 rounded-3xl bg-white/70 border border-white/50">
                <p className="uppercase text-xs tracking-[0.3em] text-brand-plum/50">{item.label}</p>
                <p className="text-brand-plum font-semibold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <BrandButton icon={RefreshCcw} onClick={handleRefreshProfile} disabled={action === 'profile'}>
              Refresh profile
            </BrandButton>
            <BrandButton variant="ghost" icon={LogOut} onClick={logout}>
              Logout
            </BrandButton>
          </div>
        </div>

        <div className="glass-panel p-6 space-y-4 relative overflow-hidden">
          <img src={STICKERS.settings} alt="settings" className="absolute -top-8 -right-6 w-28 opacity-20 animate-bounce" />
          <h3 className="text-lg font-semibold text-brand-plum flex items-center gap-2">
            <Palette className="w-5 h-5 text-brand-magenta" /> Theme
          </h3>
          <p className="text-sm text-brand-plum/70">
            Current mode: <span className="font-semibold">{theme}</span>
          </p>
          <BrandButton variant="secondary" onClick={toggleTheme}>
            Switch to {theme === 'light' ? 'dark' : 'light'} mode
          </BrandButton>
        </div>
      </div>

      <div className="glass-panel p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <BellRing className="w-5 h-5 text-brand-magenta" />
            <div>
              <h3 className="text-lg font-semibold text-brand-plum">Notifications & Utilities</h3>
              <p className="text-sm text-brand-plum/70">Trigger backend helpers instantly for QA and demos.</p>
            </div>
          </div>
          {apiMessage ? <p className="text-sm text-brand-plum/60">{apiMessage}</p> : null}
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl bg-white/70 border border-white/50 space-y-3">
            <MailCheck className="w-5 h-5 text-brand-aqua" />
            <p className="font-semibold text-brand-plum">Send test email</p>
            <BrandButton onClick={handleTestEmail} disabled={action === 'email'}>
              Send email
            </BrandButton>
          </div>
          <div className="p-5 rounded-3xl bg-white/70 border border-white/50 space-y-3">
            <Zap className="w-5 h-5 text-brand-magenta" />
            <p className="font-semibold text-brand-plum">Run hourly cron</p>
            <BrandButton onClick={() => handleCron('hourly')} disabled={action === 'hourly'}>
              Run hourly
            </BrandButton>
          </div>
          <div className="p-5 rounded-3xl bg-white/70 border border-white/50 space-y-3">
            <Rocket className="w-5 h-5 text-brand-plum" />
            <p className="font-semibold text-brand-plum">Run daily cron</p>
            <BrandButton onClick={() => handleCron('daily')} disabled={action === 'daily'}>
              Run daily
            </BrandButton>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 space-y-5">
        <div className="flex items-center gap-3">
          <Server className="w-5 h-5 text-brand-aqua" />
          <div>
            <h3 className="text-lg font-semibold text-brand-plum">App metadata</h3>
            <p className="text-sm text-brand-plum/70">Diagnostic info for QA.</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 rounded-3xl bg-white/70 border border-white/50">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-plum/50">Version</p>
           
          </div>
          <div className="p-4 rounded-3xl bg-white/70 border border-white/50">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-plum/50">API</p>
            <p className="text-brand-plum font-semibold text-sm break-all">{API_BASE_URL}</p>
          </div>
          <div className="p-4 rounded-3xl bg-white/70 border border-white/50">
            <p className="text-xs uppercase tracking-[0.3em] text-brand-plum/50">Status</p>
            {healthLoading ? (
              <Skeleton className="h-6 w-32" />
            ) : (
              <p className={`text-sm font-semibold ${health?.status === 'ok' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {health?.status === 'ok' ? 'Online' : 'Offline'}
              </p>
            )}
            <p className="text-xs text-brand-plum/50 mt-1">
              Last ping: {health?.timestamp ? formatDateTime(health.timestamp) : '—'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
