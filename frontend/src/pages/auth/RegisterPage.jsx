import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { STICKERS } from '../../lib/config.js';
import BrandButton from '../../components/ui/BrandButton.jsx';
import InputField from '../../components/ui/InputField.jsx';
import { useAuthContext } from '../../context/AuthContext.jsx';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { authenticate } = useAuthContext();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authenticate('register', form);
      toast.success('Account ready! Let’s hunt deals.');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf2f8] via-[#fde1ea] to-[#f2f7fc] flex items-center justify-center px-4 py-10">
      <div className="glass-panel max-w-5xl w-full grid md:grid-cols-2 gap-10 p-10 backdrop-blur-2xl">
        <div className="space-y-6 text-brand-plum">
         
          <h1 className="text-4xl font-display leading-snug text-brand-plum">Create your Drop HQ ✨</h1>
          <p className="text-brand-plum/70 text-base">
            Build alerts across Amazon, Flipkart, Ajio, and more with one playful interface.
          </p>
          <img src={STICKERS.addProduct} alt="Create account" className="w-60 drop-shadow-2xl" />
        </div>

        <form className="bg-white/95 rounded-3xl p-8 space-y-5 shadow-sticker" onSubmit={handleSubmit}>
          <h2 className="text-2xl font-display text-brand-plum mb-2">Register</h2>
          <InputField
            label="Full name"
            name="name"
            placeholder="Alicia DropMaster"
            icon={User}
            required
            value={form.name}
            onChange={handleChange}
          />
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
          <BrandButton type="submit" icon={UserPlus} className="w-full justify-center" disabled={loading} size="lg">
            {loading ? 'Creating...' : 'Join the Tracker'}
          </BrandButton>
          <p className="text-center text-sm text-brand-plum/60">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-magenta font-semibold">
              Login instead
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
