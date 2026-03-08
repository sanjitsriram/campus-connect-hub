import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Building2, Plus, Search, Pencil, Trash2, Users, GraduationCap, Crown, UserPlus, Copy, Check, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { Tables, TablesInsert } from '@/integrations/supabase/types';

type Department = Tables<'departments'> & { hod_user_id?: string | null };

function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: async () => {
      const { data, error } = await supabase.from('departments').select('*').order('name');
      if (error) throw error;
      return data as Department[];
    },
  });
}

function useDepartmentCounts() {
  return useQuery({
    queryKey: ['department-counts'],
    queryFn: async () => {
      const [studentsRes, facultyRes] = await Promise.all([
        supabase.from('students').select('id, department_id'),
        supabase.from('faculty').select('id, department_id'),
      ]);
      return { students: studentsRes.data || [], faculty: facultyRes.data || [] };
    },
  });
}

function useHodProfiles(departments: Department[] | undefined) {
  const hodUserIds = departments?.map(d => (d as any).hod_user_id).filter(Boolean) || [];
  return useQuery({
    queryKey: ['hod-profiles', hodUserIds],
    queryFn: async () => {
      if (!hodUserIds.length) return [];
      const { data } = await supabase.from('profiles').select('user_id, full_name').in('user_id', hodUserIds);
      return data || [];
    },
    enabled: hodUserIds.length > 0,
  });
}

export default function DepartmentsPage() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: departments, isLoading } = useDepartments();
  const { data: counts } = useDepartmentCounts();
  const { data: hodProfiles } = useHodProfiles(departments);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hodDialogOpen, setHodDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: '', code: '', description: '' });
  const [hodForm, setHodForm] = useState({ email: '', full_name: '', department_id: '' });
  const [hodSubmitting, setHodSubmitting] = useState(false);
  const [tempCreds, setTempCreds] = useState<{ email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const canManage = role === 'principal' || role === 'admin';

  const saveMutation = useMutation({
    mutationFn: async (data: TablesInsert<'departments'>) => {
      if (editing) {
        const { error } = await supabase.from('departments').update(data).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('departments').insert(data);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['department-counts'] });
      toast.success(editing ? 'Department updated' : 'Department created');
      closeDialog();
    },
    onError: (err: any) => toast.error(err.message || 'Failed to save'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('departments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department deleted');
      setDeleteId(null);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to delete'),
  });

  function openCreate() {
    setEditing(null);
    setForm({ name: '', code: '', description: '' });
    setDialogOpen(true);
  }
  function openEdit(dept: Department) {
    setEditing(dept);
    setForm({ name: dept.name, code: dept.code, description: dept.description || '' });
    setDialogOpen(true);
  }
  function closeDialog() { setDialogOpen(false); setEditing(null); }

  function handleSave() {
    if (!form.name.trim() || !form.code.trim()) { toast.error('Name and code are required'); return; }
    saveMutation.mutate({ name: form.name.trim(), code: form.code.trim().toUpperCase(), description: form.description.trim() || null });
  }

  function openAssignHod(dept: Department) {
    setHodForm({ email: '', full_name: '', department_id: dept.id });
    setTempCreds(null);
    setHodDialogOpen(true);
  }

  async function handleAssignHod() {
    if (!hodForm.email.trim() || !hodForm.full_name.trim()) { toast.error('Email and name are required'); return; }
    setHodSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await supabase.functions.invoke('invite-user', {
        body: {
          email: hodForm.email.trim(),
          full_name: hodForm.full_name.trim(),
          role: 'hod',
          department_id: hodForm.department_id,
          designation: 'Head of Department',
        },
      });
      if (res.error) throw new Error(res.error.message || 'Failed to create HOD');
      const result = res.data;
      if (result.error) throw new Error(result.error);
      setTempCreds({ email: hodForm.email.trim(), password: result.temp_password });
      toast.success('HOD created and assigned!');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      queryClient.invalidateQueries({ queryKey: ['hod-profiles'] });
    } catch (err: any) {
      toast.error(err.message || 'Failed to assign HOD');
    }
    setHodSubmitting(false);
  }

  function copyCredentials() {
    if (!tempCreds) return;
    navigator.clipboard.writeText(`Email: ${tempCreds.email}\nPassword: ${tempCreds.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const filtered = departments?.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) || d.code.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const getStudentCount = (id: string) => counts?.students.filter(s => s.department_id === id).length || 0;
  const getFacultyCount = (id: string) => counts?.faculty.filter(f => f.department_id === id).length || 0;
  const getHodName = (hodUserId: string | null | undefined) => {
    if (!hodUserId || !hodProfiles) return null;
    return hodProfiles.find(p => p.user_id === hodUserId)?.full_name || null;
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold font-display sm:text-2xl">Departments</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage departments & assign HODs</p>
        </div>
        {canManage && (
          <Button onClick={openCreate} size="sm" className="gap-2 shrink-0">
            <Plus className="h-4 w-4" /> Add Department
          </Button>
        )}
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search departments..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/20 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              {search ? 'No departments match your search' : 'No departments created yet'}
            </p>
            {!search && canManage && (
              <Button onClick={openCreate} variant="outline" size="sm" className="mt-3 gap-2">
                <Plus className="h-3.5 w-3.5" /> Create First Department
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(dept => {
            const hodName = getHodName((dept as any).hod_user_id);
            return (
              <Card key={dept.id} className="border-border/50 hover:border-border transition-colors group cursor-pointer"
                onClick={() => navigate(`/dashboard/departments/${dept.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/8 text-primary font-bold font-display text-xs">
                      {dept.code}
                    </div>
                    {canManage && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(dept)}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleteId(dept.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{dept.name}</h3>
                  {dept.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{dept.description}</p>
                  )}

                  {/* HOD Badge */}
                  <div className="mb-3">
                    {hodName ? (
                      <div className="flex items-center gap-2 text-xs">
                        <Crown className="h-3.5 w-3.5 text-amber-500" />
                        <span className="font-medium">HOD:</span>
                        <span className="text-muted-foreground">{hodName}</span>
                      </div>
                    ) : canManage ? (
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5" onClick={(e) => { e.stopPropagation(); openAssignHod(dept); }}>
                        <UserPlus className="h-3 w-3" /> Assign HOD
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Crown className="h-3.5 w-3.5" />
                        <span>No HOD assigned</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 mt-auto">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" />
                      <span className="font-semibold text-foreground">{getStudentCount(dept.id)}</span> students
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <GraduationCap className="h-3.5 w-3.5" />
                      <span className="font-semibold text-foreground">{getFacultyCount(dept.id)}</span> faculty
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? 'Edit Department' : 'New Department'}</DialogTitle>
            <DialogDescription>{editing ? 'Update department information' : 'Create a new academic department'}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Department Name *</Label>
              <Input placeholder="e.g. Computer Science" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Code *</Label>
              <Input placeholder="e.g. CSE" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} className="uppercase" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Brief description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : editing ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign HOD Dialog */}
      <Dialog open={hodDialogOpen} onOpenChange={v => { setHodDialogOpen(v); if (!v) setTempCreds(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" /> Assign Head of Department
            </DialogTitle>
            <DialogDescription>Create a new HOD account for this department. They'll be able to manage faculty.</DialogDescription>
          </DialogHeader>
          {tempCreds ? (
            <div className="space-y-4 py-2">
              <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">✓ HOD account created!</p>
                <p className="text-xs text-muted-foreground">Share these credentials with the HOD. They should change their password on first login.</p>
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
                <Button onClick={() => { setHodDialogOpen(false); setTempCreds(null); }}>Done</Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-4 py-2">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input placeholder="Dr. John Smith" value={hodForm.full_name} onChange={e => setHodForm(f => ({ ...f, full_name: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" placeholder="hod@institution.edu" value={hodForm.email} onChange={e => setHodForm(f => ({ ...f, email: e.target.value }))} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setHodDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAssignHod} disabled={hodSubmitting}>
                  {hodSubmitting ? 'Creating...' : 'Create & Assign HOD'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Department?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone. Students and faculty assigned to this department will be unlinked.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteId && deleteMutation.mutate(deleteId)}>
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
