import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Clock, MapPin, User, BookOpen } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function TimetablePage() {
  const [deptFilter, setDeptFilter] = useState('all');
  const [semFilter, setSemFilter] = useState('all');
  const [selectedDay, setSelectedDay] = useState(Math.min(new Date().getDay() - 1, 5).toString());

  const { data: departments = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => { const { data } = await supabase.from('departments').select('id, name, code').order('name'); return data || []; },
  });

  const { data: timetableData, isLoading } = useQuery({
    queryKey: ['timetable', deptFilter, semFilter],
    queryFn: async () => {
      let query = supabase.from('timetable').select('*, subjects:subject_id(name, code), departments:department_id(name, code)');
      if (deptFilter !== 'all') query = query.eq('department_id', deptFilter);
      if (semFilter !== 'all') query = query.eq('semester', Number(semFilter));
      const { data } = await query;
      if (!data) return { entries: [], facultyMap: {} };

      const facultyIds = [...new Set(data.map(e => e.faculty_id))];
      const { data: faculties } = await supabase.from('faculty').select('id, user_id');
      const userIds = (faculties || []).filter(f => facultyIds.includes(f.id)).map(f => f.user_id);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      
      const userMap = Object.fromEntries((faculties || []).map(f => [f.id, f.user_id]));
      const nameMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));
      const facultyMap = Object.fromEntries(facultyIds.map(fid => [fid, nameMap[userMap[fid]] || 'Unknown']));

      return { entries: data, facultyMap };
    },
  });

  const dayEntries = (timetableData?.entries || [])
    .filter((e: any) => e.day_of_week === Number(selectedDay))
    .sort((a: any, b: any) => a.start_time.localeCompare(b.start_time));

  const formatTime = (t: string) => {
    const [h, m] = t.split(':');
    const hr = Number(h);
    return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
            <Clock className="h-6 w-6 text-primary" /> Timetable
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Weekly class schedule overview</p>
        </div>
        <div className="flex gap-2">
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-[160px] rounded-xl"><SelectValue placeholder="Department" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Depts</SelectItem>
              {departments.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={semFilter} onValueChange={setSemFilter}>
            <SelectTrigger className="w-[120px] rounded-xl"><SelectValue placeholder="Semester" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sem</SelectItem>
              {[1,2,3,4,5,6,7,8].map(s => <SelectItem key={s} value={String(s)}>Sem {s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      <motion.div variants={item} className="flex gap-2 overflow-x-auto pb-2">
        {DAYS.map((day, i) => (
          <button
            key={i}
            onClick={() => setSelectedDay(String(i))}
            className={cn(
              'flex-shrink-0 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all',
              selectedDay === String(i)
                ? 'btn-gradient text-white shadow-lg'
                : 'glass-card hover:bg-muted/50'
            )}
          >
            <span className="hidden sm:inline">{day}</span>
            <span className="sm:hidden">{DAY_SHORT[i]}</span>
          </button>
        ))}
      </motion.div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
      ) : dayEntries.length === 0 ? (
        <Card className="glass-card rounded-2xl">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Clock className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground font-medium">No classes scheduled for {DAYS[Number(selectedDay)]}</p>
          </CardContent>
        </Card>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {dayEntries.map((entry: any, i: number) => (
            <motion.div key={entry.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className="flex flex-col items-center justify-center rounded-xl bg-primary/10 px-3 py-2 min-w-[80px]">
                        <span className="text-xs font-bold text-primary">{formatTime(entry.start_time)}</span>
                        <span className="text-[10px] text-muted-foreground">to</span>
                        <span className="text-xs font-bold text-primary">{formatTime(entry.end_time)}</span>
                      </div>
                      <div>
                        <p className="font-bold text-sm flex items-center gap-2">
                          <BookOpen className="h-3.5 w-3.5 text-primary" />
                          {(entry as any).subjects?.name || 'Unknown Subject'}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{(entry as any).subjects?.code}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {entry.room && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {entry.room}
                            </span>
                          )}
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <User className="h-3 w-3" /> {timetableData?.facultyMap[entry.faculty_id] || 'TBA'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {(entry as any).departments && <Badge variant="secondary" className="text-[10px]">{(entry as any).departments.code}</Badge>}
                      <Badge variant="outline" className="text-[10px]">Sem {entry.semester}</Badge>
                      {entry.section && <Badge variant="outline" className="text-[10px]">Sec {entry.section}</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
