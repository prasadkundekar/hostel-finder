import { forwardRef } from 'react';

export const Input = forwardRef(
  (
    {
      label,
      type = 'text',
      placeholder,
      error,
      helperText,
      required,
      className = '',
      startIcon,
      endIcon,
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {startIcon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">{startIcon}</div>}
          <input
            ref={ref}
            type={type}
            placeholder={placeholder}
            className={`
              w-full px-4 py-2.5 rounded-xl border-2 transition-all duration-300
              bg-surface-50 dark:bg-surface-800
              border-surface-200 dark:border-surface-700
              text-surface-900 dark:text-white
              placeholder:text-surface-400 dark:placeholder:text-surface-500
              focus:border-primary-500 focus:outline-none
              disabled:opacity-50 disabled:cursor-not-allowed
              ${startIcon ? 'pl-10' : ''} ${endIcon ? 'pr-10' : ''}
              ${error ? 'border-red-500 focus:border-red-500' : ''}
              ${className}
            `}
            {...props}
          />
          {endIcon && <div className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400">{endIcon}</div>}
        </div>
        {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        {helperText && !error && <p className="mt-1 text-sm text-surface-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
