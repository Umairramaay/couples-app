import { tokens } from '../../styles/tokens';

type Status = 'active' | 'planned' | 'completed' | 'archived' | 'canceled';

const STATUS_MAP: Record<Status, { label: string; color: string }> = {
  active:    { label: 'Idea',      color: tokens.ink2 },
  planned:   { label: 'Planned',   color: tokens.ink2 },
  completed: { label: 'Done',      color: tokens.personal },
  archived:  { label: 'Archived',  color: tokens.ink3 },
  canceled:  { label: 'Cancelled', color: tokens.ink3 },
};

interface StatusChipProps {
  status: Status;
}

export function StatusChip({ status }: StatusChipProps) {
  const { label, color } = STATUS_MAP[status] ?? STATUS_MAP.active;
  return (
    <span
      style={{
        fontFamily: tokens.sans,
        fontSize: 11,
        color,
        letterSpacing: 0.3,
        textTransform: 'lowercase',
        fontWeight: 500,
      }}
    >
      · {label}
    </span>
  );
}
