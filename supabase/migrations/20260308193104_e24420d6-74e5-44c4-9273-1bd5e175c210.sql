
-- Allow principal role to manage departments, subjects, events, notices, fees, faculty, students
-- Update existing policies to include principal

DROP POLICY IF EXISTS "Admins can manage departments" ON public.departments;
CREATE POLICY "Admins and principal can manage departments"
ON public.departments FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

DROP POLICY IF EXISTS "Admins can manage faculty" ON public.faculty;
CREATE POLICY "Admins and principal can manage faculty"
ON public.faculty FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

DROP POLICY IF EXISTS "Admins can manage students" ON public.students;
CREATE POLICY "Admins and principal can manage students"
ON public.students FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

DROP POLICY IF EXISTS "Admins can manage fees" ON public.fees;
CREATE POLICY "Admins and principal can manage fees"
ON public.fees FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role));

DROP POLICY IF EXISTS "Admins can manage events" ON public.events;
CREATE POLICY "Admins principal and hod can manage events"
ON public.events FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role) OR has_role(auth.uid(), 'hod'::app_role));

DROP POLICY IF EXISTS "Admins can manage notices" ON public.notices;
CREATE POLICY "Admins principal and hod can manage notices"
ON public.notices FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role) OR has_role(auth.uid(), 'hod'::app_role));

DROP POLICY IF EXISTS "Admins can manage subjects" ON public.subjects;
DROP POLICY IF EXISTS "Admins can manage subjects " ON public.subjects;
CREATE POLICY "Admins principal and hod can manage subjects"
ON public.subjects FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role) OR has_role(auth.uid(), 'hod'::app_role));

DROP POLICY IF EXISTS "Admins can manage timetable" ON public.timetable;
DROP POLICY IF EXISTS "Admins can manage timetable " ON public.timetable;
CREATE POLICY "Admins principal and hod can manage timetable"
ON public.timetable FOR ALL TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'principal'::app_role) OR has_role(auth.uid(), 'hod'::app_role));
