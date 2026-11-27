"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, Sparkles } from "lucide-react";

export function PageChrome() {
  const [scroll, setScroll] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [showCue, setShowCue] = useState(false);

  useEffect(() => {
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const active = document.activeElement;
      const editing = active instanceof HTMLInputElement ||
        active instanceof HTMLTextAreaElement ||
        active instanceof HTMLSelectElement ||
        (active instanceof HTMLElement && active.isContentEditable);
      setScroll(maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0);
      setShowTop(!editing && window.scrollY > 420);
      setShowCue(!editing && window.scrollY < 80 && maxScroll > 120);
    };
    const handleFocusOut = () => window.requestAnimationFrame(update);
    const visualViewport = window.visualViewport;
    const observer = new ResizeObserver(update);
    observer.observe(document.documentElement);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", handleFocusOut);
    visualViewport?.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", handleFocusOut);
      visualViewport?.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-40 h-[2px] bg-white/[.04]">
        <motion.div className="h-full origin-left bg-gradient-to-r from-gold/70 via-[#fff0bd] to-gold" style={{ scaleX: scroll / 100 }} />
      </div>
      {showCue && (
        <motion.button
          type="button"
          aria-label="Доош гүйлгэх"
          title="Доош гүйлгэх"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          whileHover={{ y: 3, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" })}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-40 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-gold/40 bg-[#111c31]/90 text-gold shadow-[0_8px_30px_rgba(0,0,0,.4)] backdrop-blur-xl transition-colors hover:bg-gold hover:text-navy sm:bottom-[calc(env(safe-area-inset-bottom)+1.75rem)]"
        >
          <motion.span animate={{ y: [0, 3, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
            <ArrowDown className="h-5 w-5" />
          </motion.span>
        </motion.button>
      )}
      {showTop && (
        <motion.button
          type="button"
          aria-label="Хуудасны эхлэл рүү буцах"
          title="Дээш буцах"
          initial={{ opacity: 0, scale: 0.75, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75 }}
          whileHover={{ y: -3, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] left-1/2 z-40 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full border border-gold/40 bg-[#111c31]/90 text-gold shadow-[0_8px_30px_rgba(0,0,0,.4)] backdrop-blur-xl transition-colors hover:bg-gold hover:text-navy sm:bottom-[calc(env(safe-area-inset-bottom)+1.75rem)]"
        >
          <ArrowUp className="h-5 w-5" />
        </motion.button>
      )}
      <footer className="relative z-10 mx-auto max-w-6xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8">
        <div className="rounded-3xl border border-white/[.08] bg-gradient-to-r from-white/[.025] via-gold/[.045] to-white/[.025] px-5 py-6 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gold">
            <Sparkles className="h-4 w-4" />
            <span>Шинэ жилийн үдэш дээр уулзацгаая</span>
            <Sparkles className="h-4 w-4" />
          </div>
          <p className="mt-2 text-xs text-ivory/45">Инээд хөөр, нандин дурсамжаар дүүрэн үдэш.</p>
        </div>
      </footer>
    </>
  );
}
