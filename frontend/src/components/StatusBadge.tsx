import type { ShipmentStatus } from "../types";

interface Props {
  status: ShipmentStatus;
}

function statusClass(status: ShipmentStatus): string {
  return status.toLowerCase().replace(/\s+/g, "-");
}

export default function StatusBadge({ status }: Props) {
  return <span className={"badge " + statusClass(status)}>{status}</span>;
}
