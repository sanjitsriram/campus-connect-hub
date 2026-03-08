
-- Drop the broken insert policy
DROP POLICY IF EXISTS "Users can set own first role" ON public.user_roles;

-- Create a security definer function to assign first role (bypasses RLS)
CREATE OR REPLACE FUNCTION public.assign_first_role(_user_id uuid, _role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow if user has no role yet
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id) THEN
    RAISE EXCEPTION 'User already has a role assigned';
  END IF;
  
  INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);
END;
$$;
