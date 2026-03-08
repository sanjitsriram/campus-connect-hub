
-- Add hod_user_id to departments so principal can assign an HOD per department
ALTER TABLE public.departments ADD COLUMN hod_user_id uuid DEFAULT NULL;

-- Create a helper function to check if a user is HOD of a specific department
CREATE OR REPLACE FUNCTION public.is_hod_of_department(_user_id uuid, _department_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.departments
    WHERE id = _department_id AND hod_user_id = _user_id
  )
$$;

-- Create a helper function to get the department id where user is HOD
CREATE OR REPLACE FUNCTION public.get_hod_department_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.departments WHERE hod_user_id = _user_id LIMIT 1
$$;

-- Create a helper function to get faculty department_id for a given user
CREATE OR REPLACE FUNCTION public.get_faculty_department_id(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT department_id FROM public.faculty WHERE user_id = _user_id LIMIT 1
$$;

-- Update faculty RLS: HOD can manage faculty in their department
DROP POLICY IF EXISTS "Admins and principal can manage faculty" ON public.faculty;
CREATE POLICY "Admins principal and hod can manage faculty"
ON public.faculty FOR ALL TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'principal'::app_role) 
  OR (has_role(auth.uid(), 'hod'::app_role) AND is_hod_of_department(auth.uid(), department_id))
)
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'principal'::app_role) 
  OR (has_role(auth.uid(), 'hod'::app_role) AND is_hod_of_department(auth.uid(), department_id))
);

-- Update students RLS: faculty/professor can manage students in their department
DROP POLICY IF EXISTS "Admins and principal can manage students" ON public.students;
CREATE POLICY "Admins principal hod and faculty can manage students"
ON public.students FOR ALL TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'principal'::app_role) 
  OR (has_role(auth.uid(), 'hod'::app_role) AND is_hod_of_department(auth.uid(), department_id))
  OR (has_role(auth.uid(), 'professor'::app_role) AND get_faculty_department_id(auth.uid()) = department_id)
)
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'principal'::app_role) 
  OR (has_role(auth.uid(), 'hod'::app_role) AND is_hod_of_department(auth.uid(), department_id))
  OR (has_role(auth.uid(), 'professor'::app_role) AND get_faculty_department_id(auth.uid()) = department_id)
);
