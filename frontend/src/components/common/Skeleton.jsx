export const Skeleton = ({
  className = '',
  count = 1,
  height = 'h-4',
  width = 'w-full',
  circle = false,
  ...props
}) => {
  const skeletons = Array.from({ length: count });

  return (
    <div className="space-y-2" {...props}>
      {skeletons.map((_, i) => (
        <div
          key={i}
          className={`
            animate-pulse bg-surface-200 dark:bg-surface-700
            ${circle ? 'rounded-full' : 'rounded-lg'}
            ${height} ${width}
            ${className}
          `}
        />
      ))}
    </div>
  );
};

export const CardSkeleton = () => (
  <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 space-y-4">
    <Skeleton height="h-48" className="rounded-xl" />
    <Skeleton count={2} />
    <div className="flex gap-2">
      <Skeleton width="w-1/3" />
      <Skeleton width="w-1/4" />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} height="h-12" className="rounded-lg" />
    ))}
  </div>
);
