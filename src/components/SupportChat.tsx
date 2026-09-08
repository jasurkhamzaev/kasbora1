import React, { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../lib/i18n";
import { useStore } from "../state/store";
import { Icon, I } from "./ui";

const nowT = () => new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });

/**
 * KASBORA yordam xizmati — passport uslubidagi noyob chat oynasi.
 * Xabarlar store orqali KASBORA xodimi (SUPPORT rol) paneliga real vaqtda tushadi,
 * xodim javob yozsa shu yerda darhol ko'rinadi.
 */
export default function SupportChat() {
  const { t, lang } = useI18n();
  const { db, me, dispatch } = useStore();
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(false);
  const [botMsgs, setBotMsgs] = useState<{ text: string; time: string }[]>([]);
  const bodyRef = useRef<HTMLDivElement>(null);
  const typingRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (typingRef.current) clearTimeout(typingRef.current);
    };
  }, []);

  /* ---------- user identity (real yoki guest) ---------- */
  const guestId = useMemo(() => {
    try {
      let g = localStorage.getItem("kasbora_guest_id");
      if (!g) { g = "g" + Math.random().toString(36).slice(2, 8); localStorage.setItem("kasbora_guest_id", g); }
      return g;
    } catch { return "guest"; }
  }, []);
  const isGuest = !me;
  const userName = me ? me.name : "Mehmon";
  const userEmail = me ? me.email.toLowerCase() : `${guestId}@guest.kasbora`;
  const userRole = me ? me.role : "GUEST";
  /* Butun email'dan deterministik hash — kesilmaydi, ikki xil foydalanuvchi
     hech qachon bitta suhbatga tushmaydi, katta-kichik harf farqlanmaydi. */
  const chatId = useMemo(() => {
    let h = 5381;
    for (let i = 0; i < userEmail.length; i++) h = ((h << 5) + h + userEmail.charCodeAt(i)) >>> 0;
    return "sc_" + h.toString(36);
  }, [userEmail]);

  /* ---------- store'dagi suhbat ---------- */
  const chat = db.supportChats.find(c => c.id === chatId);
  const storeMsgs = chat?.messages || [];

  const W = {
    hi: {
      uz: "Salom! 👋 Men KASBORA yordam botiman. Savolingizni yozing — xodimimiz real vaqtda javob beradi.",
      ru: "Здравствуйте! 👋 Я бот поддержки KASBORA. Напишите вопрос — сотрудник ответит в реальном времени.",
      en: "Hi! 👋 I'm the KASBORA support bot. Write your question — our agent replies in real time.",
      tr: "Merhaba! 👋 Ben KASBORA destek botuyum. Sorunuzu yazın — çalışanımız gerçek zamanlı yanıtlar.",
      kk: "Сәлем! 👋 Мен KASBORA қолдау ботпын. Сұрағыңызды жазыңыз — қызметкер нақты уақытта жауап береді.",
      kaa: "Sálem! 👋 Men KASBORA járdem botıman. Sorawıńızdı jazıń — xızmetkerimiz real waqıtta juwap beredi.",
    },
    ack: {
      uz: "Rahmat! Xabaringiz xodimga yuborildi ✓ Tez orada javob olasiz.",
      ru: "Спасибо! Сообщение отправлено сотруднику ✓ Скоро получите ответ.",
      en: "Thanks! Your message was sent to an agent ✓ You'll get a reply soon.",
      tr: "Teşekkürler! Mesajınız çalışana iletildi ✓ Yakında yanıt alacaksınız.",
      kk: "Рахмет! Хабарламаңыз қызметкерге жіберілді ✓ Жақында жауап аласыз.",
      kaa: "Raxmet! Xabarıńız xızmetkerge jiberildi ✓ Jaqında juwap alasız.",
    },
    quick: {
      uz: ["Narxlar qancha?", "Qanday boshlayman?", "Passport haqida"],
      ru: ["Сколько стоит?", "Как начать?", "О паспорте"],
      en: ["How much is it?", "How do I start?", "About the Passport"],
      tr: ["Fiyatlar ne kadar?", "Nasıl başlarım?", "Pasaport hakkında"],
      kk: ["Бағасы қанша?", "Қалай бастаймын?", "Паспорт туралы"],
      kaa: ["Baxası qansha?", "Qalay baslayman?", "Pasport haqqında"],
    },
    ans: {
      uz: "Talabalar uchun pilot davrida hammasi bepul! Ish beruvchilar — oyiga 199 000 so'mdan ($16), universitetlar — talaba boshiga 4 900 so'mdan ($0.4). Xodimimiz ham tez orada bog'lanadi.",
      ru: "Студентам на время пилота всё бесплатно! Работодателям — от 199 000 сум/мес ($16), университетам — 4 900 сум за студента ($0.4). Сотрудник тоже скоро свяжется.",
      en: "Everything is free for students during the pilot! Employers — from 199,000 UZS/mo ($16), universities — 4,900 UZS per student ($0.4). An agent will also reach out soon.",
      tr: "Pilot süresince öğrencilere her şey ücretsiz! İşverenlere — ayda 199.000 UZS'ten ($16), üniversitelere — öğrenci başına 4.900 UZS'ten ($0.4). Çalışanımız da yakında dönüş yapar.",
      kk: "Пилот кезінде студенттерге бәрі тегін! Жұмыс берушілерге — айына 199 000 сумнан ($16), университеттерге — студент басына 4 900 сумнан ($0.4). Қызметкер де жақында хабарласады.",
      kaa: "Pilot dáwirinde studentlerge hámmesi biypul! Jumıs beriwshilerge — ayına 199 000 sumnan ($16), universitetlerge — student basına 4 900 sumnan ($0.4). Xızmetkerimiz de jaqında baylanısadı.",
    },
  };
  const L = (k: "hi" | "ack" | "quick" | "ans") => (W[k] as Record<string, string | string[]>)[lang] || (W[k] as Record<string, string | string[]>)["uz"];
  const hi = L("hi") as string;
  const ack = L("ack") as string;
  const quick = L("quick") as string[];
  const ans = L("ans") as string;

  /* xodim javob yozsa va oyna yopiq bo'lsa — bildirish belgisi yonadi */
  const agentCount = storeMsgs.filter(m => m.from === "agent").length;
  const prevAgent = useRef(agentCount);
  useEffect(() => {
    if (agentCount > prevAgent.current && !open) setUnread(true);
    prevAgent.current = agentCount;
  }, [agentCount, open]);

  useEffect(() => { if (open) setUnread(false); }, [open]);
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [storeMsgs.length, botMsgs.length, typing, open]);

  const send = (v: string) => {
    const msg = v.trim();
    if (!msg || typing) return;
    setTxt("");
    /* 1) store'ga yozamiz — xodim paneliga tushadi */
    dispatch({ type: "SUPPORT_SEND", chatId, userName, userEmail, userRole, text: msg, time: nowT() });
    /* 2) tezkor bot tasdig'i (debound va dublikat oldini olish) */
    if (typingRef.current) clearTimeout(typingRef.current);
    setTyping(true);
    const isQuick = quick.some(q => msg.toLowerCase().includes(q.toLowerCase()));
    const replyText = isQuick ? ans : ack;
    typingRef.current = window.setTimeout(() => {
      setTyping(false);
      setBotMsgs(b => {
        if (b.length > 0 && b[b.length - 1].text === replyText) return b;
        return [...b, { text: replyText, time: nowT() }];
      });
      if (!open) setUnread(true);
    }, 750);
  };

  const hasAny = storeMsgs.length > 0 || botMsgs.length > 0;

  return (
    <>
      {/* FAB — o'ng pastda, jonli pulsli */}
      <button
        onClick={() => setOpen(!open)}
        aria-label={t("Yordam") || "Yordam"}
        aria-expanded={open}
        className="fixed bottom-20 md:bottom-5 right-5 z-[90] group btn-press transition-all duration-300"
      >
        <span className={`absolute inset-0 rounded-full ${!open && unread ? "live-dot" : ""}`} style={{ background: "var(--color-pine)", opacity: 0.35, transform: "scale(1.35)" }} />
        <span className="relative w-14 h-14 rounded-full border-[1.5px] border-ink flex items-center justify-center shadow-[4px_4px_0_0_rgba(20,32,26,0.85)] transition-all duration-300 group-hover:-translate-y-1"
          style={{ background: open ? "var(--color-coral)" : "var(--color-lime)" }}>
          <Icon d={open ? I.x : I.chat} size={22} />
        </span>
        {unread && !open && (
          <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-coral text-cream text-[12px] font-bold flex items-center justify-center border-[1.5px] border-paper">1</span>
        )}
      </button>

      {/* CHAT PANEL — passport uslubida */}
      {open && (
        <div className="fixed bottom-36 md:bottom-24 left-4 right-4 sm:left-auto sm:right-5 sm:w-[360px] z-[89] anim-slide-up">
          <div className="perf card overflow-hidden shadow-[8px_8px_0_0_rgba(20,32,26,0.85)] flex flex-col" style={{ maxHeight: "min(520px, 70vh)" }}>
            {/* doc header */}
            <div className="bg-doc text-docink px-4 py-3.5 doc-stripes shrink-0">
              <div className="flex items-center gap-3">
                <span className="relative w-10 h-10 rounded-xl bg-lime text-pine-ink font-display font-extrabold text-base flex items-center justify-center border-2 border-docline shrink-0">
                  K
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#3BC98F] border-2 border-doc" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-[13.5px] leading-tight">{t("KASBORA Yordam") || "KASBORA Yordam"}</div>
                  <div className="font-mono text-[12px] text-docink/70 flex items-center gap-1.5">
                    <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#3BC98F] inline-block" /> {t("online") || "online"} · {isGuest ? (t("Mehmon") || "Mehmon") : userName}
                  </div>
                </div>
                <span className="font-mono text-[12px] tracking-widest text-lime">PILOT</span>
              </div>
            </div>

            {/* messages */}
            <div ref={bodyRef} className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-cream" style={{ minHeight: 200 }}>
              {/* greeting */}
              <div className="flex justify-start anim-slide-up">
                <div className="max-w-[85%] px-3.5 py-2.5 text-[12.5px] leading-relaxed bg-paper border border-line rounded-xl rounded-bl-sm">
                  {hi}
                </div>
              </div>
              {/* store xabarlari (user + xodim) */}
              {storeMsgs.map((m, i) => (
                <div key={i} className={`anim-slide-up flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${m.from === "user"
                    ? "bg-pine text-cream rounded-xl rounded-br-sm"
                    : "bg-lime-soft border border-pine/40 rounded-xl rounded-bl-sm"}`}>
                    {m.from === "agent" && m.agentName && (
                      <span className="block font-mono text-[12px] font-bold text-pine-deep mb-0.5">{m.agentName} · {t("Xodim") || "Xodim"}</span>
                    )}
                    {m.text}
                    <span className={`block text-right font-mono text-[12px] mt-1 ${m.from === "user" ? "text-cream/60" : "text-ink-soft"}`}>{m.time}</span>
                  </div>
                </div>
              ))}
              {/* lokal bot tezkor javoblari */}
              {botMsgs.map((m, i) => (
                <div key={"b" + i} className="anim-slide-up flex justify-start">
                  <div className="max-w-[85%] px-3.5 py-2.5 text-[12.5px] leading-relaxed bg-paper border border-line rounded-xl rounded-bl-sm">
                    {m.text}
                    <span className="block text-right font-mono text-[12px] mt-1 text-ink-soft">{m.time}</span>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start anim-pop">
                  <div className="bg-paper border border-line rounded-xl rounded-bl-sm px-4 py-3 flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <span key={i} className="w-1.5 h-1.5 rounded-full bg-pine live-dot" style={{ animationDelay: `${i * 0.18}s` }} />
                    ))}
                  </div>
                </div>
              )}
              {!hasAny && !typing && (
                <div className="text-center font-mono text-[12px] text-ink-soft pt-2">{t("Birinchi xabaringizni yozing") || "Birinchi xabaringizni yozing"}</div>
              )}
            </div>

            {/* quick replies */}
            <div className="px-3.5 pt-2.5 pb-1 flex gap-1.5 flex-wrap bg-cream shrink-0">
              {quick.map(qq => (
                <button key={qq} onClick={() => send(qq)} disabled={typing}
                  className={`font-mono text-[12px] font-bold px-2.5 py-1 rounded-full border-[1.5px] border-pine text-pine bg-paper hover:bg-lime-soft btn-press transition-colors ${typing ? "opacity-40 cursor-not-allowed" : ""}`}>
                  {qq}
                </button>
              ))}
            </div>

            {/* input */}
            <div className="p-3.5 pt-2 bg-cream shrink-0">
              <div className="flex gap-2">
                <input
                  className="field !py-2.5"
                  placeholder={t("Xabar yozing...") || "Xabar yozing..."}
                  value={txt}
                  onChange={e => setTxt(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && send(txt)}
                  aria-label={t("Xabar yozing...") || "Xabar yozing..."}
                />
                <button onClick={() => send(txt)} aria-label={t("Yuborish") || "Yuborish"}
                  className="w-11 h-11 shrink-0 rounded-lg border-[1.5px] border-ink bg-lime flex items-center justify-center btn-press hover:-translate-y-0.5 transition-all">
                  <Icon d={I.arrow} size={16} />
                </button>
              </div>
              <div className="font-mono text-[12px] text-ink-soft mt-2 text-center">Telegram: @kasbora_bot · hello@kasbora.uz</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
