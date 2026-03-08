export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      accreditation_data: {
        Row: {
          academic_year: string | null
          created_at: string
          criterion: string
          description: string | null
          evidence_url: string | null
          framework: string
          id: string
          max_score: number | null
          score: number | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          academic_year?: string | null
          created_at?: string
          criterion: string
          description?: string | null
          evidence_url?: string | null
          framework?: string
          id?: string
          max_score?: number | null
          score?: number | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          academic_year?: string | null
          created_at?: string
          criterion?: string
          description?: string | null
          evidence_url?: string | null
          framework?: string
          id?: string
          max_score?: number | null
          score?: number | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      admissions: {
        Row: {
          academic_year: string | null
          applicant_name: string
          applied_at: string
          course: string | null
          created_at: string
          department_id: string | null
          documents_verified: boolean | null
          email: string | null
          id: string
          merit_score: number | null
          notes: string | null
          phone: string | null
          status: string
          updated_at: string
        }
        Insert: {
          academic_year?: string | null
          applicant_name: string
          applied_at?: string
          course?: string | null
          created_at?: string
          department_id?: string | null
          documents_verified?: boolean | null
          email?: string | null
          id?: string
          merit_score?: number | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          applicant_name?: string
          applied_at?: string
          course?: string | null
          created_at?: string
          department_id?: string | null
          documents_verified?: boolean | null
          email?: string | null
          id?: string
          merit_score?: number | null
          notes?: string | null
          phone?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admissions_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      alumni: {
        Row: {
          created_at: string
          current_company: string | null
          department_id: string | null
          email: string | null
          full_name: string
          graduation_year: number | null
          id: string
          is_verified: boolean | null
          job_title: string | null
          linkedin_url: string | null
          phone: string | null
        }
        Insert: {
          created_at?: string
          current_company?: string | null
          department_id?: string | null
          email?: string | null
          full_name: string
          graduation_year?: number | null
          id?: string
          is_verified?: boolean | null
          job_title?: string | null
          linkedin_url?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          current_company?: string | null
          department_id?: string | null
          email?: string | null
          full_name?: string
          graduation_year?: number | null
          id?: string
          is_verified?: boolean | null
          job_title?: string | null
          linkedin_url?: string | null
          phone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alumni_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          created_at: string
          date: string
          faculty_id: string
          id: string
          status: Database["public"]["Enums"]["attendance_status"]
          student_id: string
          subject_id: string
        }
        Insert: {
          created_at?: string
          date: string
          faculty_id: string
          id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id: string
          subject_id: string
        }
        Update: {
          created_at?: string
          date?: string
          faculty_id?: string
          id?: string
          status?: Database["public"]["Enums"]["attendance_status"]
          student_id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          certificate_type: string
          created_at: string
          id: string
          issued_by: string | null
          issued_date: string | null
          purpose: string | null
          remarks: string | null
          status: string
          student_id: string
          updated_at: string
        }
        Insert: {
          certificate_type?: string
          created_at?: string
          id?: string
          issued_by?: string | null
          issued_date?: string | null
          purpose?: string | null
          remarks?: string | null
          status?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          certificate_type?: string
          created_at?: string
          id?: string
          issued_by?: string | null
          issued_date?: string | null
          purpose?: string | null
          remarks?: string | null
          status?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          created_at: string
          description: string | null
          hod_user_id: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          hod_user_id?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          hod_user_id?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_registrations: {
        Row: {
          event_id: string
          id: string
          registered_at: string
          user_id: string
        }
        Insert: {
          event_id: string
          id?: string
          registered_at?: string
          user_id: string
        }
        Update: {
          event_id?: string
          id?: string
          registered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          created_by: string | null
          department_id: string | null
          description: string | null
          end_time: string | null
          event_date: string
          event_type: string | null
          id: string
          image_url: string | null
          is_registration_open: boolean | null
          location: string | null
          start_time: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          end_time?: string | null
          event_date: string
          event_type?: string | null
          id?: string
          image_url?: string | null
          is_registration_open?: boolean | null
          location?: string | null
          start_time?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          description?: string | null
          end_time?: string | null
          event_date?: string
          event_type?: string | null
          id?: string
          image_url?: string | null
          is_registration_open?: boolean | null
          location?: string | null
          start_time?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          created_at: string
          department_id: string | null
          end_time: string | null
          exam_date: string
          exam_type: string
          id: string
          max_marks: number | null
          room: string | null
          semester: number | null
          start_time: string | null
          status: string
          subject_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          end_time?: string | null
          exam_date: string
          exam_type?: string
          id?: string
          max_marks?: number | null
          room?: string | null
          semester?: number | null
          start_time?: string | null
          status?: string
          subject_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          end_time?: string | null
          exam_date?: string
          exam_type?: string
          id?: string
          max_marks?: number | null
          room?: string | null
          semester?: number | null
          start_time?: string | null
          status?: string
          subject_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exams_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty: {
        Row: {
          created_at: string
          department_id: string | null
          designation: string
          employee_id: string
          id: string
          joining_date: string | null
          qualification: string | null
          specialization: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          designation?: string
          employee_id: string
          id?: string
          joining_date?: string | null
          qualification?: string | null
          specialization?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          designation?: string
          employee_id?: string
          id?: string
          joining_date?: string | null
          qualification?: string | null
          specialization?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faculty_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      fees: {
        Row: {
          academic_year: string | null
          amount: number
          created_at: string
          description: string
          due_date: string
          id: string
          paid_amount: number | null
          paid_date: string | null
          semester: number | null
          status: Database["public"]["Enums"]["fee_status"]
          student_id: string
          updated_at: string
        }
        Insert: {
          academic_year?: string | null
          amount: number
          created_at?: string
          description: string
          due_date: string
          id?: string
          paid_amount?: number | null
          paid_date?: string | null
          semester?: number | null
          status?: Database["public"]["Enums"]["fee_status"]
          student_id: string
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          amount?: number
          created_at?: string
          description?: string
          due_date?: string
          id?: string
          paid_amount?: number | null
          paid_date?: string | null
          semester?: number | null
          status?: Database["public"]["Enums"]["fee_status"]
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fees_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      grades: {
        Row: {
          created_at: string
          grade_type: Database["public"]["Enums"]["grade_type"]
          graded_by: string | null
          id: string
          max_marks: number
          obtained_marks: number
          remarks: string | null
          student_id: string
          subject_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          grade_type: Database["public"]["Enums"]["grade_type"]
          graded_by?: string | null
          id?: string
          max_marks?: number
          obtained_marks?: number
          remarks?: string | null
          student_id: string
          subject_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          grade_type?: Database["public"]["Enums"]["grade_type"]
          graded_by?: string | null
          id?: string
          max_marks?: number
          obtained_marks?: number
          remarks?: string | null
          student_id?: string
          subject_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "grades_graded_by_fkey"
            columns: ["graded_by"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grades_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grades_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_allocations: {
        Row: {
          academic_year: string | null
          check_in: string | null
          check_out: string | null
          created_at: string
          id: string
          room_id: string
          status: string
          student_id: string
        }
        Insert: {
          academic_year?: string | null
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          id?: string
          room_id: string
          status?: string
          student_id: string
        }
        Update: {
          academic_year?: string | null
          check_in?: string | null
          check_out?: string | null
          created_at?: string
          id?: string
          room_id?: string
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hostel_allocations_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "hostel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hostel_allocations_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      hostel_rooms: {
        Row: {
          amenities: string | null
          block: string | null
          capacity: number
          created_at: string
          floor: number | null
          id: string
          occupied: number
          room_number: string
          room_type: string | null
          status: string
        }
        Insert: {
          amenities?: string | null
          block?: string | null
          capacity?: number
          created_at?: string
          floor?: number | null
          id?: string
          occupied?: number
          room_number: string
          room_type?: string | null
          status?: string
        }
        Update: {
          amenities?: string | null
          block?: string | null
          capacity?: number
          created_at?: string
          floor?: number | null
          id?: string
          occupied?: number
          room_number?: string
          room_type?: string | null
          status?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string | null
          created_at: string
          department_id: string | null
          id: string
          item_condition: string | null
          item_name: string
          location: string | null
          purchase_date: string | null
          quantity: number
          status: string
          unit_cost: number | null
          updated_at: string
          warranty_expiry: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          item_condition?: string | null
          item_name: string
          location?: string | null
          purchase_date?: string | null
          quantity?: number
          status?: string
          unit_cost?: number | null
          updated_at?: string
          warranty_expiry?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          department_id?: string | null
          id?: string
          item_condition?: string | null
          item_name?: string
          location?: string | null
          purchase_date?: string | null
          quantity?: number
          status?: string
          unit_cost?: number | null
          updated_at?: string
          warranty_expiry?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      library_books: {
        Row: {
          author: string | null
          available_copies: number
          category: string | null
          created_at: string
          id: string
          isbn: string | null
          shelf_location: string | null
          title: string
          total_copies: number
          updated_at: string
        }
        Insert: {
          author?: string | null
          available_copies?: number
          category?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          shelf_location?: string | null
          title: string
          total_copies?: number
          updated_at?: string
        }
        Update: {
          author?: string | null
          available_copies?: number
          category?: string | null
          created_at?: string
          id?: string
          isbn?: string | null
          shelf_location?: string | null
          title?: string
          total_copies?: number
          updated_at?: string
        }
        Relationships: []
      }
      library_transactions: {
        Row: {
          book_id: string
          created_at: string
          due_date: string
          fine_amount: number | null
          id: string
          issue_date: string
          return_date: string | null
          status: string
          user_id: string
        }
        Insert: {
          book_id: string
          created_at?: string
          due_date: string
          fine_amount?: number | null
          id?: string
          issue_date?: string
          return_date?: string | null
          status?: string
          user_id: string
        }
        Update: {
          book_id?: string
          created_at?: string
          due_date?: string
          fine_amount?: number | null
          id?: string
          issue_date?: string
          return_date?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_transactions_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "library_books"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          is_broadcast: boolean | null
          is_read: boolean | null
          recipient_id: string | null
          sender_id: string
          subject: string
          target_roles: string[] | null
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_broadcast?: boolean | null
          is_read?: boolean | null
          recipient_id?: string | null
          sender_id: string
          subject: string
          target_roles?: string[] | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_broadcast?: boolean | null
          is_read?: boolean | null
          recipient_id?: string | null
          sender_id?: string
          subject?: string
          target_roles?: string[] | null
        }
        Relationships: []
      }
      notices: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          department_id: string | null
          id: string
          is_active: boolean | null
          priority: string | null
          target_roles: Database["public"]["Enums"]["app_role"][] | null
          title: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean | null
          priority?: string | null
          target_roles?: Database["public"]["Enums"]["app_role"][] | null
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          id?: string
          is_active?: boolean | null
          priority?: string | null
          target_roles?: Database["public"]["Enums"]["app_role"][] | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_student: {
        Row: {
          id: string
          parent_user_id: string
          relationship: string | null
          student_id: string
        }
        Insert: {
          id?: string
          parent_user_id: string
          relationship?: string | null
          student_id: string
        }
        Update: {
          id?: string
          parent_user_id?: string
          relationship?: string | null
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_student_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll: {
        Row: {
          allowances: number | null
          basic_salary: number
          created_at: string
          deductions: number | null
          id: string
          month: string
          net_salary: number
          paid_date: string | null
          status: string
          user_id: string
          year: number
        }
        Insert: {
          allowances?: number | null
          basic_salary?: number
          created_at?: string
          deductions?: number | null
          id?: string
          month: string
          net_salary?: number
          paid_date?: string | null
          status?: string
          user_id: string
          year: number
        }
        Update: {
          allowances?: number | null
          basic_salary?: number
          created_at?: string
          deductions?: number | null
          id?: string
          month?: string
          net_salary?: number
          paid_date?: string | null
          status?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      placement_companies: {
        Row: {
          contact_email: string | null
          contact_person: string | null
          contact_phone: string | null
          created_at: string
          id: string
          industry: string | null
          name: string
          website: string | null
        }
        Insert: {
          contact_email?: string | null
          contact_person?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          name: string
          website?: string | null
        }
        Update: {
          contact_email?: string | null
          contact_person?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          name?: string
          website?: string | null
        }
        Relationships: []
      }
      placements: {
        Row: {
          academic_year: string | null
          company_id: string
          created_at: string
          id: string
          package_lpa: number | null
          placement_date: string | null
          role_offered: string | null
          status: string
          student_id: string
        }
        Insert: {
          academic_year?: string | null
          company_id: string
          created_at?: string
          id?: string
          package_lpa?: number | null
          placement_date?: string | null
          role_offered?: string | null
          status?: string
          student_id: string
        }
        Update: {
          academic_year?: string | null
          company_id?: string
          created_at?: string
          id?: string
          package_lpa?: number | null
          placement_date?: string | null
          role_offered?: string | null
          status?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "placements_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "placement_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "placements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_leaves: {
        Row: {
          approved_by: string | null
          created_at: string
          end_date: string
          id: string
          leave_type: string
          reason: string | null
          start_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          approved_by?: string | null
          created_at?: string
          end_date: string
          id?: string
          leave_type?: string
          reason?: string | null
          start_date: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_by?: string | null
          created_at?: string
          end_date?: string
          id?: string
          leave_type?: string
          reason?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          admission_date: string | null
          created_at: string
          department_id: string | null
          enrollment_number: string
          id: string
          section: string | null
          semester: number
          updated_at: string
          user_id: string
          year: number
        }
        Insert: {
          admission_date?: string | null
          created_at?: string
          department_id?: string | null
          enrollment_number: string
          id?: string
          section?: string | null
          semester?: number
          updated_at?: string
          user_id: string
          year?: number
        }
        Update: {
          admission_date?: string | null
          created_at?: string
          department_id?: string | null
          enrollment_number?: string
          id?: string
          section?: string | null
          semester?: number
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "students_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          code: string
          created_at: string
          credits: number
          department_id: string | null
          faculty_id: string | null
          id: string
          name: string
          semester: number
        }
        Insert: {
          code: string
          created_at?: string
          credits?: number
          department_id?: string | null
          faculty_id?: string | null
          id?: string
          name: string
          semester: number
        }
        Update: {
          code?: string
          created_at?: string
          credits?: number
          department_id?: string | null
          faculty_id?: string | null
          id?: string
          name?: string
          semester?: number
        }
        Relationships: [
          {
            foreignKeyName: "subjects_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subjects_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable: {
        Row: {
          created_at: string
          day_of_week: number
          department_id: string
          end_time: string
          faculty_id: string
          id: string
          room: string | null
          section: string | null
          semester: number
          start_time: string
          subject_id: string
          year: number
        }
        Insert: {
          created_at?: string
          day_of_week: number
          department_id: string
          end_time: string
          faculty_id: string
          id?: string
          room?: string | null
          section?: string | null
          semester: number
          start_time: string
          subject_id: string
          year: number
        }
        Update: {
          created_at?: string
          day_of_week?: number
          department_id?: string
          end_time?: string
          faculty_id?: string
          id?: string
          room?: string | null
          section?: string | null
          semester?: number
          start_time?: string
          subject_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "timetable_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timetable_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_routes: {
        Row: {
          assigned_students: number | null
          capacity: number | null
          created_at: string
          driver_name: string | null
          driver_phone: string | null
          end_point: string | null
          id: string
          route_name: string
          route_number: string | null
          start_point: string | null
          status: string
          stops: string[] | null
          vehicle_number: string | null
        }
        Insert: {
          assigned_students?: number | null
          capacity?: number | null
          created_at?: string
          driver_name?: string | null
          driver_phone?: string | null
          end_point?: string | null
          id?: string
          route_name: string
          route_number?: string | null
          start_point?: string | null
          status?: string
          stops?: string[] | null
          vehicle_number?: string | null
        }
        Update: {
          assigned_students?: number | null
          capacity?: number | null
          created_at?: string
          driver_name?: string | null
          driver_phone?: string | null
          end_point?: string | null
          id?: string
          route_name?: string
          route_number?: string | null
          start_point?: string | null
          status?: string
          stops?: string[] | null
          vehicle_number?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assign_first_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      get_faculty_department_id: { Args: { _user_id: string }; Returns: string }
      get_hod_department_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_hod_of_department: {
        Args: { _department_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "student"
        | "professor"
        | "hod"
        | "admin"
        | "parent"
        | "principal"
      attendance_status: "present" | "absent" | "late" | "excused"
      fee_status: "paid" | "pending" | "overdue" | "partial"
      grade_type:
        | "internal"
        | "assignment"
        | "midterm"
        | "final"
        | "project"
        | "lab"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "professor", "hod", "admin", "parent", "principal"],
      attendance_status: ["present", "absent", "late", "excused"],
      fee_status: ["paid", "pending", "overdue", "partial"],
      grade_type: [
        "internal",
        "assignment",
        "midterm",
        "final",
        "project",
        "lab",
      ],
    },
  },
} as const
