
-- 1. ADMISSIONS
CREATE TABLE public.admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_name text NOT NULL,
  email text,
  phone text,
  department_id uuid REFERENCES public.departments(id),
  course text,
  academic_year text,
  status text NOT NULL DEFAULT 'pending',
  documents_verified boolean DEFAULT false,
  merit_score numeric,
  applied_at timestamptz NOT NULL DEFAULT now(),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal and admin manage admissions" ON public.admissions FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone authenticated can view admissions" ON public.admissions FOR SELECT TO authenticated USING (true);

-- 2. EXAMS
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  exam_type text NOT NULL DEFAULT 'midterm',
  subject_id uuid REFERENCES public.subjects(id),
  department_id uuid REFERENCES public.departments(id),
  semester integer,
  exam_date date NOT NULL,
  start_time time,
  end_time time,
  room text,
  max_marks numeric DEFAULT 100,
  status text NOT NULL DEFAULT 'scheduled',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin hod manage exams" ON public.exams FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role) OR has_role(auth.uid(), 'hod'::app_role));
CREATE POLICY "Authenticated can view exams" ON public.exams FOR SELECT TO authenticated USING (true);

-- 3. LIBRARY
CREATE TABLE public.library_books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text,
  isbn text,
  category text,
  total_copies integer NOT NULL DEFAULT 1,
  available_copies integer NOT NULL DEFAULT 1,
  shelf_location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.library_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage library" ON public.library_books FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view books" ON public.library_books FOR SELECT TO authenticated USING (true);

CREATE TABLE public.library_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid REFERENCES public.library_books(id) NOT NULL,
  user_id uuid NOT NULL,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  return_date date,
  status text NOT NULL DEFAULT 'issued',
  fine_amount numeric DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.library_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage transactions" ON public.library_transactions FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "View own transactions" ON public.library_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 4. HOSTEL
CREATE TABLE public.hostel_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number text NOT NULL,
  block text,
  floor integer,
  capacity integer NOT NULL DEFAULT 2,
  occupied integer NOT NULL DEFAULT 0,
  room_type text DEFAULT 'shared',
  amenities text,
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.hostel_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage rooms" ON public.hostel_rooms FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view rooms" ON public.hostel_rooms FOR SELECT TO authenticated USING (true);

CREATE TABLE public.hostel_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES public.hostel_rooms(id) NOT NULL,
  student_id uuid REFERENCES public.students(id) NOT NULL,
  academic_year text,
  check_in date,
  check_out date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.hostel_allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage allocations" ON public.hostel_allocations FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "View own allocation" ON public.hostel_allocations FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM students s WHERE s.id = hostel_allocations.student_id AND s.user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 5. TRANSPORT
CREATE TABLE public.transport_routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_name text NOT NULL,
  route_number text,
  start_point text,
  end_point text,
  stops text[],
  vehicle_number text,
  driver_name text,
  driver_phone text,
  capacity integer DEFAULT 40,
  assigned_students integer DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.transport_routes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage transport" ON public.transport_routes FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view routes" ON public.transport_routes FOR SELECT TO authenticated USING (true);

-- 6. HR / STAFF LEAVES
CREATE TABLE public.staff_leaves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  leave_type text NOT NULL DEFAULT 'casual',
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  approved_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.staff_leaves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage leaves" ON public.staff_leaves FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Staff view own leaves" ON public.staff_leaves FOR SELECT TO authenticated USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Staff can apply leave" ON public.staff_leaves FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.payroll (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  month text NOT NULL,
  year integer NOT NULL,
  basic_salary numeric NOT NULL DEFAULT 0,
  allowances numeric DEFAULT 0,
  deductions numeric DEFAULT 0,
  net_salary numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  paid_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.payroll ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage payroll" ON public.payroll FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Staff view own payroll" ON public.payroll FOR SELECT TO authenticated USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 7. PLACEMENTS
CREATE TABLE public.placement_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  industry text,
  website text,
  contact_person text,
  contact_email text,
  contact_phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.placement_companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage companies" ON public.placement_companies FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view companies" ON public.placement_companies FOR SELECT TO authenticated USING (true);

CREATE TABLE public.placements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id) NOT NULL,
  company_id uuid REFERENCES public.placement_companies(id) NOT NULL,
  role_offered text,
  package_lpa numeric,
  placement_date date,
  status text NOT NULL DEFAULT 'placed',
  academic_year text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.placements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage placements" ON public.placements FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "View own placements" ON public.placements FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM students s WHERE s.id = placements.student_id AND s.user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 8. COMMUNICATION / MESSAGES
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  recipient_id uuid,
  subject text NOT NULL,
  body text NOT NULL,
  is_broadcast boolean DEFAULT false,
  target_roles text[],
  is_read boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can view own messages" ON public.messages FOR SELECT TO authenticated USING (auth.uid() = sender_id OR auth.uid() = recipient_id OR (is_broadcast = true) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 9. CERTIFICATES
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.students(id) NOT NULL,
  certificate_type text NOT NULL DEFAULT 'bonafide',
  purpose text,
  status text NOT NULL DEFAULT 'pending',
  issued_date date,
  issued_by uuid,
  remarks text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage certificates" ON public.certificates FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "View own certificates" ON public.certificates FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM students s WHERE s.id = certificates.student_id AND s.user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

-- 10. ACCREDITATION
CREATE TABLE public.accreditation_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  framework text NOT NULL DEFAULT 'NAAC',
  criterion text NOT NULL,
  description text,
  score numeric,
  max_score numeric DEFAULT 100,
  evidence_url text,
  status text NOT NULL DEFAULT 'in_progress',
  academic_year text,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.accreditation_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage accreditation" ON public.accreditation_data FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view accreditation" ON public.accreditation_data FOR SELECT TO authenticated USING (true);

-- 11. ALUMNI
CREATE TABLE public.alumni (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text,
  phone text,
  graduation_year integer,
  department_id uuid REFERENCES public.departments(id),
  current_company text,
  job_title text,
  linkedin_url text,
  is_verified boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.alumni ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage alumni" ON public.alumni FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view alumni" ON public.alumni FOR SELECT TO authenticated USING (true);

-- 12. INVENTORY / ASSETS
CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_name text NOT NULL,
  category text,
  department_id uuid REFERENCES public.departments(id),
  quantity integer NOT NULL DEFAULT 1,
  unit_cost numeric,
  item_condition text DEFAULT 'good',
  location text,
  purchase_date date,
  warranty_expiry date,
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Principal admin manage inventory" ON public.inventory_items FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));
CREATE POLICY "Anyone can view inventory" ON public.inventory_items FOR SELECT TO authenticated USING (true);
