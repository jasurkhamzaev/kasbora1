import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../state/store";
import { useI18n } from "../lib/i18n";
import { Btn, Pill, Empty, Icon, I, Avatar } from "../components/ui";
import { StaffPassportDirectory } from "./Passport";

const nowT = () => new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });

/**
 * KASBORA xodimi (SUPPORT rol) paneli.
 * Foydalanuvchilar support chat'da yozgan xabarlar shu yerda ko'rinadi,
 * xodim javob yozsa foydalanuvchi chat oynasida real vaqtda paydo bo'ladi.
 */
export default function SupportArea({ tab = "inbox" }: { tab?: string }) {
  if (tab === "passports") return <StaffPassportDirectory backTo="/support" />;
  return <SupportInbox />;
}

function SupportInbox() {
  const { db, me, dispatch, toast } = useStore();
  const { t, fmtAgo } = useI18n();
  const [filter, setFilter] = useState<"ALL" | "OPEN" | "RESOLVED">("ALL");
  const [selId, setSelId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const msgBoxRef = useRef<HTMLDivElement>(null);

  const chats = useMemo(
    () => [...db.supportChats].sort((a, b) => (b.lastAt || "").localeCompare(a.lastAt || "")),
    [db.supportChats]
  );
  const filtered = chats.filter(c => filter === "ALL" || c.status === filter);
  const sel = chats.find(c => c.id === selId) || filtered[0] || null;
  const openCount = chats.filter(c => c.status === "OPEN").length;
  const resolvedCount = chats.filter(c => c.status === "RESOLVED").length;

  /* Suhbat ochilganda yoki yangi xabar kelganda ro'yxatni eng oxiriga scroll qilish */
  useEffect(() => {
    if (msgBoxRef.current) {
      msgBoxRef.current.scrollTo({ top: msgBoxRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [sel?.id, sel?.messages.length]);

  const sendReply = () => {
    const v = reply.trim();
    if (!v || !sel) return;
    dispatch({ type: "SUPPORT_REPLY", chatId: sel.id, text: v, time: nowT(), agentName: me?.name || "KASBORA" });
    setReply("");
    toast(t("Javob yuborildi") || "Javob yuborildi", "ok");
  };

  const resolve = () => {
    if (!sel) return;
    dispatch({ type: "SUPPORT_RESOLVE", chatId: sel.id });
    toast(t("Suhbat yopildi") || "Suhbat yopildi", "info");
  };

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="card-soft p-4 md:p-5 flex items-center gap-4 flex-wrap border-l-4 !border-l-violet doc-stripes">
        <span className="w-11 h-11 rounded-xl bg-violet text-cream border-[1.5px] border-ink flex items-center justify-center shrink-0"><Icon d={I.chat} size={20} /></span>
        <div className="min-w-0 flex-1">
          <div className="font-display font-bold text-[15px]">{t("Yordam markazi — xodim paneli") || "Yordam markazi — xodim paneli"}</div>
          <div className="text-[12.5px] text-ink-soft">{t("Foydalanuvchi xabarlari real vaqtda shu yerda. Javobingiz ularning chat oynasida darhol ko'rinadi.") || "Foydalanuvchi xabarlari real vaqtda shu yerda."}</div>
          <div className="font-mono text-[12px] text-violet mt-0.5">● {t("Sinov: ikkinchi oynada foydalanuvchi chatini oching — xabarlar oynalar orasida jonli o'tadi") || "Sinov: ikkinchi oynada chat oching — xabarlar jonli o'tadi"}</div>
        </div>
        <div className="flex gap-2">
          <span className="card-soft px-3 py-1.5 text-center"><span className="block font-display font-extrabold text-lg text-coral">{openCount}</span><span className="font-mono text-[12px] text-ink-soft">{t("ochiq") || "ochiq"}</span></span>
          <span className="card-soft px-3 py-1.5 text-center"><span className="block font-display font-extrabold text-lg text-pine">{resolvedCount}</span><span className="font-mono text-[12px] text-ink-soft">{t("yopilgan") || "yopilgan"}</span></span>
        </div>
      </div>

      {/* filter */}
      <div className="flex gap-2 flex-wrap">
        {(["ALL", "OPEN", "RESOLVED"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full border-[1.5px] font-mono text-[12px] font-bold btn-press transition-all ${filter === f ? "bg-violet text-cream border-violet" : "bg-paper text-ink-soft border-line hover:border-ink"}`}>
            {f === "ALL" ? (t("Hammasi") || "Hammasi") : f === "OPEN" ? (t("Ochiq") || "Ochiq") : (t("Yopilgan") || "Yopilgan")}
          </button>
        ))}
      </div>

      {chats.length === 0 && (
        <Empty title={t("Hozircha suhbatlar yo'q") || "Hozircha suhbatlar yo'q"} body={t("Foydalanuvchilar support chat'da yozishi bilan bu yerda paydo bo'ladi.") || "Foydalanuvchilar yozishi bilan paydo bo'ladi."} />
      )}

      {chats.length > 0 && (
        <div className="grid lg:grid-cols-[0.9fr_1.4fr] gap-5 items-start">
          {/* chat list */}
          <div className="space-y-2.5">
            {filtered.map(c => {
              const last = c.messages[c.messages.length - 1];
              const active = sel?.id === c.id;
              return (
                <button key={c.id} onClick={() => setSelId(c.id)}
                  className={`w-full text-left card-soft p-4 btn-press transition-all hover:border-ink ${active ? "border-violet shadow-[3px_3px_0_0_rgba(124,58,237,0.3)]" : ""}`}>
                  <div className="flex items-center gap-3">
                    <Avatar name={c.userName} color="#7C3AED" size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[13px] truncate">{c.userName}</span>
                        <Pill tone={c.status === "OPEN" ? "coral" : "pine"}>{c.status === "OPEN" ? (t("OCHIQ") || "OCHIQ") : (t("YOPILGAN") || "YOPILGAN")}</Pill>
                      </div>
                      <div className="font-mono text-[12px] text-ink-soft truncate">{c.userRole} · {c.userEmail}</div>
                      {last && (
                        <div className="text-[12px] text-ink-soft truncate mt-0.5">
                          <span className={`font-bold ${last.from === "user" ? "text-coral" : "text-violet"}`}>
                            {last.from === "user" ? "Foydalanuvchi: " : "Siz: "}
                          </span>
                          {last.text}
                        </div>
                      )}
                      <div className="font-mono text-[12px] text-ink-soft/70 mt-0.5">
                        {c.messages.length} xabar · {fmtAgo(c.lastAt)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
            {filtered.length === 0 && <div className="card-soft p-5 text-center text-[12.5px] text-ink-soft">{t("Bu filtrda suhbat yo'q") || "Bu filtrda suhbat yo'q"}</div>}
          </div>

          {/* detail */}
          {sel ? (
            <div className="card-soft overflow-hidden">
              <div className="bg-doc text-docink px-4 py-3.5 flex items-center gap-3 doc-stripes">
                <Avatar name={sel.userName} color="#7C3AED" size={36} />
                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-[14px] truncate">{sel.userName}</div>
                  <div className="font-mono text-[12px] text-docink/70 truncate">{sel.userRole} · {sel.userEmail}</div>
                </div>
                {sel.status === "OPEN" && (
                  <Btn variant="outline" small className="!text-docink !border-docline hover:!bg-docink/10" onClick={resolve}>{t("Yopish") || "Yopish"}</Btn>
                )}
              </div>

              <div ref={msgBoxRef} className="p-4 space-y-2.5 bg-cream max-h-[380px] overflow-y-auto">
                {sel.messages.map((m, i) => (
                  <div key={i} className={`flex ${m.from === "user" ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[85%] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${m.from === "user"
                      ? "bg-paper border border-line rounded-xl rounded-bl-sm"
                      : "bg-violet text-cream rounded-xl rounded-br-sm"}`}>
                      {m.from === "agent" && m.agentName && <span className="block font-mono text-[12px] font-bold opacity-80 mb-0.5">{m.agentName}</span>}
                      {m.text}
                      <span className={`block text-right font-mono text-[12px] mt-1 ${m.from === "user" ? "text-ink-soft" : "text-cream/60"}`}>{m.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-line bg-paper">
                <div className="flex gap-2">
                  <input
                    className="field"
                    placeholder={t("Javob yozing...") || "Javob yozing..."}
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendReply()}
                    aria-label={t("Javob yozing...") || "Javob yozing..."}
                  />
                  <button onClick={sendReply} aria-label={t("Yuborish") || "Yuborish"}
                    className="w-11 h-11 shrink-0 rounded-lg border-[1.5px] border-ink bg-violet text-cream flex items-center justify-center btn-press hover:-translate-y-0.5 transition-all">
                    <Icon d={I.arrow} size={16} />
                  </button>
                </div>
                <div className="font-mono text-[12px] text-ink-soft mt-2">{t("Javobingiz foydalanuvchi chatida darhol ko'rinadi") || "Javobingiz darhol ko'rinadi"}</div>
              </div>
            </div>
          ) : (
            <div className="card-soft p-8 flex items-center justify-center text-ink-soft text-[13px]">{t("Suhbatni tanlang") || "Suhbatni tanlang"}</div>
          )}
        </div>
      )}
    </div>
  );
}
