import { cn } from '../../utils/cn';

const TONE_CLASSES = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
  neutral: 'bg-slate-100 text-slate-700',
  info: 'bg-blue-100 text-blue-800',
};

export default function StatusBadge({ label, tone = 'neutral', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        TONE_CLASSES[tone] || TONE_CLASSES.neutral,
        className
      )}
    >
      {label}
    </span>
  );
}
