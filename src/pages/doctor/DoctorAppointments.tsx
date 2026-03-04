import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
type AppointmentStatus = Database["public"]["Enums"]["appointment_status"];

export default function DoctorAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<(Appointment & { patient_name?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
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
    fetch();
  }, [user]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if (error) {
      toast.error("Failed to update");
      return;
    }
    toast.success(`Appointment ${status}`);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const filtered = dateFilter ? appointments.filter(a => a.date === dateFilter) : appointments;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl font-bold">All Appointments</h1>
          <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-48" />
        </div>

        <div className="rounded-xl border bg-card">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">No appointments found.</div>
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
                  {filtered.map((a) => (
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
