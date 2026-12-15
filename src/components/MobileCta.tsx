import { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { track } from "../analytics";
import { useSite } from "../i18n";
import { contactDetails } from "../i18n/shared";
import type { Topic } from "../services/inquiries";

// Phones and tablets: the request button stays next to the sections button,
// so the form is one tap away from anywhere. It hides at the top of the
// page (the hero has its own buttons) and while the form is on screen.
export default function MobileCta({ onPick }: { onPick: (topic: Topic) => void }) {
  const site = useSite();
  const [heroVisible, setHeroVisible] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const watch = (selector: string, set: (value: boolean) => void, margin: string) => {
      const element = document.querySelector(selector);
      if (!element) return () => {};
      const observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting), { rootMargin: margin });
      observer.observe(element);
      return () => observer.disconnect();
    };
    const a = watch(".hero-actions", setHeroVisible, "0px");
    const b = watch(".inquiry-form", setFormVisible, "0px 0px -30% 0px");
    return () => {
      a();
      b();
    };
  }, []);
  const hidden = heroVisible || formVisible;
  const whatsapp = contactDetails.whatsapp?.replace(/\D/g, "");
  return (
    <div className={`mobile-cta${hidden ? " is-hidden" : ""}`} inert={hidden}>
      <a className="mobile-cta-main" href="#contacts" onClick={() => onPick("consultation")}>
        {site.ui.getConsultation}
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
      {whatsapp && (
        <a
          className="mobile-cta-wa"
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          onClick={() => track("contact_click", { method: "whatsapp", location: "mobile_bar" })}
        >
          <MessageCircle size={22} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
