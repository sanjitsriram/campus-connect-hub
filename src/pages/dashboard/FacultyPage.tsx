import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { GraduationCap, Search, Building2, Phone, Briefcase, Filter, Plus, UserPlus, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

function useFaculty() {
  return useQuery({
    queryKey: ['faculty-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('faculty')
        .select('*, departments:department_id(name, code)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const userIds = data.map(f => f.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, phone, avatar_url')
        .in('user_id', userIds);
      return data.map(f => ({ ...f, profile: profiles?.find(p => p.user_id === f.user_id) }));
    },
  });
}

function useDepartmentsFilter() {
  return useQuery({
    queryKey: ['departments-filter'],
    queryFn: async () => {
      const { data } = await supabase.from('departments').select('id, name, code').order('name');
      return data || [];
    },
  });
}

// Get HOD's department
function useHodDepartment(role: string | null, userId: string | undefined) {
  return useQuery({
    queryKey: ['hod-department', userId],
    queryFn: async () => {
      const { data } = await supabase.rpc('get_hod_department_id', { _user_id: userId! });
      return data as string | null;
    },
    enabled: role === 'hod' && !!userId,
  });
}

export default function FacultyPage() {
  const { role, user } = useAuth();
  const queryClient = useQueryClient();
  const { data: faculty, isLoading } = useFaculty();
  const { data: departments } = useDepartmentsFilter();
  const { data: hodDeptId } = useHodDepartment(role, user?.id);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addForm, setAddForm] = useState({ email: '', full_name: '', designation: 'Assistant Professor', department_id: '' });
  const [submitting, setSubmitting] = useState(false);
  const [tempCreds, setTempCreds] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const canAdd = role === 'principal' || role === 'admin' || role === 'hod';

  const filtered = faculty?.filter(f => {
    const name = f.profile?.full_name?.toLowerCase() || '';
    const matchesSearch = name.includes(search.toLowerCase()) || f.employee_id.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'all' || f.department_id === deptFilter;
    return matchesSearch && matchesDept;
  }) || [];

  function openAdd() {
    const defaultDept = role === 'hod' && hodDeptId ? hodDeptId : '';
    setAddForm({ email: '', full_name: '', designation: 'Assistant Professor', department_id: defaultDept });
    setTempCreds(null);
    setAddDialogOpen(true);
  }

  async function handleAdd() {
    if (!addForm.email.trim() || !addForm.full_name.trim()) { toast.error('Email and name are required'); return; }
    const deptId = role === 'hod' ? hodDeptId : addForm.department_id;
    if (!deptId) { toast.error('Please select a department'); return; }
    setSubmitting(true);
    try {
      const res = await supabase.functions.invoke('invite-user', {
        body: {
          email: addForm.email.trim(),
          full_name: addForm.full_name.trim(),
          role: 'professor',
          department_id: deptId,
          designation: addForm.designation,
        },
      });
      if (res.error) throw new Error(res.error.message);
      const result = res.data;
      if (result.error) throw new Error(result.error);
      setTempCreds({ email: addForm.email.trim(), password: result.temp_password });
      toast.success('Faculty member created!');
      queryClient.invalidateQueries({ queryKey: ['faculty-list'] });
      queryClient.invalidateQueries({ queryKey: ['department-counts'] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to add faculty');
    }
    setSubmitting(false);
  }

  function copyCredentials() {
    if (!tempCreds) return;
    navigator.clipboard.writeText(`Email: ${tempCreds.email}\nPassword: ${tempCreds.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold font-display sm:text-2xl">Faculty Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {role === 'hod' ? 'Manage faculty in your department' : 'View and manage all faculty members'}
          </p>
        </div>
        {canAdd && (
          <Button onClick={openAdd} size="sm" className="gap-2 shrink-0">
            <UserPlus className="h-4 w-4" /> Add Faculty
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or ID..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        {role !== 'hod' && (
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                <SelectValue placeholder="All Departments" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments?.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 shrink-0">
          <GraduationCap className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold">{filtered.length} Faculty</span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <GraduationCap className="h-12 w-12 text-muted-foreground/20 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              {search || deptFilter !== 'all' ? 'No faculty match your filters' : 'No faculty members found'}
            </p>
            {canAdd && !search && deptFilter === 'all' && (
              <Button onClick={openAdd} variant="outline" size="sm" className="mt-3 gap-2">
                <UserPlus className="h-3.5 w-3.5" /> Add First Faculty
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(f => (
            <Card key={f.id} className="border-border/50 hover:border-border transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  <Avatar className="h-11 w-11 shrink-0">
                    <AvatarFallback className="bg-primary/8 text-primary font-bold text-sm font-display">
                      {(f.profile?.full_name || 'U').charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{f.profile?.full_name || 'Unknown'}</h3>
                    <p className="text-xs text-muted-foreground">{f.designation}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{f.employee_id}</Badge>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  {(f as any).departments && (
                    <div className="flex items-center gap-2">
                      <Building2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{(f as any).departments.name}</span>
                    </div>
                  )}
                  {f.specialization && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{f.specialization}</span>
                    </div>
                  )}
                  {f.profile?.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0" />
                      <span>{f.profile.phone}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Faculty Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={v => { setAddDialogOpen(v); if (!v) setTempCreds(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" /> Add Faculty Member
            </DialogTitle>
            <DialogDescription>
              Create a new faculty account. {role === 'hod' ? 'They will be added to your department.' : 'Select a department for them.'}
            </DialogDescription>
          </DialogHeader>
          {tempCreds ? (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">✓ Faculty account created!</p>
                <p className="text-xs text-muted-foreground">Share these credentials with the faculty member.</p>
                <div className="mt-3 rounded-md bg-muted p-3 font-mono text-xs space-y-1">
                  <p>Email: <span className="font-semibold">{tempCreds.email}</span></p>
                  <p>Password: <span className="font-semibold">{tempCreds.password}</span></p>
                </div>
                <Button variant="outline" size="sm" className="mt-2 gap-2" onClick={copyCredentials}>
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy Credentials'}
                </Button>
              </div>
              <DialogFooter>
                <Button onClick={() => { setAddDialogOpen(false); setTempCreds(null); }}>Done</Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input placeholder="Prof. Jane Doe" value={addForm.full_name} onChange={e => setAddForm(f => ({ ...f, full_name: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" placeholder="faculty@institution.edu" value={addForm.email} onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Designation</Label>
                  <Select value={addForm.designation} onValueChange={v => setAddForm(f => ({ ...f, designation: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Assistant Professor">Assistant Professor</SelectItem>
                      <SelectItem value="Associate Professor">Associate Professor</SelectItem>
                      <SelectItem value="Professor">Professor</SelectItem>
                      <SelectItem value="Lecturer">Lecturer</SelectItem>
                      <SelectItem value="Lab Instructor">Lab Instructor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {role !== 'hod' && (
                  <div className="space-y-2">
                    <Label>Department *</Label>
                    <Select value={addForm.department_id} onValueChange={v => setAddForm(f => ({ ...f, department_id: v }))}>
                      <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        {departments?.map(d => <SelectItem key={d.id} value={d.id}>{d.code} - {d.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd} disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Faculty'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
