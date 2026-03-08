import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { CreditCard, IndianRupee, TrendingUp, AlertTriangle, CheckCircle, Clock, Search } from 'lucide-react';
import { PieChart, Pie, Cell, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };
const COLORS = ['#10b981', '#f59e0b', '#ef4444', 'hsl(var(--primary))'];

const statusColors: Record<string, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-yellow-100 text-yellow-700',
  overdue: 'bg-red-100 text-red-700',
  partial: 'bg-blue-100 text-blue-700',
};

export default function FeesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: stats, isLoading } = useQuery({
    queryKey: ['fees-stats'],
    queryFn: async () => {
      const { data: fees = [] } = await supabase.from('fees').select('amount, paid_amount, status, due_date, description, student_id, semester, academic_year');
      
      const totalAmount = fees.reduce((s, f) => s + Number(f.amount), 0);
      const collected = fees.reduce((s, f) => s + Number(f.paid_amount || 0), 0);
      const pending = totalAmount - collected;
      const recovery = totalAmount > 0 ? Math.round((collected / totalAmount) * 100) : 0;

      const byStatus = [
        { name: 'Paid', value: fees.filter(f => f.status === 'paid').length },
        { name: 'Pending', value: fees.filter(f => f.status === 'pending').length },
        { name: 'Overdue', value: fees.filter(f => f.status === 'overdue').length },
        { name: 'Partial', value: fees.filter(f => f.status === 'partial').length },
      ].filter(d => d.value > 0);

      const overdue = fees.filter(f => f.status === 'overdue').length;

      return { totalAmount, collected, pending, recovery, byStatus, overdue, fees, total: fees.length };
    },
  });

  const { data: feeRecords = [] } = useQuery({
    queryKey: ['fees-records', statusFilter, search],
    queryFn: async () => {
      let query = supabase.from('fees').select('*, students:student_id(enrollment_number, user_id)').order('due_date', { ascending: false });
      if (statusFilter !== 'all') query = query.eq('status', statusFilter as any);
      const { data } = await query;
      if (!data) return [];
      
      const userIds = data.map(f => (f as any).students?.user_id).filter(Boolean);
      const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);
      const profileMap = Object.fromEntries((profiles || []).map(p => [p.user_id, p.full_name]));

      return data.map(f => ({
        ...f,
        student_name: profileMap[(f as any).students?.user_id] || 'Unknown',
        enrollment: (f as any).students?.enrollment_number || '—',
      })).filter(f => !search || f.student_name.toLowerCase().includes(search.toLowerCase()) || f.enrollment.toLowerCase().includes(search.toLowerCase()));
    },
  });

  const fmt = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

  const kpis = [
    { label: 'Total Fees', value: fmt(stats?.totalAmount || 0), icon: CreditCard, color: 'text-primary' },
    { label: 'Collected', value: fmt(stats?.collected || 0), icon: CheckCircle, color: 'text-emerald-500' },
    { label: 'Pending', value: fmt(stats?.pending || 0), icon: Clock, color: 'text-yellow-500' },
    { label: 'Recovery Rate', value: `${stats?.recovery || 0}%`, icon: TrendingUp, color: 'text-primary' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-extrabold font-display flex items-center gap-2">
          <CreditCard className="h-6 w-6 text-primary" /> Fee Management
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Track and manage institution-wide fee collection</p>
      </motion.div>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : (
        <>
          <motion.div variants={container} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((k, i) => (
              <motion.div key={i} variants={item}>
                <Card className="glass-card rounded-2xl">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl bg-background', k.color)}>
                      <k.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-2xl font-extrabold font-display">{k.value}</p>
                      <p className="text-[11px] text-muted-foreground font-medium">{k.label}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {stats?.recovery !== undefined && (
            <motion.div variants={item}>
              <Card className="glass-card rounded-2xl">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold">Collection Progress</span>
                    <span className="text-sm font-bold text-primary">{stats.recovery}%</span>
                  </div>
                  <Progress value={stats.recovery} className="h-3 rounded-full" />
                  <div className="flex justify-between mt-2 text-[11px] text-muted-foreground">
                    <span>Collected: {fmt(stats.collected)}</span>
                    <span>Total: {fmt(stats.totalAmount)}</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div variants={item} className="lg:col-span-1">
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-bold">Status Breakdown</CardTitle></CardHeader>
            <CardContent className="h-[250px]">
              {stats?.byStatus?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={stats.byStatus} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" label>
                    {stats.byStatus.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie><Legend /></PieChart>
                </ResponsiveContainer>
              ) : <div className="h-full flex items-center justify-center text-muted-foreground text-sm">No data</div>}
            </CardContent>
          </Card>
        </motion.div>
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="glass-card rounded-2xl">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-bold">Recent Fee Records</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-40 pl-8 text-xs rounded-lg" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-8 w-32 text-xs rounded-lg"><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="max-h-[300px] overflow-y-auto">
              {feeRecords.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-sm">No fee records found</div>
              ) : (
                <div className="space-y-2">
                  {feeRecords.slice(0, 20).map((f: any) => (
                    <div key={f.id} className="flex items-center justify-between rounded-xl border p-3">
                      <div>
                        <p className="text-xs font-bold">{f.student_name}</p>
                        <p className="text-[10px] text-muted-foreground">{f.description} • {f.enrollment}</p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <div>
                          <p className="text-xs font-bold">₹{Number(f.amount).toLocaleString()}</p>
                          <p className="text-[10px] text-muted-foreground">Due: {new Date(f.due_date).toLocaleDateString()}</p>
                        </div>
                        <Badge className={cn('text-[9px]', statusColors[f.status])}>{f.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
