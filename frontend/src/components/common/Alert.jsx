import {
  HiOutlineCheckCircle,
  HiOutlineExclamationCircle,
  HiOutlineInformationCircle,
  HiOutlineXCircle,
} from 'react-icons/hi';

const styles = {
  info: {
    wrap: 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 text-primary-900 dark:text-primary-200',
    icon: HiOutlineInformationCircle,
  },
  success: {
    wrap: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
    icon: HiOutlineCheckCircle,
  },
  warning: {
    wrap: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200',
    icon: HiOutlineExclamationCircle,
  },
  error: {
    wrap: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200',
    icon: HiOutlineXCircle,
  },
};

export const Alert = ({ variant = 'info', title, children, className = '' }) => {
  const cfg = styles[variant] || styles.info;
  const Icon = cfg.icon;

  return (
    <div role="alert" className={`flex items-start gap-3 p-4 rounded-xl border text-sm ${cfg.wrap} ${className}`}>
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="opacity-90">{children}</div>}
      </div>
    </div>
  );
};

