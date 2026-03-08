import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Verify the caller is authenticated
    const authHeader = req.headers.get("Authorization")!;
    const callerToken = authHeader.replace("Bearer ", "");
    const { data: { user: caller }, error: authError } = await adminClient.auth.getUser(callerToken);
    if (authError || !caller) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Get caller's role
    const { data: callerRole } = await adminClient.rpc("get_user_role", { _user_id: caller.id });

    const { email, full_name, role, department_id, employee_id, enrollment_number, designation, semester, year, section } = await req.json();

    if (!email || !full_name || !role) {
      return new Response(JSON.stringify({ error: "email, full_name, and role are required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Authorization checks:
    // Principal/Admin can create any role
    // HOD can create professor/student in their department only
    // Professor can create student in their department only
    if (!["principal", "admin"].includes(callerRole)) {
      if (callerRole === "hod") {
        if (!["professor", "student"].includes(role)) {
          return new Response(JSON.stringify({ error: "HOD can only add professors and students" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        // Verify HOD owns this department
        const { data: hodDept } = await adminClient.rpc("get_hod_department_id", { _user_id: caller.id });
        if (!hodDept || hodDept !== department_id) {
          return new Response(JSON.stringify({ error: "You can only add users to your own department" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      } else if (callerRole === "professor") {
        if (role !== "student") {
          return new Response(JSON.stringify({ error: "Professors can only add students" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        // Verify professor belongs to this department
        const { data: profDept } = await adminClient.rpc("get_faculty_department_id", { _user_id: caller.id });
        if (!profDept || profDept !== department_id) {
          return new Response(JSON.stringify({ error: "You can only add students to your own department" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      } else {
        return new Response(JSON.stringify({ error: "Insufficient permissions" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    // Create the user account with a temporary password
    const tempPassword = crypto.randomUUID().slice(0, 12) + "A1!";
    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name },
    });

    if (createError) {
      // If user already exists, return helpful message
      if (createError.message?.includes("already been registered")) {
        return new Response(JSON.stringify({ error: "A user with this email already exists" }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw createError;
    }

    const userId = newUser.user.id;

    // Assign role
    await adminClient.from("user_roles").insert({ user_id: userId, role });

    // Create profile (trigger may have already created one, so upsert)
    await adminClient.from("profiles").upsert({
      user_id: userId,
      full_name,
    }, { onConflict: "user_id" });

    // Role-specific record creation
    if (role === "professor" || role === "hod") {
      const empId = employee_id || `EMP-${Date.now().toString(36).toUpperCase()}`;
      await adminClient.from("faculty").insert({
        user_id: userId,
        department_id: department_id || null,
        employee_id: empId,
        designation: designation || (role === "hod" ? "Head of Department" : "Assistant Professor"),
      });
    }

    if (role === "student") {
      const enrollNum = enrollment_number || `STU-${Date.now().toString(36).toUpperCase()}`;
      await adminClient.from("students").insert({
        user_id: userId,
        department_id: department_id || null,
        enrollment_number: enrollNum,
        semester: semester || 1,
        year: year || 1,
        section: section || null,
      });
    }

    // If role is hod and department_id provided, set as department HOD
    if (role === "hod" && department_id) {
      await adminClient.from("departments").update({ hod_user_id: userId }).eq("id", department_id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        user_id: userId,
        temp_password: tempPassword,
        message: `${full_name} has been created as ${role}. Temporary password: ${tempPassword}`,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
