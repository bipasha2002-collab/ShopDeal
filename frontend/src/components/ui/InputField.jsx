import clsx from 'clsx';

const InputField = ({ label, icon: Icon, error, className, ...props }) => (
  <label className={clsx('flex flex-col gap-2 text-sm font-medium text-brand-plum/80', className)}>
    <span className="uppercase tracking-[0.3em] text-xs text-brand-plum/60">{label}</span>
    <div className={clsx('flex items-center gap-2 rounded-2xl border bg-white/90 px-4 py-3 shadow-inner focus-within:ring-2 focus-within:ring-brand-aqua', error && 'border-red-400')}> 
      {Icon ? <Icon className="w-4 h-4 text-brand-plum/60" /> : null}
      <input
        className="w-full bg-transparent text-base text-brand-plum placeholder:text-brand-plum/40 focus:outline-none"
        {...props}
      />
    </div>
    {error ? <span className="text-xs text-red-500">{error}</span> : null}
  </label>
);

export default InputField;
