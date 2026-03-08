import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { GraduationCap, Search, Building2, Mail, Phone, Briefcase, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

function useFaculty() {
  return useQuery({
    queryKey: ['faculty-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('faculty')
        .select('*, departments:department_id(name, code)')
        .order('created_at', { ascending: false });
      if (error) throw error;

      // Fetch profiles for names
      const userIds = data.map(f => f.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, phone, avatar_url')
        .in('user_id', userIds);

      return data.map(f => ({
        ...f,
        profile: profiles?.find(p => p.user_id === f.user_id),
      }));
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

export default function FacultyPage() {
  const { data: faculty, isLoading } = useFaculty();
  const { data: departments } = useDepartmentsFilter();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = faculty?.filter(f => {
    const name = f.profile?.full_name?.toLowerCase() || '';
    const matchesSearch = name.includes(search.toLowerCase()) || f.employee_id.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'all' || f.department_id === deptFilter;
    return matchesSearch && matchesDept;
  }) || [];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">Faculty Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">View and manage all faculty members</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or ID..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <SelectValue placeholder="All Departments" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments?.map(d => (
              <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 shrink-0">
          <GraduationCap className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold">{faculty?.length || 0} Total Faculty</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 shrink-0">
          <Building2 className="h-4 w-4 text-accent" />
          <span className="text-xs font-semibold">{departments?.length || 0} Departments</span>
        </div>
      </div>

      {/* Faculty Grid */}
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
                  {f.qualification && (
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{f.qualification}</span>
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
    </motion.div>
  );
}
