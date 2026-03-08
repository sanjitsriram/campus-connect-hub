import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { BookOpen, Plus, Search, Library } from 'lucide-react';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.03 } } };
const item = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } };

export default function LibraryPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', author: '', isbn: '', category: '', total_copies: '1', shelf_location: '' });

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['library_books'],
    queryFn: async () => { const { data } = await supabase.from('library_books').select('*').order('title'); return data || []; },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const copies = Number(form.total_copies) || 1;
      const { error } = await supabase.from('library_books').insert({
        title: form.title, author: form.author || null, isbn: form.isbn || null,
        category: form.category || null, total_copies: copies, available_copies: copies, shelf_location: form.shelf_location || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['library_books'] }); toast.success('Book added'); setOpen(false); setForm({ title: '', author: '', isbn: '', category: '', total_copies: '1', shelf_location: '' }); },
    onError: () => toast.error('Failed to add book'),
  });

  const filtered = books.filter((b: any) => b.title.toLowerCase().includes(search.toLowerCase()) || (b.author || '').toLowerCase().includes(search.toLowerCase()));
  const totalBooks = books.reduce((s: number, b: any) => s + b.total_copies, 0);
  const available = books.reduce((s: number, b: any) => s + b.available_copies, 0);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-display flex items-center gap-2"><Library className="h-6 w-6 text-primary" /> Library</h1>
          <p className="text-sm text-muted-foreground mt-1">Book catalog & issue management</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="btn-gradient rounded-xl"><Plus className="h-4 w-4 mr-1" /> Add Book</Button></DialogTrigger>
          <DialogContent className="glass-card rounded-2xl">
            <DialogHeader><DialogTitle>Add Book</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Title *" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Author" value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
                <Input placeholder="ISBN" value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                <Input placeholder="Copies" type="number" value={form.total_copies} onChange={e => setForm(f => ({ ...f, total_copies: e.target.value }))} />
                <Input placeholder="Shelf" value={form.shelf_location} onChange={e => setForm(f => ({ ...f, shelf_location: e.target.value }))} />
              </div>
              <Button className="w-full btn-gradient rounded-xl" onClick={() => addMutation.mutate()} disabled={!form.title || addMutation.isPending}>
                {addMutation.isPending ? 'Adding...' : 'Add Book'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-3 gap-3">
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{books.length}</p><p className="text-[11px] text-muted-foreground">Titles</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{totalBooks}</p><p className="text-[11px] text-muted-foreground">Total Copies</p></CardContent></Card>
        <Card className="glass-card rounded-2xl"><CardContent className="p-4 text-center"><p className="text-2xl font-extrabold">{available}</p><p className="text-[11px] text-muted-foreground">Available</p></CardContent></Card>
      </motion.div>

      <motion.div variants={item} className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input placeholder="Search books..." className="pl-9 rounded-xl" value={search} onChange={e => setSearch(e.target.value)} /></motion.div>

      {isLoading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-2xl" />)}</div> : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
          {filtered.map((b: any) => (
            <motion.div key={b.id} variants={item}>
              <Card className="glass-card rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm flex items-center gap-2"><BookOpen className="h-3.5 w-3.5 text-primary" />{b.title}</p>
                    <p className="text-[11px] text-muted-foreground">{b.author || 'Unknown Author'} · {b.category || 'General'}{b.shelf_location ? ` · Shelf ${b.shelf_location}` : ''}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge variant={b.available_copies > 0 ? 'default' : 'destructive'} className="text-[10px]">{b.available_copies}/{b.total_copies} available</Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
          {filtered.length === 0 && <Card className="glass-card rounded-2xl"><CardContent className="py-16 text-center"><Library className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" /><p className="text-muted-foreground">No books found</p></CardContent></Card>}
        </motion.div>
      )}
    </motion.div>
  );
}
