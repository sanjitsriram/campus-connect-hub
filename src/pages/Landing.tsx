import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  GraduationCap, Users, BookOpen, Calendar, Bell, Shield,
  ChevronRight, ArrowRight, Zap, BarChart3, Clock, Star,
  CheckCircle2, Menu, X, Layers, Lock, Globe, Cpu, Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const features = [
  { icon: BookOpen, title: 'Academic Management', desc: 'Attendance tracking, automated GPA computation, and grade analytics across all semesters.', tag: 'Core' },
  { icon: Users, title: 'Multi-Role Architecture', desc: 'Six distinct role-based dashboards with granular permissions and personalized workflows.', tag: 'Access' },
  { icon: Calendar, title: 'Schedule & Events', desc: 'Dynamic timetable engine with conflict detection, event registration, and calendar sync.', tag: 'Planning' },
  { icon: Bell, title: 'Smart Notifications', desc: 'Role-targeted announcements with priority routing and read receipts.', tag: 'Comms' },
  { icon: Shield, title: 'Financial Suite', desc: 'End-to-end fee lifecycle — structure definition, payment gateway, receipts, and analytics.', tag: 'Finance' },
  { icon: BarChart3, title: 'Analytics Engine', desc: 'Department-wide KPIs, trend analysis, and exportable performance reports.', tag: 'Insights' },
];

const stats = [
  { label: 'Active Modules', value: '12', suffix: '+' },
  { label: 'User Roles', value: '6', suffix: '' },
  { label: 'API Uptime', value: '99.9', suffix: '%' },
  { label: 'Data Points', value: '50', suffix: 'K+' },
];

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const headerOpacity = useTransform(scrollYProgress, [0, 0.03], [0, 1]);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Navbar - glass */}
      <motion.header className="fixed top-0 left-0 right-0 z-50">
        <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:container glass-strong rounded-none border-x-0 border-t-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl btn-gradient shadow-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight font-display">
              Campus<span className="gradient-text">Hub</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {['Features', 'Metrics', 'Roles'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} className="rounded-lg px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground hover:bg-muted/50 font-medium">
                {item}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-sm font-medium rounded-lg">Sign In</Button>
            </Link>
            <Link to="/login?tab=signup">
              <button className="btn-gradient inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-sm font-semibold">
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Link>
          </div>

          <button
            className="flex h-10 w-10 items-center justify-center rounded-lg glass md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-strong border-t-0 rounded-none px-4 pb-5 pt-2 md:hidden"
          >
            <nav className="flex flex-col gap-0.5">
              {['Features', 'Metrics', 'Roles'].map(item => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted/50 hover:text-foreground">
                  {item}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full h-11 rounded-lg text-sm font-medium">Sign In</Button>
              </Link>
              <Link to="/login?tab=signup" onClick={() => setMobileMenuOpen(false)}>
                <button className="btn-gradient w-full h-11 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2">
                  Get Started <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-28 pb-20 sm:pt-36 md:pt-44 md:pb-32 blur-bg">
        {/* Soft blur orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-10 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-primary/8 blur-[140px]" />
          <div className="absolute bottom-0 left-0 h-[300px] w-[400px] rounded-full bg-accent/6 blur-[120px]" />
          <div className="absolute top-1/3 right-0 h-[250px] w-[350px] rounded-full bg-secondary/6 blur-[100px]" />
          <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.08)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.08)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black,transparent)]" />
        </div>

        <div className="container relative mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-4xl text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-sm"
            >
              <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
              <span className="text-muted-foreground font-medium text-xs sm:text-sm">Enterprise College Management Platform</span>
            </motion.div>

            <h1 className="mb-6 text-[2.5rem] leading-[1.08] font-extrabold tracking-tight font-display sm:text-5xl md:text-6xl lg:text-[4.25rem] text-balance">
              The Operating System{' '}
              <br className="hidden sm:block" />
              for <span className="gradient-text">Modern Campuses</span>
            </h1>

            <p className="mx-auto mb-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              A unified platform engineered for academic institutions. Manage admissions, academics,
              finances, and communications — all from a single, elegant interface.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/login?tab=signup" className="w-full sm:w-auto">
                <button className="btn-gradient h-12 w-full sm:w-auto sm:min-w-[200px] rounded-xl text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]">
                  Start Free Trial <ChevronRight className="h-4 w-4" />
                </button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="h-12 w-full sm:w-auto sm:min-w-[180px] gap-2 text-[15px] font-semibold rounded-xl glass border-border/60">
                  <Globe className="h-4 w-4" /> Live Demo
                </Button>
              </Link>
            </div>

            {/* Trust bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-12 flex flex-col items-center gap-3"
            >
              <span className="text-xs text-muted-foreground/60 uppercase tracking-widest font-medium">Trusted by leading departments</span>
              <div className="flex items-center gap-3 sm:gap-5">
                {['CSE', 'ECE', 'MECH', 'IT', 'EEE', 'CIVIL'].map(dept => (
                  <div key={dept} className="flex h-9 items-center justify-center rounded-lg glass px-3.5 text-xs font-bold text-muted-foreground/50 tracking-wider">
                    {dept}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section id="metrics" className="glass-strong border-x-0 rounded-none">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 divide-x divide-border/50 sm:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="py-8 sm:py-10 text-center"
              >
                <div className="text-3xl sm:text-4xl font-extrabold font-display">
                  {s.value}<span className="gradient-text">{s.suffix}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground font-medium uppercase tracking-wider">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 md:py-28 relative">
        <div className="pointer-events-none absolute top-0 right-0 h-[400px] w-[400px] rounded-full bg-accent/5 blur-[140px]" />
        <div className="container mx-auto px-4 sm:px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-semibold text-primary uppercase tracking-wider">
              <Layers className="h-3 w-3" /> Platform Modules
            </div>
            <h2 className="mb-4 text-2xl font-extrabold font-display sm:text-3xl md:text-4xl text-balance">
              Everything Your Institution <span className="gradient-text">Needs</span>
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
              Purpose-built modules designed for the operational complexity of engineering colleges.
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all group-hover:bg-primary group-hover:text-white">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60 rounded-md glass px-2.5 py-1">{f.tag}</span>
                </div>
                <h3 className="mb-2 text-base font-bold font-display">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="py-20 md:py-28 relative">
        <div className="pointer-events-none absolute bottom-0 left-0 h-[400px] w-[500px] rounded-full bg-primary/5 blur-[140px]" />
        <div className="container mx-auto px-4 sm:px-6 relative">
          <div className="mx-auto max-w-5xl">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-semibold text-accent uppercase tracking-wider">
                  <Lock className="h-3 w-3" /> Role-Based Access
                </div>
                <h2 className="mb-4 text-2xl font-extrabold font-display sm:text-3xl text-balance">
                  Six Distinct Portals,{' '}
                  <span className="gradient-text">One Platform</span>
                </h2>
                <p className="mb-8 text-sm text-muted-foreground leading-relaxed sm:text-base">
                  Every stakeholder gets a tailored experience with appropriate permissions, workflows, and data visibility.
                </p>
                <div className="space-y-3">
                  {[
                    { icon: Shield, text: 'Enterprise-grade security & RLS policies' },
                    { icon: Cpu, text: 'Real-time data sync across all portals' },
                    { icon: Zap, text: 'Sub-second response times globally' },
                    { icon: Globe, text: 'Mobile-first, works on any device' },
                  ].map((item, i) => (
                    <motion.div key={item.text} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                      className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <item.icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium">{item.text}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: '👑', label: 'Principal', desc: 'Institution oversight', gradient: 'from-secondary/10 to-accent/5' },
                    { icon: '⚙️', label: 'Admin', desc: 'System management', gradient: 'from-primary/10 to-secondary/5' },
                    { icon: '🏛️', label: 'HOD', desc: 'Department control', gradient: 'from-accent/10 to-primary/5' },
                    { icon: '👨‍🏫', label: 'Professor', desc: 'Teaching tools', gradient: 'from-primary/10 to-accent/5' },
                    { icon: '🎓', label: 'Student', desc: 'Academic portal', gradient: 'from-accent/10 to-secondary/5' },
                    { icon: '👪', label: 'Parent', desc: 'Progress tracking', gradient: 'from-secondary/10 to-primary/5' },
                  ].map((role, i) => (
                    <motion.div
                      key={role.label}
                      initial={{ opacity: 0, scale: 0.95 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                      className={cn(
                        'glass-card rounded-2xl p-4 text-center',
                        `bg-gradient-to-br ${role.gradient}`
                      )}
                    >
                      <div className="mb-2 text-2xl">{role.icon}</div>
                      <div className="text-sm font-bold font-display">{role.label}</div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">{role.desc}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl p-8 text-center text-white sm:p-12 md:p-16"
            style={{ background: 'linear-gradient(135deg, hsl(239 84% 67%), hsl(270 60% 55%), hsl(330 81% 60%))' }}
          >
            <div className="pointer-events-none absolute inset-0 noise opacity-[0.04]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.12),transparent)]" />
            <div className="relative z-10">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm border border-white/10">
                <Sparkles className="h-7 w-7" />
              </div>
              <h2 className="mb-4 text-2xl font-extrabold font-display sm:text-3xl md:text-4xl">
                Ready to Transform Your Campus?
              </h2>
              <p className="mx-auto mb-8 max-w-xl text-sm text-white/70 leading-relaxed sm:text-base">
                Join hundreds of institutions already using CampusHub to modernize their operations.
              </p>
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Link to="/login?tab=signup">
                  <button className="h-12 px-8 rounded-xl bg-white text-foreground font-semibold text-[15px] inline-flex items-center gap-2 shadow-xl transition-all hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]">
                    Start Free Trial <ArrowRight className="h-4 w-4" />
                  </button>
                </Link>
                <Link to="/login">
                  <button className="h-12 px-8 rounded-xl border border-white/20 bg-white/10 backdrop-blur-sm text-white font-semibold text-[15px] inline-flex items-center gap-2 hover:bg-white/15 transition-all">
                    Sign In
                  </button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-strong border-x-0 border-b-0 rounded-none">
        <div className="container mx-auto px-4 sm:px-6 py-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg btn-gradient">
              <GraduationCap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-bold font-display">Campus<span className="gradient-text">Hub</span></span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} CampusHub. Built for modern institutions.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
