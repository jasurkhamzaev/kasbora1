import React, { useState } from "react";
import { Link, navigate } from "../lib/router";
import { useStore } from "../state/store";
import { useI18n } from "../lib/i18n";
import { Btn, Pill, Reveal, Stamp, Icon, I } from "../components/ui";
import SiteNav from "../components/SiteNav";
import { KasboraLogo } from "../components/Logo";

const UZS = 12500; /* 1$ ≈ 12 500 so'm */
const fmtUZS = (n: number) => n.toLocaleString("ru-RU").replace(/\u00a0/g, " ") + " so'm";

type PlanId = "free" | "pro" | "premium";
const ROLE_PLANS: Record<string, { role: string; ic: React.ReactNode; plans: { id: PlanId; name: string; uzs: number; usd: number; period: string; feats: string[]; hot?: boolean }[] }> = {
  STUDENT: {
    role: "Talaba", ic: I.users,
    plans: [
      { id: "free", name: "Beta — Bepul", uzs: 0, usd: 0, period: "pilot davrida", feats: ["3 ta assessment / oy", "Practice tasklar", "Skill Passport (public)", "1 ta loyihaga ariza / oy", "Support chat"] },
      { id: "pro", name: "Pro", uzs: 29000, usd: 2.5, period: "oyiga", hot: true, feats: ["Cheksiz assessment", "Barcha practice tasklar", "Priority mentor feedback", "5 ta loyihaga ariza / oy", "Passport PDF + QR", "Email bildirishnomalar"] },
      { id: "premium", name: "Premium", uzs: 59000, usd: 5, period: "oyiga", feats: ["Pro'dagi hammasi", "USTOZ AI karyera yordamchisi", "Cheksiz arizalar", "Karyera coaching (oyda 1)", "Employer'larga priority ko'rinish", "Telegram bot premium"] },
    ],
  },
  EMPLOYER: {
    role: "Ish beruvchi", ic: I.brief,
    plans: [
      { id: "free", name: "Starter — Bepul", uzs: 0, usd: 0, period: "pilot davrida", feats: ["1 ta faol loyiha", "10 ta passport ko'rish / oy", "Blind review (oyiga 3)", "Support chat"] },
      { id: "pro", name: "Pro", uzs: 199000, usd: 16, period: "oyiga", hot: true, feats: ["5 ta faol loyiha", "Cheksiz passport ko'rish", "Cheksiz blind review", "AI Dashboard + voronka", "Interview va task pipeline", "Email + Telegram integratsiya"] },
      { id: "premium", name: "Business", uzs: 449000, usd: 36, period: "oyiga", feats: ["Cheksiz loyihalar", "Open API kirish", "HRIS eksport (1C:ZUP)", "Dedikatsiyalangan menejer", "Brendlangan loyiha sahifasi", "Ustuvor kandidatlar oqimi"] },
    ],
  },
  UNIVERSITY: {
    role: "Universitet", ic: I.build,
    plans: [
      { id: "free", name: "Beta — Bepul", uzs: 0, usd: 0, period: "pilot davrida", feats: ["100 talabagacha", "Asosiy analytics", "CSV import", "Support chat"] },
      { id: "pro", name: "SaaS", uzs: 4900, usd: 0.4, period: "talaba/oyiga", hot: true, feats: ["500 talabagacha", "To'liq analytics + employment rate", "EduOS/SIS sinxronizatsiya", "Skill gap tahlili", "Oylik hisobot (PDF)"] },
      { id: "premium", name: "Enterprise", uzs: 9900, usd: 0.8, period: "talaba/oyiga", feats: ["Cheksiz talabalar", "Yillik litsenziya shartnomasi", "API + webhook'lar", "White-label passport", "Dedikatsiyalangan yordam", "Onsite trening"] },
    ],
  },
};

function PayModal({ role, plan, onClose }: { role: string; plan: { id: PlanId; name: string; uzs: number; usd: number; period: string }; onClose: () => void }) {
  const { me, dispatch, toast } = useStore();
  const { t, fmtDate } = useI18n();
  const [method, setMethod] = useState<"click" | "payme" | "card">("click");
  const [step, setStep] = useState<"form" | "processing" | "done">("form");
  const totalUzs = plan.uzs;
  const totalUsd = plan.usd;

  const pay = () => {
    setStep("processing");
    window.setTimeout(() => {
      if (me) dispatch({ type: "SET_PLAN", userId: me.id, plan: `${ROLE_PLANS[role].role} ${plan.name}`, months: 1 });
      setStep("done");
      toast("Obuna faollashdi!", "ok");
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative card bg-paper w-full max-w-md p-6 anim-pop shadow-[8px_8px_0_0_rgba(20,32,26,0.85)]">
        <div className="flex items-center justify-between mb-4">
          <div className="font-display font-bold text-[16px]">{step === "done" ? "Obuna faol ✓" : "To'lovni yakunlash"}</div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg border-[1.5px] border-ink bg-cream hover:bg-coral-soft flex items-center justify-center btn-press" aria-label={t("Yopish")}><Icon d={I.x} size={14} /></button>
        </div>

        {step !== "done" && (
          <>
            <div className="card-soft p-4 mb-4 flex items-center justify-between">
              <div>
                <div className="font-display font-bold text-[14px]">{ROLE_PLANS[role].role} · {plan.name}</div>
                <div className="font-mono text-[12px] text-ink-soft">{plan.period}</div>
              </div>
              <div className="text-right">
                <div className="font-display font-extrabold text-lg text-pine">{fmtUZS(totalUzs)}</div>
                <div className="font-mono text-[12px] text-ink-soft">${totalUsd.toFixed(2)} USD</div>
              </div>
            </div>

            <div className="lbl mb-2">To'lov usuli</div>
            <div className="grid grid-cols-3 gap-2 mb-5">
              {([["click", "Click", "#00B2FF"], ["payme", "Payme", "#00CCCC"], ["card", "Karta", "#7C3AED"]] as const).map(([m, l, c]) => (
                <button key={m} onClick={() => setMethod(m)}
                  className={`py-3 rounded-lg border-[1.5px] font-display font-bold text-[13px] transition-all btn-press ${method === m ? "border-pine bg-lime-soft shadow-[2px_2px_0_0_var(--color-pine)]" : "border-line bg-cream hover:border-ink"}`}
                  style={method === m ? { color: c } : {}}>
                  {l}
                </button>
              ))}
            </div>

            {method === "card" && (
              <div className="space-y-3 mb-5">
                <input className="field font-mono" placeholder="0000 0000 0000 0000" maxLength={19} aria-label="Karta raqami" />
                <div className="grid grid-cols-2 gap-3">
                  <input className="field font-mono" placeholder="MM/YY" maxLength={5} aria-label="Muddat" />
                  <input className="field font-mono" placeholder="CVV" maxLength={3} aria-label="CVV" />
                </div>
              </div>
            )}

            <Btn variant="lime" className="w-full" onClick={pay} disabled={step === "processing"}>
              {step === "processing" ? "Qayta ishlanmoqda..." : `${fmtUZS(totalUzs)} to'lash`}
            </Btn>
            <p className="text-[12px] text-ink-soft font-mono mt-3 text-center">Demo rejim — real pul yechilmaydi. 1$ ≈ 12 500 so'm.</p>
          </>
        )}

        {step === "done" && (
          <div className="text-center py-4 anim-pop">
            <div className="mx-auto w-16 h-16 rounded-full bg-lime-soft border-[1.5px] border-pine flex items-center justify-center text-pine mb-4"><Icon d={I.check} size={28} /></div>
            <div className="font-display font-bold text-[15px] mb-1">{ROLE_PLANS[role].role} · {plan.name}</div>
            <div className="font-mono text-[12px] text-ink-soft mb-5">
              {fmtDate(new Date(Date.now() + 30 * 864e5).toISOString())} gacha faol · {fmtUZS(totalUzs)} (${totalUsd.toFixed(2)})
            </div>
            <Btn variant="solid" small onClick={() => { onClose(); navigate(me?.role === "STUDENT" ? "/student" : me?.role === "EMPLOYER" ? "/employer" : me?.role === "UNIVERSITY" ? "/university" : "/"); }}>Panelga o'tish →</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Pricing() {
  const { t, theme } = useI18n();
  const { me } = useStore();
  const [pay, setPay] = useState<{ role: string; plan: (typeof ROLE_PLANS)["STUDENT"]["plans"][number] } | null>(null);

  return (
    <div className="min-h-screen dotgrid-bg">
      <SiteNav />
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <Reveal>
          <div className="max-w-2xl mb-10">
            <div className="lbl mb-2">{t("Obuna xizmatlari")}</div>
            <h1 className="font-display font-extrabold text-[clamp(1.7rem,4vw,2.8rem)] leading-tight mb-4">
              Arzon narx — <span className="text-pine">sifatli xizmat</span>
            </h1>
            <p className="text-[14px] text-ink-soft leading-relaxed">
              {t("pricing_p")}
            </p>
            <div className="flex gap-2 flex-wrap mt-4">
              <Pill tone="pine">PILOT BETA — bepul boshlang</Pill>
              <Pill tone="ink">1$ ≈ 12 500 so'm</Pill>
              <Pill tone="sky">Click · Payme · Karta</Pill>
            </div>
          </div>
        </Reveal>

        <div className="space-y-14">
          {Object.entries(ROLE_PLANS).map(([role, cfg], ri) => (
            <Reveal key={role} delay={ri * 80}>
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <span className="w-11 h-11 rounded-xl bg-lime-soft border-[1.5px] border-ink flex items-center justify-center text-pine"><Icon d={cfg.ic} size={20} /></span>
                  <div>
                    <div className="font-display font-extrabold text-[clamp(1.2rem,2.6vw,1.7rem)]">{t(cfg.role)}</div>
                    <div className="font-mono text-[12px] text-ink-soft uppercase tracking-wider">{role === "STUDENT" ? "student" : role === "EMPLOYER" ? "employer" : "university"} plans</div>
                  </div>
                  {me?.role === role && me.plan && <Stamp tone="pine" className="ml-auto">{me.plan}</Stamp>}
                </div>
                <div className="grid md:grid-cols-3 gap-5">
                  {cfg.plans.map(p => (
                    <div key={p.id} className={`relative card-soft p-6 flex flex-col h-full transition-all duration-300 hover:-translate-y-1.5 ${p.hot ? "border-[1.5px] !border-pine shadow-[5px_5px_0_0_var(--color-pine)]" : "hover:shadow-[0_16px_34px_rgba(20,32,26,0.14)]"}`}>
                      {p.hot && <span className="absolute -top-3 right-5 bg-lime border-[1.5px] border-ink rounded-sm px-2 py-0.5 font-mono text-[12px] font-bold tracking-wider rotate-1">ENG MASHHUR</span>}
                      <div className="font-display font-bold text-[15px] mb-2">{p.name}</div>
                      <div className="mb-1">
                        <span className="font-display font-extrabold text-[clamp(1.5rem,3vw,2rem)] text-pine">{p.uzs === 0 ? t("Bepul") : fmtUZS(p.uzs)}</span>
                        <span className="font-mono text-[12px] text-ink-soft ml-2">{p.uzs > 0 ? `$${p.usd} · ` : ""}{p.period}</span>
                      </div>
                      <ul className="space-y-2 my-5 flex-1">
                        {p.feats.map(f => (
                          <li key={f} className="flex items-start gap-2 text-[12.5px] text-ink-soft leading-snug">
                            <span className="text-pine mt-0.5 shrink-0"><Icon d={I.check} size={12} /></span>{f}
                          </li>
                        ))}
                      </ul>
                      {p.uzs === 0 ? (
                        <Link to="/register"><Btn variant={p.hot ? "lime" : "outline"} className="w-full">{t("Bepul boshlash")} →</Btn></Link>
                      ) : (
                        <Btn variant={p.hot ? "lime" : "solid"} className="w-full" onClick={() => {
                          if (!me) { navigate("/login"); return; }
                          setPay({ role, plan: p });
                        }}>{t("Obuna bo'lish")}</Btn>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="mt-14 card-soft p-6 md:p-8 border-l-4 !border-l-amber">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-amber"><Icon d={I.spark} size={20} /></span>
              <div className="font-display font-bold text-[15px]">{t("Talabalar uchun pilot davrida hammasi bepul")}</div>
            </div>
            <p className="text-[13px] text-ink-soft leading-relaxed max-w-3xl">
              {t("pricing_note")}
            </p>
          </div>
        </Reveal>
      </div>

      <footer className="border-t-[1.5px] border-ink bg-paper mt-10">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between flex-wrap gap-3">
          <Link to="/" aria-label="KASBORA" className="transition-transform hover:scale-[1.02]"><KasboraLogo height={26} light={theme === "dark"} /></Link>
          <div className="flex gap-4 text-[12.5px] font-semibold">
            <Link to="/faq" className="hover:text-pine transition-colors">FAQ</Link>
            <Link to="/ekotizim" className="hover:text-pine transition-colors">{t("Ekotizim")}</Link>
            <a href="mailto:hello@kasbora.uz" className="hover:text-pine transition-colors">hello@kasbora.uz</a>
          </div>
          <span className="font-mono text-[12px] text-ink-soft">{t("footer_mvp")}</span>
        </div>
      </footer>

      {pay && <PayModal role={pay.role} plan={pay.plan} onClose={() => setPay(null)} />}
    </div>
  );
}
