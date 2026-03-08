import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, Users, BookOpen, Calendar, Bell, Shield,
  ChevronRight, ArrowRight, Zap, BarChart3, Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: BookOpen, title: 'Smart Academics', desc: 'Real-time attendance tracking, grade management, and automated GPA calculations across all semesters.', color: 'from-primary to-primary/60' },
  { icon: Users, title: 'Multi-Role Access', desc: 'Tailored dashboards for Students, Professors, HODs, Admins, and Parents — everyone sees what matters.', color: 'from-accent to-accent/60' },
  { icon: Calendar, title: 'Events & Timetable', desc: 'Dynamic class schedules, college event calendar with registration, and exam timetable management.', color: 'from-secondary to-secondary/60' },
  { icon: Bell, title: 'Instant Notices', desc: 'Role-targeted announcements, department-wise communication, and priority-based notifications.', color: 'from-destructive to-destructive/60' },
  { icon: Shield, title: 'Fee Management', desc: 'Complete fee lifecycle — structure setup, payment tracking, due alerts, and receipt generation.', color: 'from-primary to-accent' },
  { icon: BarChart3, title: 'Analytics & Reports', desc: 'Department-wide performance metrics, attendance reports, and comprehensive college statistics.', color: 'from-accent to-secondary' },
];

const stats = [
  { label: 'Modules', value: '10+' },
  { label: 'User Roles', value: '5' },
  { label: 'Departments', value: '∞' },
  { label: 'Uptime', value: '99.9%' },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 glass">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary glow-primary">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight font-display">CampusHub</span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</a>
            <a href="#stats" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Why Us</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-sm">Sign In</Button>
            </Link>
            <Link to="/login?tab=signup">
              <Button size="sm" className="gap-1.5 text-sm shadow-lg shadow-primary/20">
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-24 md:pb-32">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-accent/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-secondary/3 blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="mx-auto max-w-4xl text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/60 backdrop-blur-sm px-4 py-1.5 text-sm"
            >
              <Zap className="h-3.5 w-3.5 text-secondary" />
              <span className="text-muted-foreground">Built for Engineering Colleges</span>
            </motion.div>

            <h1 className="mb-6 text-4xl font-bold tracking-tight font-display leading-[1.1] md:text-6xl lg:text-7xl">
              Your Entire Campus,{' '}
              <span className="gradient-text">One Platform</span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-base text-muted-foreground md:text-lg leading-relaxed">
              A powerful college management system designed for modern engineering institutions.
              Streamline attendance, grades, fees, events, and communication — all in one beautiful interface.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/login?tab=signup">
                <Button size="lg" className="h-12 min-w-[200px] gap-2 text-base shadow-xl shadow-primary/25 transition-all hover:shadow-2xl hover:shadow-primary/30">
                  Start Free <ChevronRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="h-12 min-w-[200px] gap-2 text-base glass">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            id="stats"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mx-auto mt-16 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4 md:mt-20"
          >
            {stats.map((s) => (
              <div key={s.label} className="glass rounded-2xl p-4 text-center">
                <div className="text-2xl font-bold font-display text-primary md:text-3xl">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <div className="mb-3 text-sm font-medium text-primary">FEATURES</div>
            <h2 className="mb-4 text-3xl font-bold font-display md:text-4xl">
              Everything Your College Needs
            </h2>
            <p className="text-muted-foreground">
              Powerful, purpose-built modules designed specifically for engineering college workflows.
            </p>
          </motion.div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group relative overflow-hidden rounded-2xl border bg-card p-6 card-hover"
              >
                {/* Subtle gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 transition-opacity duration-500 group-hover:opacity-[0.03]`} />
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-lg`}>
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 text-base font-semibold font-display">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t">
        <div className="container mx-auto px-4 py-16 md:py-24 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 p-8 text-center text-primary-foreground md:p-14"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
            <GraduationCap className="mx-auto mb-4 h-10 w-10 opacity-80" />
            <h2 className="mb-3 text-2xl font-bold font-display md:text-3xl">
              Ready to Transform Your Campus?
            </h2>
            <p className="mx-auto mb-8 max-w-lg text-sm opacity-80 md:text-base">
              Join the next generation of engineering college management. Set up in minutes, not months.
            </p>
            <Link to="/login?tab=signup">
              <Button size="lg" variant="secondary" className="h-12 gap-2 text-base shadow-xl">
                Get Started Now <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto flex flex-col items-center gap-3 px-4 text-center md:flex-row md:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCap className="h-4 w-4 text-primary" />
            <span className="font-display font-medium">CampusHub</span>
            <span className="hidden md:inline">— Engineering College Management</span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
