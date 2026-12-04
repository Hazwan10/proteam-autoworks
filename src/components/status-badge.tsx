import type { Status } from "@/lib/site";

const look: Record<Status, string> = {
  Pending: "bg-steel text-navy",
  Diagnosing: "bg-amber-soft text-navy",
  "In Progress": "bg-amber text-navy",
  "Ready for Pickup": "bg-green text-white",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-xs px-2.5 py-1 text-sm font-medium ${look[status]}`}>
      {status}
    </span>
  );
}
