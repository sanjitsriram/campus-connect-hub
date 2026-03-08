import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { GraduationCap, Loader2, Mail, Lock, User, ArrowLeft, Eye, EyeOff, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email').max(255),
  password: z.string().min(6, 'Min 6 characters').max(128),
});

const signupSchema = loginSchema.extend({
  fullName: z.string().trim().min(1, 'Name is required').max(100),
  role: z.enum(['student', 'professor', 'hod', 'admin', 'parent', 'principal']),
});

const Login = () => {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(searchParams.get('tab') === 'signup');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<string>('student');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    const { error } = await lovable.auth.signInWithOAuth('google', {
      redirect_uri: window.location.origin,
    });
    setGoogleLoading(false);
    if (error) toast.error('Google sign-in failed');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) { toast.error(parsed.error.errors[0].message); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
    setLoading(false);
    if (error) { toast.error(error.message); } else { navigate('/dashboard'); }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signupSchema.safeParse({ email, password, fullName, role });
    if (!parsed.success) { toast.error(parsed.error.errors[0].message); return; }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { data: { full_name: parsed.data.fullName }, emailRedirectTo: window.location.origin },
    });
    if (error) { toast.error(error.message); setLoading(false); return; }
    if (data.user) {
      await supabase.from('user_roles').insert({ user_id: data.user.id, role: parsed.data.role as any });
    }
    setLoading(false);
    toast.success('Account created! You can now sign in.');
    setIsSignup(false);
  };

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row">
      {/* Left panel — branding (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 lg:w-[55%] relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent items-center justify-center p-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.08),transparent)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.05),transparent)]" />
        {/* Subtle grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-lg text-primary-foreground"
        >
          <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="mb-4 text-4xl font-bold font-display leading-tight lg:text-5xl">
            Welcome to<br />CampusHub
          </h1>
          <p className="text-base opacity-80 leading-relaxed lg:text-lg">
            Your complete engineering college management platform. Manage academics, track progress, and stay connected.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {[
              { val: '6', label: 'User Roles' },
              { val: '10+', label: 'Modules' },
              { val: '99.9%', label: 'Uptime' },
            ].map(s => (
              <div key={s.label} className="rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 p-3 text-center">
                <div className="text-xl font-bold font-display">{s.val}</div>
                <div className="text-[10px] opacity-70 uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col min-h-[100dvh] md:min-h-0">
        {/* Mobile gradient header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/95 to-accent px-5 pb-8 pt-12 md:hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.1),transparent)]" />
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm border border-white/10">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold font-display text-primary-foreground">CampusHub</span>
            </Link>
            <h2 className="text-2xl font-bold font-display text-primary-foreground">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="mt-1 text-sm text-primary-foreground/70">
              {isSignup ? 'Join your college portal' : 'Sign in to your portal'}
            </p>
          </div>
          {/* Curved bottom */}
          <div className="absolute -bottom-1 left-0 right-0 h-5 bg-background rounded-t-[24px]" />
        </div>

        {/* Form area */}
        <div className="flex flex-1 items-start md:items-center justify-center px-5 pb-8 pt-4 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="w-full max-w-[420px]"
          >
            {/* Desktop back link */}
            <Link to="/" className="mb-6 hidden items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors md:inline-flex">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to home
            </Link>

            {/* Desktop heading */}
            <div className="mb-6 hidden md:block">
              <h2 className="text-2xl font-bold font-display md:text-3xl">
                {isSignup ? 'Create your account' : 'Sign in'}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {isSignup ? 'Get started with your college portal' : 'Welcome back to your college portal'}
              </p>
            </div>

            {/* Google button */}
            <Button
              variant="outline"
              className="mb-4 h-12 w-full gap-2.5 text-sm font-medium rounded-xl border-border/80 hover:bg-muted/50 transition-all active:scale-[0.98]"
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
            >
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              Continue with Google
            </Button>

            <div className="relative mb-4">
              <Separator />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-3 text-xs text-muted-foreground">
                or continue with email
              </span>
            </div>

            <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-3.5">
              <AnimatePresence mode="wait">
                {isSignup && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3.5 overflow-hidden"
                  >
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName" className="text-xs font-medium">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input id="fullName" placeholder="John Doe" value={fullName} onChange={e => setFullName(e.target.value)} className="h-12 pl-10 rounded-xl bg-muted/30 border-border/60 focus:bg-background transition-colors" required />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="role" className="text-xs font-medium">I am a</Label>
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-border/60"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="principal">👑 Principal</SelectItem>
                          <SelectItem value="student">🎓 Student</SelectItem>
                          <SelectItem value="professor">👨‍🏫 Professor</SelectItem>
                          <SelectItem value="hod">🏛️ Head of Department</SelectItem>
                          <SelectItem value="admin">⚙️ Admin / Staff</SelectItem>
                          <SelectItem value="parent">👪 Parent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id="email" type="email" placeholder="you@college.edu" value={email} onChange={e => setEmail(e.target.value)} className="h-12 pl-10 rounded-xl bg-muted/30 border-border/60 focus:bg-background transition-colors" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="h-12 pl-10 pr-11 rounded-xl bg-muted/30 border-border/60 focus:bg-background transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                className="h-12 w-full gap-2 text-sm font-semibold shadow-lg shadow-primary/20 rounded-xl transition-all active:scale-[0.98] hover:shadow-xl hover:shadow-primary/30"
                disabled={loading}
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSignup ? 'Create Account' : 'Sign In'}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {isSignup ? (
                <>Already have an account?{' '}<button onClick={() => setIsSignup(false)} className="font-semibold text-primary hover:underline">Sign in</button></>
              ) : (
                <>Don't have an account?{' '}<button onClick={() => setIsSignup(true)} className="font-semibold text-primary hover:underline">Sign up</button></>
              )}
            </p>

            {/* Security badge */}
            <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/60">
              <Shield className="h-3 w-3" />
              <span>Secured with enterprise-grade encryption</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
