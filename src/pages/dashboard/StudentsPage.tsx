import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Users, Search, Building2, Filter, GraduationCap, Hash } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

function useStudents() {
  return useQuery({
    queryKey: ['students-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('students')
        .select('*, departments:department_id(name, code)')
        .order('enrollment_number');
      if (error) throw error;

      const userIds = data.map(s => s.user_id);
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, phone')
        .in('user_id', userIds);

      return data.map(s => ({
        ...s,
        profile: profiles?.find(p => p.user_id === s.user_id),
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

export default function StudentsPage() {
  const { data: students, isLoading } = useStudents();
  const { data: departments } = useDepartmentsFilter();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');

  const filtered = students?.filter(s => {
    const name = s.profile?.full_name?.toLowerCase() || '';
    const matchesSearch = name.includes(search.toLowerCase()) || s.enrollment_number.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'all' || s.department_id === deptFilter;
    const matchesYear = yearFilter === 'all' || s.year === Number(yearFilter);
    const matchesSem = semFilter === 'all' || s.semester === Number(semFilter);
    return matchesSearch && matchesDept && matchesYear && matchesSem;
  }) || [];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold font-display sm:text-2xl">Students Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">View all enrolled students across departments</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or enrollment..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={deptFilter} onValueChange={setDeptFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments?.map(d => (
              <SelectItem key={d.id} value={d.id}>{d.code} - {d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={yearFilter} onValueChange={setYearFilter}>
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue placeholder="Year" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Years</SelectItem>
            {[1, 2, 3, 4].map(y => (
              <SelectItem key={y} value={String(y)}>Year {y}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={semFilter} onValueChange={setSemFilter}>
          <SelectTrigger className="w-full sm:w-36">
            <SelectValue placeholder="Semester" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
              <SelectItem key={s} value={String(s)}>Sem {s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Chips */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        <div className="flex items-center gap-2 rounded-lg border bg-card px-4 py-2.5 shrink-0">
          <Users className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold">{filtered.length} Students</span>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Users className="h-12 w-12 text-muted-foreground/20 mb-3" />
            <p className="text-sm font-medium text-muted-foreground">
              {search || deptFilter !== 'all' || yearFilter !== 'all' ? 'No students match your filters' : 'No students found'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="border-border/50 hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs font-semibold">Student</TableHead>
                    <TableHead className="text-xs font-semibold">Enrollment</TableHead>
                    <TableHead className="text-xs font-semibold">Department</TableHead>
                    <TableHead className="text-xs font-semibold">Year / Sem</TableHead>
                    <TableHead className="text-xs font-semibold">Section</TableHead>
                    <TableHead className="text-xs font-semibold">Phone</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map(s => (
                    <TableRow key={s.id} className="hover:bg-muted/30">
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/8 text-primary font-bold text-xs">
                              {(s.profile?.full_name || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">{s.profile?.full_name || 'Unknown'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] font-mono">{s.enrollment_number}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{(s as any).departments?.code || '—'}</TableCell>
                      <TableCell className="text-sm">Y{s.year} / S{s.semester}</TableCell>
                      <TableCell className="text-sm">{s.section || '—'}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{s.profile?.phone || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>

          {/* Mobile Cards */}
          <div className="grid gap-3 md:hidden">
            {filtered.map(s => (
              <Card key={s.id} className="border-border/50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="bg-primary/8 text-primary font-bold text-sm">
                        {(s.profile?.full_name || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">{s.profile?.full_name || 'Unknown'}</h3>
                      <p className="text-xs text-muted-foreground">{s.enrollment_number}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {(s as any).departments?.code || '—'}
                    </Badge>
                  </div>
                  <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                    <span>Year {s.year}</span>
                    <span>·</span>
                    <span>Sem {s.semester}</span>
                    {s.section && <><span>·</span><span>Sec {s.section}</span></>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
