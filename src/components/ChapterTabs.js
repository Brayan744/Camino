"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, MessageCircle } from "lucide-react";
import Chat from "./Chat";
import { useBackClose } from "@/lib/useBackClose";

export default function ChapterTabs({ book, chapter, backHref, backLabel, eyebrow, title, initial = "read", children }) {
  const router = useRouter();
  const [tab, setTab] = useState(initial);
  const [vv, setVv] = useState(null);

  // Al salir del chat: si con esto terminaste el libro, ve directo a la celebración y la calificación.
  function leaveChat() {
    setTab("read");
    fetch(`/api/book-finish?book=${encodeURIComponent(book)}&chapter=${chapter}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => d.go && router.push(d.href))
      .catch(() => {});
  }
  useBackClose(tab === "chat", leaveChat);

  useEffect(() => {
    const open = () => setTab("chat");
    window.addEventListener("open-chat", open);
    return () => window.removeEventListener("open-chat", open);
  }, []);

  useEffect(() => {
    if (tab !== "chat") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Con el teclado abierto, el chat se ajusta al área visible.
    const v = window.visualViewport;
    const sync = () => v && setVv({ h: v.height, top: v.offsetTop });
    sync();
    v?.addEventListener("resize", sync);
    v?.addEventListener("scroll", sync);
    return () => {
      document.body.style.overflow = prev;
      v?.removeEventListener("resize", sync);
      v?.removeEventListener("scroll", sync);
    };
  }, [tab]);

  useEffect(() => {
    if (tab === "read") window.scrollTo(0, 0);
  }, [tab]);

  // El chat ocupa toda la pantalla, sin caja.
  if (tab === "chat") {
    return (
      <div
        className="fixed inset-x-0 z-40 bg-bg"
        style={{ top: vv ? vv.top : 0, height: vv ? vv.h : "100dvh" }}
      >
        <Chat book={book} chapter={chapter} heading={backLabel} title={title} onBack={leaveChat} />
      </div>
    );
  }

  const tabs = (
    <div className="flex gap-1 rounded-full border border-line bg-surface p-1 text-sm">
      {[
        ["read", "Lectura", BookOpen],
        ["chat", "Chat", MessageCircle],
      ].map(([k, label, Icon]) => (
        <button
          key={k}
          onClick={() => setTab(k)}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 font-medium transition ${
            tab === k ? "bg-brand text-bg" : "text-muted"
          }`}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="stagger space-y-5">
      <div>
        <Link href={backHref} className="text-sm text-muted">← {backLabel}</Link>
        <div className="mt-3 flex items-center gap-4">
          <div
            className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-bg shadow-soft"
            style={{ background: "linear-gradient(135deg, var(--brand), var(--accent))" }}
          >
            <span className="text-[9px] font-medium uppercase tracking-widest opacity-80">Cap.</span>
            <span className="heading text-2xl font-semibold leading-none text-bg">{chapter}</span>
          </div>
          <div className="min-w-0">
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="heading text-3xl font-semibold leading-tight">{title}</h1>
          </div>
        </div>
      </div>
      {tabs}
      {children}
      <button
        onClick={() => setTab("chat")}
        className="btn-primary fixed right-4 z-20 shadow-soft"
        style={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }}
      >
        <MessageCircle size={18} /> Chat
      </button>
    </div>
  );
}
