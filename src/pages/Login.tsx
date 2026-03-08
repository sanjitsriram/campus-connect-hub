import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable/index';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { GraduationCap, Loader2, Mail, Lock, User, ArrowLeft, Eye, EyeOff, Shield, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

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
      {/* Left panel — premium gradient branding */}
      <div className="hidden md:flex md:w-[45%] lg:w-1/2 relative overflow-hidden items-center justify-center p-12"
        style={{ background: 'linear-gradient(135deg, hsl(235 28% 9%), hsl(239 40% 15%), hsl(270 30% 12%))' }}
      >
        {/* Soft blur orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute top-[10%] left-[20%] h-[300px] w-[300px] rounded-full bg-primary/15 blur-[120px]" />
          <div className="absolute bottom-[15%] right-[10%] h-[250px] w-[250px] rounded-full bg-accent/10 blur-[100px]" />
          <div className="absolute top-[60%] left-[60%] h-[200px] w-[200px] rounded-full bg-secondary/8 blur-[80px]" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-md"
        >
          <div className="mb-10 flex h-12 w-12 items-center justify-center rounded-xl btn-gradient">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <h1 className="mb-4 text-3xl font-extrabold font-display leading-tight text-white lg:text-4xl">
            Campus<span className="text-primary-foreground/60">Hub</span>
          </h1>
          <p className="text-base text-white/50 leading-relaxed mb-10">
            The complete management platform for modern engineering institutions. Streamline every workflow.
          </p>

          <div className="space-y-4">
            {[
              'Role-based dashboards for 6 user types',
              'Real-time analytics & reporting',
              'Enterprise-grade security',
            ].map((text, i) => (
              <motion.div
                key={text}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/20">
                  <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                </div>
                <span className="text-sm text-white/60 font-medium">{text}</span>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex items-center gap-3 rounded-xl bg-white/5 border border-white/8 backdrop-blur-sm p-4">
            <div className="flex -space-x-2">
              {['bg-primary', 'bg-accent', 'bg-secondary'].map((bg, i) => (
                <div key={i} className={cn('h-8 w-8 rounded-full border-2 border-[hsl(235,28%,9%)] flex items-center justify-center', bg)}>
                  <span className="text-[10px] font-bold text-white">{['S', 'F', 'P'][i]}</span>
                </div>
              ))}
            </div>
            <div>
              <div className="text-xs font-semibold text-white/80">500+ Active Users</div>
              <div className="flex items-center gap-0.5 mt-0.5">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-1.5 w-1.5 rounded-full bg-accent" />
                ))}
                <span className="text-[10px] text-white/30 ml-1">4.9/5</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col min-h-[100dvh] md:min-h-0">
        {/* Mobile header */}
        <div className="relative overflow-hidden px-5 pb-8 pt-12 md:hidden"
          style={{ background: 'linear-gradient(135deg, hsl(235 28% 9%), hsl(239 40% 15%))' }}
        >
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute top-0 right-0 h-[200px] w-[200px] rounded-full bg-primary/15 blur-[80px]" />
            <div className="absolute bottom-0 left-0 h-[150px] w-[150px] rounded-full bg-accent/10 blur-[60px]" />
          </div>
          <div className="relative z-10">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg btn-gradient">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-base font-bold font-display text-white">
                Campus<span className="text-white/60">Hub</span>
              </span>
            </Link>
            <h2 className="text-xl font-extrabold font-display text-white">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="mt-1 text-sm text-white/40">
              {isSignup ? 'Join your institution' : 'Sign in to continue'}
            </p>
          </div>
          <div className="absolute -bottom-1 left-0 right-0 h-5 rounded-t-[20px]" style={{ background: 'linear-gradient(135deg, hsl(0 0% 99%), hsl(220 14% 93%))' }} />
        </div>

        {/* Form */}
        <div className="flex flex-1 items-start md:items-center justify-center px-5 pb-8 pt-4 md:p-10 lg:p-16">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="w-full max-w-[400px]"
          >
            <Link to="/" className="mb-8 hidden items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors md:inline-flex">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </Link>

            <div className="mb-7 hidden md:block">
              <h2 className="text-2xl font-extrabold font-display">
                {isSignup ? 'Create your account' : 'Sign in'}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {isSignup ? 'Get started in under a minute' : 'Welcome back to CampusHub'}
              </p>
            </div>

            <Button
              variant="outline"
              className="mb-5 h-11 w-full gap-2.5 text-sm font-medium rounded-xl glass border-border/60 hover:bg-muted/30 transition-all active:scale-[0.98]"
              onClick={handleGoogleSignIn}
              disabled={googleLoading}
            >
              {googleLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              Continue with Google
            </Button>

            <div className="relative mb-5">
              <Separator className="bg-border/60" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-3 text-[11px] text-muted-foreground uppercase tracking-wider font-medium" style={{ background: 'linear-gradient(135deg, hsl(0 0% 99%), hsl(220 14% 93%))' }}>
                or
              </span>
            </div>

            <form onSubmit={isSignup ? handleSignup : handleLogin} className="space-y-5">
              <AnimatePresence mode="wait">
                {isSignup && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-5 overflow-hidden"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <div className="relative group">
                        <User className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                        <Input id="fullName" placeholder="Dr. John Doe" value={fullName} onChange={e => setFullName(e.target.value)} className="pl-11 glass border-border/60 hover:border-primary/30 focus-visible:border-primary/50 focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.08)]" required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Your Role</Label>
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger className="glass border-border/60 hover:border-primary/30"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="principal">👑 Principal</SelectItem>
                          <SelectItem value="admin">⚙️ Admin / Staff</SelectItem>
                          <SelectItem value="hod">🏛️ Head of Department</SelectItem>
                          <SelectItem value="professor">👨‍🏫 Professor</SelectItem>
                          <SelectItem value="student">🎓 Student</SelectItem>
                          <SelectItem value="parent">👪 Parent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input id="email" type="email" placeholder="you@institution.edu" value={email} onChange={e => setEmail(e.target.value)} className="pl-11 glass border-border/60 hover:border-primary/30 focus-visible:border-primary/50 focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.08)]" required />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {!isSignup && (
                    <button type="button" className="text-[11px] font-semibold text-primary hover:underline">Forgot password?</button>
                  )}
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-11 pr-11 glass border-border/60 hover:border-primary/30 focus-visible:border-primary/50 focus-visible:shadow-[0_0_0_3px_hsl(var(--primary)/0.08)]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/30 hover:text-muted-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-gradient h-11 w-full rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-1"
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                  <>
                    {isSignup ? 'Create Account' : 'Sign In'}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {isSignup ? (
                <>Already have an account?{' '}<button onClick={() => setIsSignup(false)} className="font-semibold text-primary hover:underline">Sign in</button></>
              ) : (
                <>New to CampusHub?{' '}<button onClick={() => setIsSignup(true)} className="font-semibold text-primary hover:underline">Create account</button></>
              )}
            </p>

            <div className="mt-8 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/40">
              <Shield className="h-3 w-3" />
              <span>256-bit SSL encrypted</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
