import clsx from 'clsx';

const variants = {
  primary: 'bg-gradient-to-r from-brand-plum via-brand-magenta to-brand-aqua text-white shadow-lg shadow-brand-plum/30 hover:shadow-2xl',
  secondary: 'bg-white/80 text-brand-plum border border-brand-plum/40 hover:bg-white/90',
  outline: 'border border-white/40 text-white hover:border-white hover:bg-white/10',
  ghost: 'text-brand-plum hover:bg-brand-plum/10'
};

const sizes = {
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-3 text-base'
};

const BrandButton = ({ variant = 'primary', size = 'md', className, icon: Icon, children, ...props }) => (
  <button
    type="button"
    className={clsx(
      'inline-flex items-center gap-2 rounded-2xl font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed backdrop-blur-md',
      variants[variant],
      sizes[size],
      className
    )}
    {...props}
  >
    {Icon ? <Icon className="w-4 h-4" /> : null}
    {children}
  </button>
);

export default BrandButton;
