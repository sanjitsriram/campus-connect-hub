import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  GraduationCap, Users, BookOpen, Calendar, Bell, Shield,
  ChevronRight, ArrowRight, Zap, BarChart3, Clock, Star, Sparkles,
  CheckCircle2, Menu, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const features = [
  { icon: BookOpen, title: 'Smart Academics', desc: 'Real-time attendance tracking, grade management, and automated GPA calculations.', color: 'from-primary to-primary/60' },
  { icon: Users, title: 'Multi-Role Access', desc: 'Tailored dashboards for Students, Professors, HODs, Admins, and Parents.', color: 'from-accent to-accent/60' },
  { icon: Calendar, title: 'Events & Timetable', desc: 'Dynamic class schedules, event calendar with registration management.', color: 'from-secondary to-secondary/60' },
  { icon: Bell, title: 'Instant Notices', desc: 'Role-targeted announcements and priority-based notifications.', color: 'from-destructive to-destructive/60' },
  { icon: Shield, title: 'Fee Management', desc: 'Complete fee lifecycle — structure setup, payment tracking, receipts.', color: 'from-primary to-accent' },
  { icon: BarChart3, title: 'Analytics & Reports', desc: 'Department-wide performance metrics and comprehensive statistics.', color: 'from-accent to-secondary' },
];

const stats = [
  { label: 'Modules', value: '10+', icon: Sparkles },
  { label: 'User Roles', value: '6', icon: Users },
  { label: 'Departments', value: '∞', icon: BookOpen },
  { label: 'Uptime', value: '99.9%', icon: Zap },
];

const benefits = [
  'Role-based access for 6 user types',
  'Real-time attendance & grade tracking',
  'Automated fee management',
  'Mobile-first responsive design',
];

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const headerBg = useTransform(scrollYProgress, [0, 0.05], [0, 1]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <motion.header
        className="fixed top-0 left-0 right-0 z-50"
        style={{ backgroundColor: `hsl(var(--background) / ${headerBg})` }}
      >
        <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:container backdrop-blur-xl border-b border-border/30">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary glow-primary">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight font-display">CampusHub</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground font-medium">Features</a>
            <a href="#stats" className="text-sm text-muted-foreground transition-colors hover:text-foreground font-medium">Why Us</a>
            <a href="#benefits" className="text-sm text-muted-foreground transition-colors hover:text-foreground font-medium">Benefits</a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="text-sm font-medium">Sign In</Button>
            </Link>
            <Link to="/login?tab=signup">
              <Button size="sm" className="gap-1.5 text-sm shadow-lg shadow-primary/20 rounded-xl">
                Get Started <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="flex h-10 w-10 items-center justify-center rounded-xl border bg-card/80 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="border-b bg-background/95 backdrop-blur-xl px-4 pb-5 pt-2 md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {[
                { href: '#features', label: 'Features' },
                { href: '#stats', label: 'Why Us' },
                { href: '#benefits', label: 'Benefits' },
              ].map(item => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex flex-col gap-2">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="outline" className="w-full h-12 rounded-xl text-sm font-medium">Sign In</Button>
              </Link>
              <Link to="/login?tab=signup" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full h-12 rounded-xl gap-2 text-sm font-medium shadow-lg shadow-primary/20">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </motion.header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28 md:pt-36 md:pb-28">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/8 blur-[100px]" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-accent/8 blur-[100px]" />
          <div className="absolute top-1/3 left-1/2 h-[300px] w-[600px] -translate-x-1/2 rounded-full bg-secondary/5 blur-[80px]" />
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(hsl(var(--border)/0.3)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--border)/0.3)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
        </div>

        <div className="container relative mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-4xl text-center"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 backdrop-blur-sm px-4 py-2 text-sm shadow-sm"
            >
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary/20">
                <Zap className="h-3 w-3 text-secondary" />
              </div>
              <span className="text-muted-foreground font-medium">Built for Engineering Colleges</span>
            </motion.div>

            <h1 className="mb-5 text-[2.25rem] leading-[1.1] font-bold tracking-tight font-display sm:text-5xl md:text-6xl lg:text-7xl">
              Your Entire Campus,{' '}
              <span className="gradient-text">One Platform</span>
            </h1>

            <p className="mx-auto mb-8 max-w-xl text-[15px] leading-relaxed text-muted-foreground sm:text-base md:text-lg md:max-w-2xl">
              A powerful college management system designed for modern engineering institutions.
              Streamline academics, finances, and communication — beautifully.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/login?tab=signup" className="w-full sm:w-auto">
                <Button size="lg" className="h-13 w-full sm:w-auto sm:min-w-[200px] gap-2 text-[15px] font-semibold shadow-xl shadow-primary/25 rounded-xl transition-all hover:shadow-2xl hover:shadow-primary/30 hover:scale-[1.02]">
                  Start Free <ChevronRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="h-13 w-full sm:w-auto sm:min-w-[200px] gap-2 text-[15px] font-semibold glass rounded-xl">
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground"
            >
              <div className="flex -space-x-2">
                {['bg-primary', 'bg-accent', 'bg-secondary', 'bg-destructive'].map((bg, i) => (
                  <div key={i} className={`h-7 w-7 rounded-full ${bg} border-2 border-background flex items-center justify-center`}>
                    <span className="text-[10px] font-bold text-white">{['P', 'S', 'F', 'H'][i]}</span>
                  </div>
                ))}
              </div>
              <span className="ml-1">Trusted by <span className="font-semibold text-foreground">500+</span> users</span>
              <div className="flex items-center gap-0.5 ml-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-secondary text-secondary" />
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Stats bar */}
          <motion.div
            id="stats"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="mx-auto mt-14 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4 md:mt-20"
          >
            {stats.map((s) => (
              <div key={s.label} className="group glass rounded-2xl p-4 text-center transition-all hover:shadow-lg hover:-translate-y-0.5">
                <s.icon className="mx-auto mb-2 h-5 w-5 text-primary/60 transition-colors group-hover:text-primary" />
                <div className="text-2xl font-bold font-display text-foreground md:text-3xl">{s.value}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5 font-medium uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/30 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mx-auto mb-12 max-w-2xl text-center"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Features
            </div>
            <h2 className="mb-4 text-2xl font-bold font-display sm:text-3xl md:text-4xl">
              Everything Your College Needs
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Powerful, purpose-built modules designed specifically for engineering college workflows.
            </p>
          </motion.div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="group relative overflow-hidden rounded-2xl border bg-card p-5 sm:p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 transition-opacity duration-500 group-hover:opacity-[0.04]`} />
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} text-white shadow-lg transition-transform group-hover:scale-110`}>
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-1.5 text-base font-semibold font-display">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <div className="grid gap-8 md:grid-cols-2 md:items-center">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent uppercase tracking-wider">
                  <CheckCircle2 className="h-3 w-3" /> Why CampusHub
                </div>
                <h2 className="mb-4 text-2xl font-bold font-display sm:text-3xl">
                  Built for scale,{' '}
                  <span className="text-primary">designed for simplicity</span>
                </h2>
                <p className="mb-6 text-sm text-muted-foreground leading-relaxed sm:text-base">
                  Unlike generic ERPs, CampusHub is purpose-built for engineering colleges with role-specific workflows.
                </p>
                <ul className="space-y-3">
                  {benefits.map((b, i) => (
                    <motion.li
                      key={b}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15">
                        <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                      </div>
                      <span className="text-sm font-medium">{b}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { emoji: '👑', label: 'Principal', desc: 'Full oversight' },
                    { emoji: '👨‍🏫', label: 'Professor', desc: 'Classes & grades' },
                    { emoji: '🎓', label: 'Student', desc: 'Academic portal' },
                    { emoji: '👪', label: 'Parent', desc: 'Track progress' },
                  ].map((role, i) => (
                    <motion.div
                      key={role.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.08 }}
                      className="rounded-2xl border bg-card p-4 text-center shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
                    >
                      <div className="mb-2 text-3xl">{role.emoji}</div>
                      <div className="text-sm font-semibold font-display">{role.label}</div>
                      <div className="text-[11px] text-muted-foreground">{role.desc}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t">
        <div className="container mx-auto px-4 py-16 sm:px-6 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary/90 to-accent p-8 text-center text-primary-foreground sm:p-10 md:p-14"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.12),transparent)]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.06),transparent)]" />
            <div className="relative z-10">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <GraduationCap className="h-7 w-7" />
              </div>
              <h2 className="mb-3 text-2xl font-bold font-display sm:text-3xl">
                Ready to Transform Your Campus?
              </h2>
              <p className="mx-auto mb-8 max-w-lg text-sm opacity-80 sm:text-base leading-relaxed">
                Join the next generation of engineering college management. Set up in minutes, not months.
              </p>
              <Link to="/login?tab=signup">
                <Button size="lg" variant="secondary" className="h-13 gap-2 text-[15px] font-semibold shadow-xl rounded-xl hover:scale-[1.02] transition-transform">
                  Get Started Now <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/20 py-8 sm:py-10">
        <div className="container mx-auto flex flex-col items-center gap-4 px-4 text-center sm:px-6 md:flex-row md:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <GraduationCap className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold">CampusHub</span>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} CampusHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
