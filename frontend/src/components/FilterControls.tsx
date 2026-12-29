import { statuses } from "../types";

interface Props {
  search: string;
  status: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
}

export default function FilterControls({ search, status, onSearchChange, onStatusChange }: Props) {
  return (
    <div className="filters">
      <input
        aria-label="Search shipments"
        placeholder="Search shipments, customers, routes…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">All statuses</option>
        {statuses.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
    </div>
  );
}
