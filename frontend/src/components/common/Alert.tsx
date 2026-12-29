import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

type AlertVariant = 'success' | 'error' | 'warning' | 'info';

const styles: Record<
  AlertVariant,
  { container: string; icon: typeof Info; iconColor: string }
> = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-900',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  warning: {
    container: 'border-warm-200 bg-warm-50 text-amber-950',
    icon: AlertTriangle,
    iconColor: 'text-warm-600',
  },
  info: {
    container: 'border-hope-200 bg-hope-50 text-hope-950',
    icon: Info,
    iconColor: 'text-hope-700',
  },
};

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
}: {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const { container, icon: Icon, iconColor } = styles[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${container} ${className}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}
