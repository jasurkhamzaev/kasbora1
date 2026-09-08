import React, { useState } from "react";
import { Link, navigate } from "../lib/router";
import { useStore } from "../state/store";
import { useI18n } from "../lib/i18n";
import { Btn, Pill, Icon, I, Avatar, Field } from "../components/ui";
import { KasboraLogo } from "../components/Logo";
import { User, uid, now } from "../data/seed";
import { registerWithSupabase, loginWithSupabase, isSupabaseConfigured } from "../lib/supabase";

const STAFF_ALIASES: Record<string, string> = {
  "superadmin@kasbora.uz": "u_admin",
  "admin@kasbora.uz": "u_admin",
  "support@kasbora.uz": "u_support",
};

const AREA: Record<string, string> = {
  STUDENT: "student",
  EMPLOYER: "employer",
  MENTOR: "mentor",
  UNIVERSITY: "university",
  ADMIN: "admin",
  SUPPORT: "support",
};

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const { db, dispatch, login, toast } = useStore();
  const { t, theme } = useI18n();

  // Login form state
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDemos, setShowDemos] = useState(false);

  // Registration form state
  const [regRole, setRegRole] = useState<"STUDENT" | "EMPLOYER" | "UNIVERSITY">("STUDENT");
  const [org, setOrg] = useState("");
  const [f, setF] = useState({
    first: "",
    last: "",
    email2: "",
    password: "",
    city: "Toshkent",
    university: "TATU",
    faculty: "Kompyuter injiniringi",
    specialization: "Junior Frontend Developer",
    gradYear: "2026",
  });

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  // Real Supabase Login with local session fallback
  const doLogin = async () => {
    setErr("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !pass) {
      setErr(t("err_creds") || "Email va parolni kiriting.");
      return;
    }

    setLoading(true);

    try {
      // 1. Check local seed/mock database first for instant access
      const localUser = db.users.find((x) => {
        const emailMatch = x.email.toLowerCase() === cleanEmail;
        const aliasId = STAFF_ALIASES[cleanEmail];
        return (emailMatch || x.id === aliasId) && x.password === pass && !x.suspended;
      });

      if (localUser) {
        login(localUser.id);
        toast(`${localUser.name} — ${t("Xush kelibsiz")}`, "ok");
        navigate(`/${AREA[localUser.role] || "student"}`);
        setLoading(false);
        return;
      }

      // 2. If configured, attempt real Supabase authentication
      if (isSupabaseConfigured()) {
        const result = await loginWithSupabase(cleanEmail, pass);
        if (result.success && result.user) {
          // Sync authenticated user into local store session
          const role = (result.user.role as any) || "STUDENT";
          let existing = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
          if (!existing) {
            existing = {
              id: result.user.id,
              role,
              name: result.user.name,
              username: cleanEmail.split("@")[0],
              email: cleanEmail,
              password: pass,
              city: "Toshkent",
              color: "#0B5D43",
            };
            dispatch({
              type: "REGISTER",
              user: existing,
              profile: {
                userId: existing.id,
                university: "TATU",
                faculty: "Kompyuter injiniringi",
                specialization: "Frontend Developer",
                gradYear: 2026,
                city: "Toshkent",
                about: "",
                visibility: "PUBLIC",
                joined: now(),
              },
            });
          }
          login(existing.id);
          toast(`${existing.name} — ${t("Xush kelibsiz")}`, "ok");
          navigate(`/${AREA[existing.role] || "student"}`);
          setLoading(false);
          return;
        } else {
          setErr(result.error || t("err_creds") || "Email yoki parol xato.");
          setLoading(false);
          return;
        }
      }

      // If not in local db and Supabase not configured
      setErr(t("err_creds") || "Email yoki parol xato.");
    } catch (e: any) {
      setErr(e?.message || "Kutilmagan xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  // Real Supabase Registration
  const doRegister = async () => {
    setErr("");
    setSuccessMsg("");

    const first = f.first.trim();
    const last = f.last.trim();
    const cleanEmail = f.email2.trim().toLowerCase();

    if (!first || !last) {
      setErr("Ism va familiyangizni to'liq kiriting.");
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setErr("Iltimos, to'g'ri email manzilini kiriting.");
      return;
    }

    if (f.password.length < 6) {
      setErr("Parol kamida 6 ta belgidan iborat bo'lishi shart.");
      return;
    }

    if ((regRole === "EMPLOYER" || regRole === "UNIVERSITY") && !org.trim()) {
      setErr(t("err_org") || "Tashkilot nomini kiriting.");
      return;
    }

    // Check if email is already taken in current database
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setErr(t("err_email") || "Ushbu email allaqachon ro'yxatdan o'tgan.");
      return;
    }

    setLoading(true);

    try {
      // 1. Call real Supabase Auth & Database insertion
      const result = await registerWithSupabase({
        email: cleanEmail,
        password: f.password,
        name: first,
        surname: last,
        role: regRole,
        university: f.university,
        faculty: f.faculty,
        specialization: f.specialization,
        gradYear: Number(f.gradYear) || 2026,
        companyName: org.trim(),
      });

      if (!result.success) {
        setErr(result.error || "Ro'yxatdan o'tishda xatolik yuz berdi.");
        setLoading(false);
        return;
      }

      // 2. Create the unified local user and profile so app works immediately
      const newUserId = result.user?.id || uid();
      const cleanUsername = `${first}${last}`.toLowerCase().replace(/[^a-z0-9]/g, "") + Math.floor(Math.random() * 900 + 100);

      const newUser: User = {
        id: newUserId,
        role: regRole,
        name: `${first} ${last}`,
        username: cleanUsername,
        email: cleanEmail,
        password: f.password,
        city: f.city || "Toshkent",
        color: regRole === "EMPLOYER" ? "#2A7F9E" : regRole === "UNIVERSITY" ? "#4C5B2A" : "#0B5D43",
        ...(regRole === "EMPLOYER" || regRole === "UNIVERSITY" ? { org: org.trim(), verified: true } : {}),
      };

      dispatch({
        type: "REGISTER",
        user: newUser,
        profile: {
          userId: newUser.id,
          university: f.university || "TATU",
          faculty: f.faculty || "Kompyuter injiniringi",
          specialization: f.specialization || "Junior Frontend Developer",
          gradYear: Number(f.gradYear) || 2026,
          city: f.city || "Toshkent",
          about: "",
          visibility: "PUBLIC",
          joined: now(),
        },
      });

      login(newUser.id);
      setSuccessMsg("Hisob muvaffaqiyatli yaratildi. Sizning ma'lumotlaringiz xavfsiz joyda.");
      toast(t("reg_ok") || "Muvaffaqiyatli ro'yxatdan o'tdingiz!", "ok");

      setTimeout(() => {
        if (regRole === "STUDENT") navigate("/student");
        else if (regRole === "EMPLOYER") navigate("/employer");
        else if (regRole === "UNIVERSITY") navigate("/university");
        else navigate("/passport");
      }, 1000);
    } catch (e: any) {
      setErr(e?.message || "Ro'yxatdan o'tish jarayonida xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (id: string) => {
    const u = db.users.find((x) => x.id === id);
    if (!u) return;
    login(id);
    navigate(`/${AREA[u.role] || "student"}`);
    toast(`${u.name} — ${u.role}`, "info");
  };

  const devAccounts = [
    { id: "u_admin", label: "Superadmin (superadmin@kasbora.uz)", role: "ADMIN" },
    { id: "u_support", label: "Support (support@kasbora.uz)", role: "SUPPORT" },
    { id: "u_ali", label: "Ali Karimov (Talaba)", role: "STUDENT" },
    { id: "u_abc", label: "ABC Digital (Ish beruvchi)", role: "EMPLOYER" },
    { id: "u_tatu", label: "TATU (Universitet)", role: "UNIVERSITY" },
    { id: "u_mentor", label: "Dilshod Rahimov (Mentor)", role: "MENTOR" },
  ].filter((d) => db.users.some((x) => x.id === d.id));

  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr]">
      {/* Left Brand Showcase Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-doc text-docink p-10 doc-stripes relative overflow-hidden">
        <svg className="absolute -right-16 -bottom-16 opacity-[0.07] anim-spin-slow" width="420" height="420" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M13 8v48M13 32L44 8M13 32l31 24" stroke="#D9F24F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <Link to="/" className="transition-transform hover:scale-[1.02] w-fit">
          <KasboraLogo height={32} light />
        </Link>

        <div className="relative max-w-md my-auto py-8">
          <Pill tone="lime" className="mb-5">{t("PILOT · TATU × 10 KOMPANIYA")}</Pill>
          <h2 className="font-display font-extrabold text-[clamp(1.7rem,3vw,2.5rem)] leading-tight mb-4 text-docink">
            {t("auth_side_h")}
          </h2>
          <p className="text-docink/80 text-[14.5px] leading-relaxed mb-8">
            {t("auth_side_p")}
          </p>

          <div className="grid grid-cols-3 gap-3 text-center">
            {[["6", "skill"], ["3", "loyiha"], ["84", "readiness"]].map(([v, l]) => (
              <div key={l} className="rounded-lg border border-docline py-3 bg-docink/[0.03]">
                <div className="font-display font-extrabold text-xl text-lime">{v}</div>
                <div className="font-mono text-[11px] text-docink/60 uppercase tracking-wider">{l}</div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2 text-[12px] font-mono text-docink/70">
            <span className="w-2 h-2 rounded-full bg-lime animate-pulse" />
            Sizning ma'lumotlaringiz xavfsiz joyda
          </div>
        </div>

        <div className="font-mono text-[11.5px] font-bold tracking-[0.2em] text-lime">
          {t("slogan")}
        </div>
      </aside>

      {/* Right Authentication Form */}
      <main className="flex items-center justify-center p-5 md:p-10 dotgrid-bg">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-6 text-center">
            <Link to="/" className="inline-block">
              <KasboraLogo height={28} light={theme === "dark"} />
            </Link>
          </div>

          <div className="card-soft p-6 md:p-8 shadow-[6px_6px_0_0_rgba(20,32,26,0.85)] border border-line">
            {/* Mode Switcher Tabs */}
            <div className="flex gap-2 mb-6">
              {(["login", "register"] as const).map((m) => (
                <Link key={m} to={`/${m}`} className="flex-1">
                  <span
                    className={`block text-center py-2.5 rounded-lg border-[1.5px] font-display font-bold text-[13px] transition-all ${mode === m
                      ? "bg-pine text-cream border-pine shadow-sm"
                      : "bg-cream border-line text-ink-soft hover:border-ink hover:text-ink"
                      }`}
                  >
                    {m === "login" ? t("Kirish") : t("Ro'yxatdan o'tish")}
                  </span>
                </Link>
              ))}
            </div>

            {/* Error Message Banner */}
            {err && (
              <div className="anim-pop mb-4 rounded-lg border-[1.5px] border-coral bg-coral-soft px-4 py-3 text-[13px] font-semibold text-coral flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0"><Icon d={I.x} size={15} /></span>
                <span className="flex-1 leading-snug">{err}</span>
              </div>
            )}

            {/* Success Message Banner */}
            {successMsg && (
              <div className="anim-pop mb-4 rounded-lg border-[1.5px] border-pine bg-lime-soft px-4 py-3 text-[13px] font-semibold text-pine flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0"><Icon d={I.check} size={15} /></span>
                <span className="flex-1 leading-snug">{successMsg}</span>
              </div>
            )}

            {mode === "login" ? (
              /* LOGIN FORM */
              <div className="space-y-4">
                <div>
                  <h1 className="font-display font-bold text-xl mb-1">{t("Xush kelibsiz")}</h1>
                  <p className="text-[13px] text-ink-soft">Platformaga kirish uchun email va parolingizni kiriting.</p>
                </div>

                <Field label={t("Email")}>
                  <input
                    className="field"
                    type="email"
                    value={email}
                    disabled={loading}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="foydalanuvchi@kasbora.uz"
                    autoComplete="email"
                  />
                </Field>

                <Field label={t("Parol")}>
                  <input
                    className="field"
                    type="password"
                    value={pass}
                    disabled={loading}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    onKeyDown={(e) => e.key === "Enter" && doLogin()}
                  />
                </Field>

                <Btn
                  variant="lime"
                  className="w-full !py-3 font-display font-bold text-[14px]"
                  disabled={loading}
                  onClick={doLogin}
                >
                  {loading ? "Kirilmoqda..." : `${t("Kirish")} →`}
                </Btn>

                {/* Developer Accounts Dropdown / Quick Login */}
                <div className="pt-4 border-t border-dashed border-line">
                  <button
                    type="button"
                    onClick={() => setShowDemos(!showDemos)}
                    className="text-[12px] font-mono text-ink-soft hover:text-pine flex items-center justify-between w-full"
                  >
                    <span>Test hisoblar bilan sinash</span>
                    <span>{showDemos ? "▲ yopish" : "▼ ochish"}</span>
                  </button>

                  {showDemos && (
                    <div className="grid grid-cols-1 gap-1.5 mt-2.5 anim-slide-up">
                      {devAccounts.map((d) => {
                        const u = db.users.find((x) => x.id === d.id);
                        if (!u) return null;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => quickLogin(d.id)}
                            className="flex items-center gap-2.5 rounded-lg border border-line bg-paper px-3 py-2 text-left btn-press hover:border-pine hover:bg-lime-soft/40 transition-all text-[12px]"
                          >
                            <Avatar name={u.name} color={u.color} size={26} />
                            <span className="min-w-0 flex-1 truncate font-medium">{d.label}</span>
                            <Pill tone="ink" className="text-[10px] py-0.5 px-1.5">{d.role}</Pill>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* REGISTRATION FORM */
              <div className="space-y-4">
                <div>
                  <h1 className="font-display font-bold text-xl mb-1">{t("Akkaunt yaratish")}</h1>
                  <p className="text-[13px] text-ink-soft">KASBORA tizimida yangi hisob yarating.</p>
                  <p className="mt-1.5 text-[12px] font-medium text-pine">Sizning ma'lumotlaringiz xavfsiz joyda.</p>
                </div>

                {/* Role Switcher Tabs */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-soft mb-1.5 font-bold">
                    Ro'yxatdan o'tish turi
                  </label>
                  <div className="flex gap-2">
                    {([
                      ["STUDENT", t("Talaba")],
                      ["EMPLOYER", t("Ish beruvchi")],
                      ["UNIVERSITY", t("Universitet")],
                    ] as const).map(([r, l]) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRegRole(r)}
                        className={`flex-1 py-2 px-1 rounded-lg border-[1.5px] font-display font-bold text-[12px] transition-all btn-press ${regRole === r
                          ? "bg-pine text-cream border-pine shadow-sm"
                          : "bg-cream border-line text-ink-soft hover:border-ink hover:text-ink"
                          }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Organization Field (if Employer or University) */}
                {(regRole === "EMPLOYER" || regRole === "UNIVERSITY") && (
                  <Field
                    label={regRole === "EMPLOYER" ? t("Kompaniya nomi") : t("Universitet")}
                  >
                    <input
                      className="field"
                      value={org}
                      disabled={loading}
                      onChange={(e) => setOrg(e.target.value)}
                      placeholder={regRole === "EMPLOYER" ? "Kompaniya nomi (masalan, ABC Digital)" : "Universitet nomi (masalan, TATU)"}
                    />
                  </Field>
                )}

                {/* Name & Surname */}
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t("Ism")}>
                    <input
                      className="field"
                      value={f.first}
                      disabled={loading}
                      onChange={(e) => setF({ ...f, first: e.target.value })}
                      placeholder="Ali"
                      autoComplete="given-name"
                    />
                  </Field>
                  <Field label={t("Familiya")}>
                    <input
                      className="field"
                      value={f.last}
                      disabled={loading}
                      onChange={(e) => setF({ ...f, last: e.target.value })}
                      placeholder="Karimov"
                      autoComplete="family-name"
                    />
                  </Field>
                </div>

                {/* Email Address */}
                <Field label={t("Email")}>
                  <input
                    className="field"
                    type="email"
                    value={f.email2}
                    disabled={loading}
                    onChange={(e) => setF({ ...f, email2: e.target.value })}
                    placeholder="alikarimov@student.uz"
                    autoComplete="email"
                  />
                </Field>

                {/* Password & City */}
                <div className="grid grid-cols-2 gap-3">
                  <Field label={t("Parol")}>
                    <input
                      className="field"
                      type="password"
                      value={f.password}
                      disabled={loading}
                      onChange={(e) => setF({ ...f, password: e.target.value })}
                      placeholder="Kamida 6 belgi"
                      autoComplete="new-password"
                    />
                  </Field>
                  <Field label={t("Shahar")}>
                    <input
                      className="field"
                      value={f.city}
                      disabled={loading}
                      onChange={(e) => setF({ ...f, city: e.target.value })}
                      placeholder="Toshkent"
                    />
                  </Field>
                </div>

                {/* Student specific details */}
                {regRole === "STUDENT" && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-3">
                      <Field label={t("Universitet")}>
                        <select
                          className="field"
                          value={f.university}
                          disabled={loading}
                          onChange={(e) => setF({ ...f, university: e.target.value })}
                        >
                          <option value="TATU">TATU</option>
                          <option value="Inha University in Tashkent">Inha University</option>
                          <option value="WIUT">WIUT</option>
                          <option value="Amity University Tashkent">Amity University</option>
                          <option value="NUUz">O'zMU</option>
                          <option value="Boshqa">Boshqa OTM</option>
                        </select>
                      </Field>
                      <Field label={t("Bitiruv yili")}>
                        <input
                          type="number"
                          className="field font-mono"
                          value={f.gradYear}
                          disabled={loading}
                          onChange={(e) => setF({ ...f, gradYear: e.target.value })}
                          placeholder="2026"
                          min="2000"
                          max="2100"
                        />
                      </Field>
                    </div>

                    <Field label={t("Yo'nalish")}>
                      <input
                        className="field"
                        value={f.specialization}
                        disabled={loading}
                        onChange={(e) => setF({ ...f, specialization: e.target.value })}
                        placeholder="Junior Frontend Developer"
                      />
                    </Field>
                  </div>
                )}

                {/* Submit button */}
                <Btn
                  variant="lime"
                  className="w-full !py-3 font-display font-bold text-[14px] mt-2"
                  disabled={loading}
                  onClick={doRegister}
                >
                  {loading ? "Hisob yaratilmoqda..." : `${t("Ro'yxatdan o'tish")} →`}
                </Btn>
              </div>
            )}
          </div>

          {/* Bottom Switcher Link */}
          <p className="text-center text-[13px] text-ink-soft mt-5 font-medium">
            {mode === "login" ? t("Akkauntingiz yo'qmi?") : t("Allaqachon akkauntingiz bormi?")}{" "}
            <Link
              to={mode === "login" ? "/register" : "/login"}
              className="font-bold text-pine hover:underline ml-1"
            >
              {mode === "login" ? t("Ro'yxatdan o'tish") : t("Kirish")}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
