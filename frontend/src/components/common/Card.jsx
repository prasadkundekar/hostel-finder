import { forwardRef } from 'react';

export const Card = forwardRef(
  (
    {
      children,
      className = '',
      hover = true,
      glass = false,
      clickable = false,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`
          p-5 rounded-2xl border border-surface-200 dark:border-surface-700
          bg-white dark:bg-surface-800
          transition-all duration-300
          ${hover ? 'card-hover' : ''}
          ${glass ? 'bg-white/10 dark:bg-white/5 backdrop-blur-xl border-white/20' : ''}
          ${clickable ? 'cursor-pointer active:scale-95' : ''}
          ${className}
        `}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
