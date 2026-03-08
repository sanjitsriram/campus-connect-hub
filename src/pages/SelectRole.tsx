import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { GraduationCap, Crown, BookOpen, Building2, Settings, Users, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const roles = [
  { value: 'principal', label: 'Principal', emoji: '👑', desc: 'Full institution oversight', gradient: 'from-secondary/15 to-accent/8' },
  { value: 'admin', label: 'Admin', emoji: '⚙️', desc: 'System administration', gradient: 'from-primary/15 to-secondary/8' },
  { value: 'hod', label: 'Head of Dept', emoji: '🏛️', desc: 'Department management', gradient: 'from-accent/15 to-primary/8' },
  { value: 'professor', label: 'Professor', emoji: '👨‍🏫', desc: 'Teaching & grading', gradient: 'from-primary/12 to-accent/6' },
  { value: 'student', label: 'Student', emoji: '🎓', desc: 'Academic portal', gradient: 'from-accent/12 to-secondary/6' },
  { value: 'parent', label: 'Parent', emoji: '👪', desc: 'Progress tracking', gradient: 'from-secondary/12 to-primary/6' },
];

const SelectRole = () => {
  const { user, role, loading } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Redirect if user already has a role
  useEffect(() => {
    if (!loading && role) {
      navigate('/dashboard', { replace: true });
    }
  }, [loading, role, navigate]);

  const handleSubmit = async () => {
    if (!selected || !user) return;
    setSubmitting(true);
    const { error } = await supabase.rpc('assign_first_role', { _user_id: user.id, _role: selected as any });
    setSubmitting(false);
    if (error) { toast.error('Failed to assign role'); return; }
    toast.success('Role assigned!');
    window.location.href = '/dashboard';
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center p-4 relative">
      {/* Soft blur backgrounds */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[15%] left-1/2 -translate-x-1/2 h-[400px] w-[500px] rounded-full bg-primary/6 blur-[140px]" />
        <div className="absolute bottom-[10%] left-[10%] h-[250px] w-[300px] rounded-full bg-accent/5 blur-[100px]" />
        <div className="absolute top-[40%] right-[5%] h-[200px] w-[250px] rounded-full bg-secondary/5 blur-[80px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl btn-gradient">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold font-display">Select Your Role</h1>
          <p className="mt-2 text-sm text-muted-foreground">Choose how you'll use CampusHub</p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {roles.map((r, i) => (
            <motion.button
              key={r.value}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setSelected(r.value)}
              className={cn(
                'glass-card flex flex-col items-center gap-2 rounded-2xl p-5 text-center transition-all active:scale-[0.97]',
                `bg-gradient-to-br ${r.gradient}`,
                selected === r.value && 'border-primary/50 shadow-lg shadow-primary/10 !bg-primary/8'
              )}
            >
              <span className="text-2xl">{r.emoji}</span>
              <span className="text-sm font-bold font-display">{r.label}</span>
              <span className="text-[10px] text-muted-foreground leading-tight">{r.desc}</span>
            </motion.button>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!selected || submitting}
          className={cn(
            'btn-gradient h-11 w-full rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]',
            (!selected || submitting) && 'opacity-50 pointer-events-none'
          )}
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Continue <ArrowRight className="h-4 w-4" /></>}
        </button>

        <p className="mt-4 text-center text-[11px] text-muted-foreground/50">
          You can change this later in settings
        </p>
      </motion.div>
    </div>
  );
};

export default SelectRole;
