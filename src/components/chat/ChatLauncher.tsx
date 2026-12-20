import { Suspense, lazy, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Elephant } from "../ui";
import { track } from "../../lib/analytics";

const ChatPanel = lazy(() => import("./ChatPanel"));

// Op de pagina's met de aanmeldformulieren zelf tonen we de knop niet.
const HIDE_ON = ["/aanmeldformulier/", "/aanmelden-vooroverleg/"];

export function ChatLauncher() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hidden = HIDE_ON.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const h = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener("kena:open-chat", h);
    return () => window.removeEventListener("kena:open-chat", h);
  }, []);

  const toggle = () => {
    if (!open) track("chat_open");
    setLoaded(true);
    setOpen((o) => !o);
  };

  return (
    <>
      {!hidden && !open && (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Chat met Kena, de digitale assistent"
          className="group fixed bottom-[92px] right-4 z-30 flex items-center gap-2 rounded-full bg-espresso py-2 pl-2 pr-2 text-cream shadow-soft transition-transform hover:-translate-y-0.5 sm:pr-5 lg:bottom-6 lg:right-6"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-sand">
            <Elephant color="#382C22" className="w-7" />
          </span>
          <span className="hidden text-[15px] font-semibold sm:inline">
            Chat met Kena
          </span>
          <MessageCircle
            size={18}
            className="hidden text-sand sm:block"
            aria-hidden="true"
          />
        </button>
      )}
      {loaded && (
        <Suspense fallback={null}>
          <ChatPanel open={open} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
