interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export default function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-bold text-gray-800 text-sm uppercase tracking-wide">{title}</h2>
      {action && (
        <button onClick={onAction} className="text-xs text-blue-600 font-medium hover:text-blue-800 transition-colors">
          {action}
        </button>
      )}
    </div>
  );
}
