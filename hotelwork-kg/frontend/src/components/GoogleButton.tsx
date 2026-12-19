import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (o: unknown) => void; renderButton: (el: HTMLElement, o: unknown) => void } } };
  }
}

/** "Sign in with Google" button (Google Identity Services). Rendered only when GOOGLE_CLIENT_ID is configured. */
export function GoogleButton({ clientId, onCredential }: { clientId: string; onCredential: (credential: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { locale } = useI18n();
  useEffect(() => {
    if (!clientId) return;
    const init = () => {
      if (!window.google || !ref.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: (r: { credential: string }) => onCredential(r.credential) });
      ref.current.innerHTML = "";
      window.google.accounts.id.renderButton(ref.current, { theme: "outline", size: "large", width: 320, text: "continue_with", locale });
    };
    if (window.google) { init(); return; }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = init;
    document.head.appendChild(s);
  }, [clientId, locale, onCredential]);
  return <div ref={ref} className="flex min-h-10 justify-center" />;
}
