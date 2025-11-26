const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
    <div>
      <p className="text-sm uppercase tracking-[0.35em] text-brand-plum/60">ORBIT</p>
      <h1 className="text-3xl md:text-4xl font-display text-brand-plum mb-2">{title}</h1>
      {subtitle ? <p className="text-brand-plum/70 max-w-2xl">{subtitle}</p> : null}
    </div>
    {action}
  </div>
);

export default PageHeader;
