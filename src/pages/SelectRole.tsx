import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, Crown, BookOpen, Building2, Settings, Users, Loader2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const roles = [
  { value: 'principal', label: 'Principal', icon: Crown, emoji: '👑', desc: 'Full institution oversight', border: 'hover:border-secondary/60' },
  { value: 'admin', label: 'Admin', icon: Settings, emoji: '⚙️', desc: 'System administration', border: 'hover:border-primary/60' },
  { value: 'hod', label: 'Head of Dept', icon: Building2, emoji: '🏛️', desc: 'Department management', border: 'hover:border-accent/60' },
  { value: 'professor', label: 'Professor', icon: BookOpen, emoji: '👨‍🏫', desc: 'Teaching & grading', border: 'hover:border-primary/60' },
  { value: 'student', label: 'Student', icon: GraduationCap, emoji: '🎓', desc: 'Academic portal', border: 'hover:border-accent/60' },
  { value: 'parent', label: 'Parent', icon: Users, emoji: '👪', desc: 'Progress tracking', border: 'hover:border-secondary/60' },
];

const SelectRole = () => {
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!selected || !user) return;
    setLoading(true);
    const { error } = await supabase.from('user_roles').insert({ user_id: user.id, role: selected as any });
    setLoading(false);
    if (error) { toast.error('Failed to assign role'); return; }
    toast.success('Role assigned!');
    window.location.href = '/dashboard';
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-background p-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[600px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-extrabold font-display">Select Your Role</h1>
          <p className="mt-2 text-sm text-muted-foreground">Choose how you'll use CampusHub</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-6">
          {roles.map((r, i) => (
            <motion.button
              key={r.value}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setSelected(r.value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all active:scale-[0.97]',
                r.border,
                selected === r.value
                  ? 'border-primary bg-primary/5 shadow-md'
                  : 'border-border bg-card'
              )}
            >
              <span className="text-2xl">{r.emoji}</span>
              <span className="text-sm font-bold font-display">{r.label}</span>
              <span className="text-[10px] text-muted-foreground leading-tight">{r.desc}</span>
            </motion.button>
          ))}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!selected || loading}
          className="h-11 w-full rounded-lg text-sm font-semibold shadow-lg shadow-primary/20 transition-all active:scale-[0.98] gap-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Continue <ArrowRight className="h-4 w-4" /></>}
        </Button>

        <p className="mt-4 text-center text-[11px] text-muted-foreground/50">
          You can change this later in settings
        </p>
      </motion.div>
    </div>
  );
};

export default SelectRole;
