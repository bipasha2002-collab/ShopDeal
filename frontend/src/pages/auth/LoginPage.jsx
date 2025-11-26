import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { STICKERS } from '../../lib/config.js';
import BrandButton from '../../components/ui/BrandButton.jsx';
import InputField from '../../components/ui/InputField.jsx';
import { useAuthContext } from '../../context/AuthContext.jsx';

const LoginPage = () => {
  const navigate = useNavigate();
  const { authenticate } = useAuthContext();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authenticate('login', form);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-plum via-brand-magenta to-brand-aqua flex items-center justify-center px-4 py-10">
      <div className="glass-panel max-w-5xl w-full grid md:grid-cols-2 gap-10 p-10">
        <div className="space-y-6 text-brand-plum">
          <p className="uppercase tracking-[0.4em] text-xs text-brand-plum/60">PriceDropPro</p>
          <h1 className="text-4xl font-display leading-snug text-brand-plum">Welcome back 👋</h1>
          <p className="text-brand-plum/70 text-base">
            Track every rupee drop with stunning dashboards, sticker vibes, and lightning alerts.
          </p>
          <img src={STICKERS.auth} alt="Shop illustration" className="w-60 drop-shadow-2xl" />
        </div>

        <form className="bg-white/90 rounded-3xl p-8 space-y-5 shadow-sticker" onSubmit={handleSubmit}>
          <h2 className="text-2xl font-display text-brand-plum mb-2">Login</h2>
          <InputField
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            icon={Mail}
            required
            value={form.email}
            onChange={handleChange}
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            icon={Lock}
            required
            value={form.password}
            onChange={handleChange}
          />
          <BrandButton type="submit" icon={LogIn} className="w-full justify-center" disabled={loading} size="lg">
            {loading ? 'Logging in...' : 'Access Control Center'}
          </BrandButton>
          <p className="text-center text-sm text-brand-plum/60">
            New to PriceDropPro?{' '}
            <Link to="/register" className="text-brand-magenta font-semibold">
              Create account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
