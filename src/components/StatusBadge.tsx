import type { Database } from "@/integrations/supabase/types";

type AppointmentStatus = Database["public"]["Enums"]["appointment_status"];

const statusStyles: Record<AppointmentStatus, string> = {
  pending: "status-badge status-pending",
  approved: "status-badge status-approved",
  rejected: "status-badge status-rejected",
};

export default function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span className={statusStyles[status]}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
