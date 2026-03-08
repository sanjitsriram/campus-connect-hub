import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GraduationCap, Crown, BookOpen, Building2, Settings, Users, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const roles = [
  { value: 'principal', label: 'Principal', icon: Crown, emoji: '👑', desc: 'Full institution oversight' },
  { value: 'admin', label: 'Admin / Staff', icon: Settings, emoji: '⚙️', desc: 'System administration' },
  { value: 'hod', label: 'Head of Department', icon: Building2, emoji: '🏛️', desc: 'Department management' },
  { value: 'professor', label: 'Professor', icon: BookOpen, emoji: '👨‍🏫', desc: 'Teaching & grading' },
  { value: 'student', label: 'Student', icon: GraduationCap, emoji: '🎓', desc: 'Academic portal' },
  { value: 'parent', label: 'Parent', icon: Users, emoji: '👪', desc: 'Monitor child\'s progress' },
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
    // Force reload to pick up new role
    window.location.href = '/dashboard';
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <Card className="border-border/50 shadow-2xl">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
              <GraduationCap className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-2xl font-display">Select Your Role</CardTitle>
            <CardDescription>Choose your role to personalize your dashboard experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-2.5">
              {roles.map(r => (
                <button
                  key={r.value}
                  onClick={() => setSelected(r.value)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-4 text-center transition-all hover:border-primary/50 hover:bg-primary/5 ${
                    selected === r.value ? 'border-primary bg-primary/10 shadow-md' : 'border-border/50'
                  }`}
                >
                  <span className="text-2xl">{r.emoji}</span>
                  <span className="text-sm font-semibold">{r.label}</span>
                  <span className="text-[11px] text-muted-foreground leading-tight">{r.desc}</span>
                </button>
              ))}
            </div>
            <Button onClick={handleSubmit} disabled={!selected || loading} className="h-11 w-full mt-4 shadow-lg shadow-primary/20">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Continue to Dashboard
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default SelectRole;
