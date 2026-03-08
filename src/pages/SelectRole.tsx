import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, Crown, BookOpen, Building2, Settings, Users, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const roles = [
  { value: 'principal', label: 'Principal', icon: Crown, emoji: '👑', desc: 'Full institution oversight', color: 'border-secondary/40 hover:border-secondary' },
  { value: 'admin', label: 'Admin / Staff', icon: Settings, emoji: '⚙️', desc: 'System administration', color: 'border-primary/40 hover:border-primary' },
  { value: 'hod', label: 'Head of Dept', icon: Building2, emoji: '🏛️', desc: 'Department management', color: 'border-accent/40 hover:border-accent' },
  { value: 'professor', label: 'Professor', icon: BookOpen, emoji: '👨‍🏫', desc: 'Teaching & grading', color: 'border-primary/40 hover:border-primary' },
  { value: 'student', label: 'Student', icon: GraduationCap, emoji: '🎓', desc: 'Academic portal', color: 'border-accent/40 hover:border-accent' },
  { value: 'parent', label: 'Parent', icon: Users, emoji: '👪', desc: "Monitor child's progress", color: 'border-secondary/40 hover:border-secondary' },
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
    if (error) {
      toast.error('Failed to assign role');
      return;
    }
    toast.success('Role assigned!');
    window.location.href = '/dashboard';
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-40 h-[400px] w-[400px] rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 h-[300px] w-[300px] rounded-full bg-accent/5 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20">
            <GraduationCap className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold font-display sm:text-3xl">Select Your Role</h1>
          <p className="mt-2 text-sm text-muted-foreground">Choose your role to personalize your experience</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-6">
          {roles.map((r, i) => (
            <motion.button
              key={r.value}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelected(r.value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-2xl border-2 p-4 sm:p-5 text-center transition-all active:scale-[0.97]',
                r.color,
                selected === r.value
                  ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10 scale-[1.02]'
                  : 'border-border/60 bg-card/80 hover:bg-card'
              )}
            >
              <span className="text-3xl">{r.emoji}</span>
              <span className="text-sm font-semibold font-display">{r.label}</span>
              <span className="text-[10px] text-muted-foreground leading-tight">{r.desc}</span>
            </motion.button>
          ))}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!selected || loading}
          className="h-13 w-full rounded-xl text-sm font-semibold shadow-lg shadow-primary/20 transition-all active:scale-[0.98] hover:shadow-xl"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Continue to Dashboard
        </Button>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/50">
          <Sparkles className="h-3 w-3" />
          <span>You can change this later in settings</span>
        </div>
      </motion.div>
    </div>
  );
};

export default SelectRole;
