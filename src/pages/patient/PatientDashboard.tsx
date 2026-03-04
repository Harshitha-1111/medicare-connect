import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock, CheckCircle, XCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Appointment = Database["public"]["Tables"]["appointments"]["Row"];

export default function PatientDashboard() {
  const { user, profile } = useAuth();
  const [appointments, setAppointments] = useState<(Appointment & { doctor_name?: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchAppointments = async () => {
      const { data } = await supabase
        .from("appointments")
        .select("*")
        .eq("patient_id", user.id)
        .order("date", { ascending: false })
        .limit(5);
      
      if (data) {
        // Fetch doctor names
        const doctorIds = [...new Set(data.map(a => a.doctor_id))];
        const { data: doctors } = await supabase
          .from("profiles")
          .select("user_id, name")
          .in("user_id", doctorIds);
        
        const doctorMap = new Map(doctors?.map(d => [d.user_id, d.name]) ?? []);
        setAppointments(data.map(a => ({ ...a, doctor_name: doctorMap.get(a.doctor_id) ?? "Unknown" })));
      }
      setLoading(false);
    };
    fetchAppointments();
  }, [user]);

  const counts = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === "pending").length,
    approved: appointments.filter(a => a.status === "approved").length,
    rejected: appointments.filter(a => a.status === "rejected").length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold">Welcome, {profile?.name}!</h1>
            <p className="text-muted-foreground">Here's your appointment overview</p>
          </div>
          <Button asChild>
            <Link to="/patient/book"><Plus className="mr-2 h-4 w-4" /> Book Appointment</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total" value={counts.total} icon={CalendarDays} />
          <StatCard title="Pending" value={counts.pending} icon={Clock} color="text-warning" />
          <StatCard title="Approved" value={counts.approved} icon={CheckCircle} color="text-success" />
          <StatCard title="Rejected" value={counts.rejected} icon={XCircle} color="text-destructive" />
        </div>

        <div className="rounded-xl border bg-card">
          <div className="border-b px-6 py-4">
            <h2 className="font-heading font-semibold">Recent Appointments</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : appointments.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No appointments yet. <Link to="/patient/book" className="text-primary hover:underline">Book one now!</Link>
            </div>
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
                  {appointments.map((a) => (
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
