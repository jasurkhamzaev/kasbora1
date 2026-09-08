import { createClient } from "@supabase/supabase-js";

// Read Supabase credentials from Vite environment
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

/**
 * Checks whether valid Supabase credentials have been configured.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("https://"));
}

// Instantiate Supabase client
export const supabase = createClient(
  supabaseUrl || "https://nzsmdubzbkmsaglljxxi.supabase.co",
  supabaseAnonKey || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im56c21kdWJ6Ymttc2FnbGxqeHhpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg2NTc1NzQsImV4cCI6MjEwNDIzMzU3NH0.ETEI_4CJDCtCetOKTsWCTwW7MFHMujXBxSAPbAVgz4g",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export interface RegistrationPayload {
  email: string;
  password: string;
  name: string;
  surname: string;
  role: "STUDENT" | "EMPLOYER" | "UNIVERSITY";
  university?: string;
  faculty?: string;
  specialization?: string;
  gradYear?: number;
  companyName?: string;
}

export interface AuthResult {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  error?: string;
  needsConfirmation?: boolean;
}

/**
 * Real registration using Supabase Auth and Database profiles table.
 */
export async function registerWithSupabase(payload: RegistrationPayload): Promise<AuthResult> {
  const { email, password, name, surname, role, university, faculty, specialization, gradYear, companyName } = payload;

  if (!isSupabaseConfigured()) {
    console.warn("KASBORA: Supabase credentials not set in .env. Running in standalone local mode.");
    return {
      success: true,
      user: {
        id: "u_" + Math.random().toString(36).substring(2, 9),
        email,
        name: `${name} ${surname}`.trim(),
        role,
      },
    };
  }

  try {
    // 1. Sign up user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          surname,
          role,
          university: university || "TATU",
          faculty: faculty || "Kompyuter injiniringi",
          specialization: specialization || "Frontend dasturlash",
          grad_year: gradYear || 2026,
          company_name: companyName || "",
        },
      },
    });

    if (authError) {
      return {
        success: false,
        error: authError.message,
      };
    }

    const userId = authData.user?.id;
    if (!userId) {
      return {
        success: false,
        error: "Foydalanuvchi identifikatori olinmadi.",
      };
    }

    const isConfirmed = Boolean(authData.session || authData.user?.confirmed_at);

    return {
      success: true,
      user: {
        id: userId,
        email,
        name: `${name} ${surname}`.trim(),
        role,
      },
      needsConfirmation: !isConfirmed && !authData.session,
    };
  } catch (err: any) {
    console.error("Supabase registration error:", err);
    return {
      success: false,
      error: err?.message || "Ro'yxatdan o'tishda kutilmagan xatolik yuz berdi.",
    };
  }
}

/**
 * Real login using Supabase Auth.
 */
export async function loginWithSupabase(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase sozlanmagan.",
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return {
        success: false,
        error: error.message,
      };
    }

    const user = data.user;
    const { data: profile } = await supabase.from("profiles").select("name, surname, role, email").eq("id", user.id).maybeSingle();
    const fullName = [profile?.name, profile?.surname].filter(Boolean).join(" ").trim();
    return {
      success: true,
      user: {
        id: user.id,
        email: profile?.email || user.email || email,
        name: fullName || user.user_metadata?.name || email.split("@")[0],
        role: profile?.role || user.user_metadata?.role || "STUDENT",
      },
    };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Tizimga kirishda xatolik yuz berdi.",
    };
  }
}
