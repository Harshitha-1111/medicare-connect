import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import DashboardLayout from "@/components/DashboardLayout";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Appointment = Database["public"]["Tables"]["appointments"]["Row"];

export default function PatientAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<(Appointment & { doctor_name?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("*")
        .eq("patient_id", user.id)
        .order("date", { ascending: false });

      if (data) {
        const doctorIds = [...new Set(data.map(a => a.doctor_id))];
        const { data: doctors } = await supabase.from("profiles").select("user_id, name").in("user_id", doctorIds);
        const map = new Map(doctors?.map(d => [d.user_id, d.name]) ?? []);
        setAppointments(data.map(a => ({ ...a, doctor_name: map.get(a.doctor_id) ?? "Unknown" })));
      }
      setLoading(false);
    };
    fetch();
  }, [user]);

  const filtered = dateFilter
    ? appointments.filter(a => a.date === dateFilter)
    : appointments;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-2xl font-bold">My Appointments</h1>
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
                    <th className="px-6 py-3 font-medium">Doctor</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Reason</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a.id} className="border-b last:border-0">
                      <td className="px-6 py-4 font-medium">{a.doctor_name}</td>
                      <td className="px-6 py-4 text-muted-foreground">{a.date}</td>
                      <td className="px-6 py-4 text-muted-foreground">{a.reason}</td>
                      <td className="px-6 py-4"><StatusBadge status={a.status} /></td>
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
