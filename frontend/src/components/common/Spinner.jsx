export const Spinner = ({
  size = 'md',
  variant = 'primary',
  className = '',
}) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const colors = {
    primary: 'border-primary-500',
    white: 'border-white',
    secondary: 'border-secondary-500',
  };

  return (
    <div
      className={`
        border-4 rounded-full animate-spin
        ${sizes[size]} ${colors[variant]}
        border-transparent border-t-current
        ${className}
      `}
    />
  );
};

export const LoadingOverlay = ({ isLoading, children }) => {
  if (!isLoading) return children;

  return (
    <div className="relative">
      <div className="opacity-50 pointer-events-none">{children}</div>
      <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 rounded-lg backdrop-blur-sm">
        <Spinner size="lg" variant="primary" />
      </div>
    </div>
  );
};
