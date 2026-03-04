import { Link } from "react-router-dom";
import { Heart, CalendarDays, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function Index() {
  const { user, role } = useAuth();

  const dashboardLink = user
    ? role === "doctor" ? "/doctor" : "/patient"
    : "/login";

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b bg-card">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="font-heading text-xl font-bold">MediCare Connect</span>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild>
                <Link to={dashboardLink}>Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild><Link to="/login">Sign In</Link></Button>
                <Button asChild><Link to="/register">Get Started</Link></Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
          Smart Hospital<br />
          <span className="text-primary">Appointment Management</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Seamlessly connect patients with doctors. Book, manage, and track appointments with an intuitive, modern platform.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <Button size="lg" asChild>
            <Link to="/register">Create Account <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign In</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 pb-24">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { icon: CalendarDays, title: "Easy Scheduling", desc: "Book appointments with available doctors in just a few clicks." },
            { icon: Shield, title: "Secure & Private", desc: "Role-based access ensures your medical data stays protected." },
            { icon: Heart, title: "Patient-Centered", desc: "Track appointment status and manage your healthcare journey." },
          ].map((f) => (
            <div key={f.title} className="stat-card text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-heading text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
