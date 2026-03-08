import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Settings, User, Shield, Bell, Palette, Save, Loader2 } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function SettingsPage() {
  const { user, profile, role } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [changingPassword, setChangingPassword] = useState(false);

  const handleProfileSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      phone: form.phone || null,
    }).eq('user_id', user.id);
    setSaving(false);
    if (error) { toast.error('Failed to update profile'); return; }
    toast.success('Profile updated');
  };

  const handlePasswordChange = async () => {
    if (passwordForm.newPass !== passwordForm.confirm) { toast.error('Passwords do not match'); return; }
    if (passwordForm.newPass.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setChangingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.newPass });
    setChangingPassword(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Password updated');
    setPasswordForm({ current: '', newPass: '', confirm: '' });
  };

  const roleLabel: Record<string, string> = {
    principal: 'Principal', admin: 'Administrator', hod: 'Head of Department',
    professor: 'Professor', student: 'Student', parent: 'Parent/Guardian',
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-2xl">
      <motion.div variants={item}>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
          <Settings className="h-6 w-6 text-primary" /> Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your profile and preferences</p>
      </motion.div>

      <motion.div variants={item}>
        <Card className="glass-card rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2"><User className="h-4 w-4 text-primary" /> Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                {profile?.avatar_url && <AvatarImage src={profile.avatar_url} />}
                <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">
                  {(profile?.full_name || 'U').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-bold">{profile?.full_name || 'User'}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <Badge className="mt-1 text-[10px] bg-primary/10 text-primary border-0">{roleLabel[role || 'student']}</Badge>
              </div>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Name</Label>
                <Input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} className="rounded-xl" />
              </div>
              <div>
                <Label>Phone</Label>
                <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+91 XXXXXXXXXX" className="rounded-xl" />
              </div>
            </div>

            <div>
              <Label>Email</Label>
              <Input value={user?.email || ''} disabled className="rounded-xl bg-muted/50" />
            </div>

            <Button onClick={handleProfileSave} disabled={saving} className="btn-gradient text-white gap-2 rounded-xl">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="glass-card rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div>
                <Label>New Password</Label>
                <Input type="password" value={passwordForm.newPass} onChange={e => setPasswordForm(p => ({ ...p, newPass: e.target.value }))} placeholder="••••••••" className="rounded-xl" />
              </div>
              <div>
                <Label>Confirm Password</Label>
                <Input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} placeholder="••••••••" className="rounded-xl" />
              </div>
            </div>
            <Button onClick={handlePasswordChange} disabled={changingPassword || !passwordForm.newPass} variant="outline" className="gap-2 rounded-xl">
              {changingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
              Change Password
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="glass-card rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-bold flex items-center gap-2"><Bell className="h-4 w-4 text-primary" /> Account Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Account ID</span><span className="font-mono text-xs">{user?.id?.slice(0, 8)}...</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Role</span><span className="font-semibold">{roleLabel[role || 'student']}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Email Verified</span><span className="font-semibold text-emerald-600">Yes</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Joined</span><span>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</span></div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

// Need Badge import
import { Badge } from '@/components/ui/badge';
