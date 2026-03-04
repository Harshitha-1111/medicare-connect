import { useEffect, useState } from "react";
import { CalendarDays, Clock, CheckCircle, XCircle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
type AppointmentStatus = Database["public"]["Enums"]["appointment_status"];

export default function DoctorDashboard() {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = useState<(Appointment & { patient_name?: string })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("appointments")
      .select("*")
      .eq("doctor_id", user.id)
      .order("date", { ascending: false });

    if (data) {
      const patientIds = [...new Set(data.map(a => a.patient_id))];
      const { data: patients } = await supabase.from("profiles").select("user_id, name").in("user_id", patientIds);
      const map = new Map(patients?.map(p => [p.user_id, p.name]) ?? []);
      setAppointments(data.map(a => ({ ...a, patient_name: map.get(a.patient_id) ?? "Unknown" })));
    }
    setLoading(false);
  };

  useEffect(() => { fetchAppointments(); }, [user]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if (error) {
      toast.error("Failed to update status");
      return;
    }
    toast.success(`Appointment ${status}`);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const counts = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === "pending").length,
    approved: appointments.filter(a => a.status === "approved").length,
    rejected: appointments.filter(a => a.status === "rejected").length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold">Dr. {profile?.name}</h1>
          <p className="text-muted-foreground">Manage your appointment requests</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total" value={counts.total} icon={CalendarDays} />
          <StatCard title="Pending" value={counts.pending} icon={Clock} color="text-warning" />
          <StatCard title="Approved" value={counts.approved} icon={CheckCircle} color="text-success" />
          <StatCard title="Rejected" value={counts.rejected} icon={XCircle} color="text-destructive" />
        </div>

        <div className="rounded-xl border bg-card">
          <div className="border-b px-6 py-4">
            <h2 className="font-heading font-semibold">Appointment Requests</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No appointment requests yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left text-sm text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Patient</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Reason</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="px-6 py-4 font-medium">{a.patient_name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{a.date}</td>
                      <td className="px-6 py-4 text-muted-foreground">{a.reason}</td>
                      <td className="px-6 py-4"><StatusBadge status={a.status} /></td>
                      <td className="px-6 py-4">
                        {a.status === "pending" && (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => updateStatus(a.id, "approved")}>Approve</Button>
                            <Button size="sm" variant="destructive" onClick={() => updateStatus(a.id, "rejected")}>Reject</Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
