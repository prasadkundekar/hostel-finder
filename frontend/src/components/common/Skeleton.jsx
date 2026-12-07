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
    <div className="space-y-2.5" {...props}>
      {skeletons.map((_, i) => (
        <div
          key={i}
          className={`
            skeleton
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
  <div className="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 overflow-hidden">
    <div className="aspect-[4/3] skeleton" />
    <div className="p-5 space-y-3">
      <div className="flex justify-between gap-4">
        <div className="h-5 w-2/3 skeleton rounded-md" />
        <div className="h-5 w-12 skeleton rounded-md" />
      </div>
      <div className="h-4 w-1/2 skeleton rounded-md" />
      <div className="h-2 w-full skeleton rounded-full" />
      <div className="flex gap-2 pt-1">
        <div className="h-6 w-16 skeleton rounded-md" />
        <div className="h-6 w-16 skeleton rounded-md" />
        <div className="h-6 w-16 skeleton rounded-md" />
      </div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} height="h-12" className="rounded-xl" />
    ))}
  </div>
);
