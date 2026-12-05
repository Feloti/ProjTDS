import type { LucideIcon } from 'lucide-react';

interface StateMessageProps {
  message: string;
  icon?: LucideIcon;
  loading?: boolean;
}

export function StateMessage({ message, icon: Icon, loading = false }: StateMessageProps) {
  return (
    <div className="state" role="status">
      {loading ? (
        <span className="state-spinner" aria-hidden="true" />
      ) : (
        Icon && <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
      )}
      <p>{message}</p>
    </div>
  );
}
