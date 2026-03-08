import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Users, BookOpen, Calendar, Bell, Shield, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: BookOpen, title: 'Academics', desc: 'Track attendance, grades, and GPA in real-time' },
  { icon: Users, title: 'Multi-Role Access', desc: 'Dashboards for Students, Faculty, HOD, Admin & Parents' },
  { icon: Calendar, title: 'Timetable & Events', desc: 'Class schedules, college events & registrations' },
  { icon: Bell, title: 'Notices', desc: 'Instant announcements and department-wise communication' },
  { icon: Shield, title: 'Fee Management', desc: 'Track payments, dues, and generate receipts' },
  { icon: GraduationCap, title: 'Department Hub', desc: 'Manage departments, subjects & faculty assignments' },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              CampusHub
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link to="/login?tab=signup">
              <Button size="sm">
                Get Started <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="container mx-auto px-4 py-20 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-4 py-1.5 text-sm text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Engineering College Management
            </div>
            <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Your Campus,{' '}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                One Platform
              </span>
            </h1>
            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              A complete college management system for students, faculty, and administrators.
              Attendance, grades, fees, timetables, events — all in one place.
            </p>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link to="/login?tab=signup">
                <Button size="lg" className="min-w-[200px] text-base">
                  Start Now <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg" className="min-w-[200px] text-base">
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-3 text-3xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Everything Your College Needs
            </h2>
            <p className="text-muted-foreground">Powerful modules designed for engineering colleges</p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group rounded-xl border bg-card p-6 transition-all hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto flex flex-col items-center gap-2 px-4 text-center text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            <span>CampusHub — Engineering College Management System</span>
          </div>
          <p>© {new Date().getFullYear()} All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
