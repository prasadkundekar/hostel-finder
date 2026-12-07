import { forwardRef } from 'react';

const variants = {
  primary:
    'bg-primary-600 text-white hover:bg-primary-700 shadow-sm focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
  secondary:
    'bg-surface-900 text-white hover:bg-surface-800 dark:bg-surface-100 dark:text-surface-900 dark:hover:bg-white shadow-sm',
  outline:
    'border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-800 dark:text-surface-100 hover:bg-surface-50 dark:hover:bg-surface-800',
  ghost:
    'bg-transparent text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800',
  danger:
    'bg-red-600 text-white hover:bg-red-700 shadow-sm focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
};

const sizes = {
  sm: 'px-3.5 py-2 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-5 py-3 text-sm rounded-xl',
  xl: 'px-6 py-3.5 text-base rounded-xl',
};

export const Button = forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      disabled = false,
      isLoading = false,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={`
          inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150
          focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer
          ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}
        `}
        {...props}
      >
        {isLoading && (
          <span
            aria-hidden="true"
            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
