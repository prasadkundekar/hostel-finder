import { forwardRef, useId } from 'react';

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
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none">
              {startIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            placeholder={placeholder}
            required={required}
            aria-invalid={Boolean(error)}
            className={`
              w-full px-3.5 py-2.5 rounded-xl border transition-colors text-sm
              bg-white dark:bg-surface-900
              border-surface-300 dark:border-surface-700
              text-surface-900 dark:text-white
              placeholder:text-surface-400 dark:placeholder:text-surface-500
              focus:border-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:outline-none
              disabled:opacity-60 disabled:bg-surface-100 dark:disabled:bg-surface-800 disabled:cursor-not-allowed
              ${startIcon ? 'pl-10' : ''} ${endIcon ? 'pr-10' : ''}
              ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
              ${className}
            `}
            {...props}
          />
          {endIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-400">
              {endIcon}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-surface-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
