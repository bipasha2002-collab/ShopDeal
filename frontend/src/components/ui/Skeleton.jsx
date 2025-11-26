import clsx from 'clsx';

const Skeleton = ({ className }) => (
  <div className={clsx('animate-pulse bg-white/60 dark:bg-brand-berry/40 rounded-3xl', className)} />
);

export default Skeleton;
