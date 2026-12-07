import { forwardRef } from 'react';

export const Card = forwardRef(
  (
    {
      children,
      className = '',
      hover = false,
      clickable = false,
      padding = 'p-6',
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`
          ${padding} rounded-2xl border border-surface-200 dark:border-surface-800
          bg-white dark:bg-surface-900 shadow-xs transition-all duration-200
          ${hover ? 'hover:shadow-md hover:border-surface-300 dark:hover:border-surface-700' : ''}
          ${clickable ? 'cursor-pointer active:scale-[0.99]' : ''}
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
export default Card;
