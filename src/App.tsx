import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Star,
  Plus,
  Phone,
  MessageCircle,
  Mail,
  Info,
  Send,
} from "lucide-react";
import { useLocale, useSite } from "./i18n";
import LanguageSwitcher from "./components/LanguageSwitcher";
import Hero from "./components/Hero";
import Logo from "./components/Logo";
import MobileCta from "./components/MobileCta";
import {
  Expertise,
  Funding,
  Leads,
  Projects,
  Trust,
} from "./components/BusinessSections";
import RubberDock from "./components/RubberDock";
import WeightWave from "./components/WeightWave";
import ReviewDialog from "./components/ReviewDialog";
import { getReviews } from "./services/reviews";
import type { Review } from "./services/reviews";
import { track } from "./analytics";
import { inquiriesLive, submitInquiry } from "./services/inquiries";
import type { Topic } from "./services/inquiries";
import ThemeToggle from "./components/ThemeToggle";
import SpringyInput from "./components/SpringyInput";
import EquipmentShowcase from "./components/EquipmentShowcase";
import LoadingSuccessButton from "./components/LoadingSuccessButton";
import FaqCarousel from "./components/FaqCarousel";
import ProcessTabs from "./components/ProcessTabs";
import { useSubmissionFeedback } from "./hooks/useSubmissionFeedback";
import { useTheme } from "./hooks/useTheme";
import { startScrollMotion } from "./motion/scrollMotion";

const Arrow = () => (
  <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
);
const Lines = ({ text }: { text: string }) => (
  <>
    {text.split("\n").map((line, i) => (
      <span className="heading-line" key={i}>
        {line}
      </span>
    ))}
  </>
);
function Brand() {
  const site = useSite();
  return (
    <a className="brand" href="#top" aria-label={site.ui.homeAria(site.name)}>
      <Logo className="brand-logo" title={site.name} />
    </a>
  );
}

type InquiryErrors = {
  name?: "nameError";
  contact?: "contactError";
  task?: "taskError";
};

// Одно событие form_start за загрузку страницы.
let formStarted = false;

function InquiryForm({
  topic,
  onTopic,
}: {
  topic: Topic;
  onTopic: (topic: Topic) => void;
}) {
  const site = useSite();
  const { locale } = useLocale();
  const [startedAt] = useState(() => Date.now());
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<"prepared" | "failed" | null>(null);
  const failed = status === "failed";
  const feedback = useSubmissionFeedback();
  // Первый фокус на поле формы за загрузку страницы (ловушка для ботов не в счёт).
  function onFormFocus(e: React.FocusEvent<HTMLFormElement>) {
    if (formStarted || (e.target as HTMLElement).getAttribute("name") === "website") return;
    formStarted = true;
    track("form_start");
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (feedback.busy.current) return;
    const form = e.currentTarget,
      data = new FormData(form);
    const name = String(data.get("name") || "").trim(),
      contact = String(data.get("contact") || "").trim(),
      task = String(data.get("task") || "").trim(),
      website = String(data.get("website") || "");
    const next: InquiryErrors = {};
    if (!name) next.name = "nameError";
    if (!(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ||
      (/^[+\d\s()\-]+$/.test(contact) &&
        contact.replace(/\D/g, "").length >= 10 &&
        contact.replace(/\D/g, "").length <= 15)
    ))
      next.contact = "contactError";
    if (task.length < 10) next.task = "taskError";
    setErrors(next);
    setStatus(null);
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    await feedback.run(
      () => submitInquiry({ topic, name, contact, task, locale, website, startedAt }),
      () => {
        setStatus("prepared");
        if (inquiriesLive) form.reset();
      },
      () => setStatus("failed"),
    );
  }
  return (
    <form className="inquiry-form" noValidate onSubmit={submit} onFocus={onFormFocus}>
      <div className="form-intro">
        <h3>{site.ui.inquiryTitle}</h3>
        <span>{site.ui.inquirySubtitle}</span>
      </div>
      <fieldset className="topic-picker">
        <legend>{site.ui.topicLabel}</legend>
        {site.leads.items.map((item) => (
          <label key={item.topic}>
            <input
              type="radio"
              name="topic"
              value={item.topic}
              checked={topic === item.topic}
              onChange={() => {
                onTopic(item.topic);
                setStatus(null);
              }}
            />
            <span>{item.title}</span>
          </label>
        ))}
      </fieldset>
      <div className="form-row">
        <div>
          <SpringyInput
            label={site.ui.nameLabel}
            id="inquiry-name"
            name="name"
            placeholder={site.ui.namePlaceholder}
            autoComplete="name"
            maxLength={80}
            required
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <span id="name-error" className="error">
              {site.ui[errors.name]}
            </span>
          )}
        </div>
        <div>
          <SpringyInput
            label={site.ui.contactLabel}
            id="inquiry-contact"
            name="contact"
            placeholder={site.ui.contactPlaceholder}
            autoComplete="email"
            maxLength={150}
            required
            aria-invalid={!!errors.contact}
            aria-describedby={errors.contact ? "contact-error" : undefined}
          />
          {errors.contact && (
            <span id="contact-error" className="error">
              {site.ui[errors.contact]}
            </span>
          )}
        </div>
      </div>
      <SpringyInput
        multiline
        label={site.ui.taskLabel}
        id="inquiry-task"
        name="task"
        rows={4}
        placeholder={site.ui.taskPlaceholder}
        maxLength={3000}
        required
        aria-invalid={!!errors.task}
        aria-describedby={errors.task ? "task-error" : undefined}
      />
      {errors.task && (
        <span id="task-error" className="error">
          {site.ui[errors.task]}
        </span>
      )}
      {/* Hidden from people; bots that fill it are ignored by the server. */}
      <input
        className="form-trap"
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <LoadingSuccessButton
        phase={feedback.phase}
        label={inquiriesLive ? site.ui.sendInquiry : site.ui.prepareInquiry}
        loadingLabel={site.ui.pending}
        successLabel={inquiriesLive ? site.ui.inquirySent : site.ui.inquiryPrepared}
      />
      <p className="form-note">
        <Info size={15} />
        {inquiriesLive ? site.ui.consentNote : site.contacts.demoNote}
      </p>
      {status && (
        <p className="form-result" role={failed ? "alert" : "status"}>
          {failed ? <Info size={20} /> : <Check size={20} />}
          {failed
            ? inquiriesLive
              ? site.ui.inquirySendError
              : site.ui.inquiryError
            : inquiriesLive
              ? site.ui.inquirySuccess
              : site.contacts.success}
        </p>
      )}
    </form>
  );
}

export default function App() {
  const site = useSite();
  const { locale } = useLocale();
  const { theme, changeTheme } = useTheme();
  const [topic, setTopic] = useState<Topic>("consultation");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[]>(getReviews);
  const [reviewNotice, setReviewNotice] = useState(false);
  useEffect(() => startScrollMotion(), []);
  useEffect(() => {
    function storage(e: StorageEvent) {
      if (e.key === "equipment-reviews-v1") setReviews(getReviews());
    }
    window.addEventListener("storage", storage);
    return () => window.removeEventListener("storage", storage);
  }, []);
  const navigation = site.navigation.filter(
    (n) => n.id === "top" || site.sections[n.id as keyof typeof site.sections],
  );
  const contactLink = site.sections.contacts ? "#contacts" : "#top";
  return (
    <>
      <a className="skip-link" href="#main">
        {site.ui.skipToContent}
      </a>
      <header className="header">
        <div className="header-inner">
          <Brand />
          <div className="header-actions">
            <LanguageSwitcher />
            <ThemeToggle theme={theme} onChange={changeTheme} />
          </div>
        </div>
      </header>
      <RubberDock items={navigation} blocked={dialogOpen} />
      <MobileCta onPick={setTopic} />
      <main id="main">
        <Hero contactHref={contactLink} onPick={setTopic} />

        {site.sections.process && <ProcessTabs />}

        {site.sections.expertise && <Expertise />}

        {site.sections.equipment && (
          <EquipmentShowcase contactHref={contactLink} />
        )}

        {site.sections.grants && (
          <Funding contactHref={contactLink} onPick={setTopic} />
        )}

        {site.sections.projects && (
          <Projects contactHref={contactLink} onPick={setTopic} />
        )}

        {site.sections.leads && (
          <Leads contactHref={contactLink} onPick={setTopic} />
        )}

        {site.sections.trust && <Trust />}

        {site.sections.about && (
          <section id="about" className="section container about-section">
            <div className="about-photo">
              <img
                src={site.about.image}
                alt={site.about.imageAlt}
                loading="lazy"
              />
              <span>{site.ui.aboutCaption}</span>
            </div>
            <div className="about-copy">
              <p className="eyebrow">{site.about.eyebrow}</p>
              <h2>
                <Lines text={site.about.title} />
              </h2>
              <p>{site.about.text}</p>
              <p>{site.about.second}</p>
              <a className="text-link" href={contactLink}>
                {site.ui.meet}
                <Arrow />
              </a>
            </div>
          </section>
        )}

        {site.sections.reviews && (
          <section id="reviews" className="section reviews-section">
            <div className="container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{site.reviews.eyebrow}</p>
                  <h2>{site.reviews.title}</h2>
                </div>
                <button
                  className="button secondary"
                  onClick={() => setDialogOpen(true)}
                >
                  {site.ui.leaveReview}
                  <Plus size={18} />
                </button>
              </div>
              <p className="reviews-intro">{site.reviews.text}</p>
              {reviewNotice && (
                <p className="review-notice" role="status">
                  <Check size={17} />
                  {site.ui.reviewSaved}
                </p>
              )}
              <div className="reviews-grid">
                {[...reviews, ...site.reviews.seeds].map((review) => (
                  <article className="review-card" key={review.id}>
                    <div className="review-card-top">
                      <span
                        className="stars"
                        aria-label={site.ui.reviewRatingAria(review.rating)}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={15}
                            fill={n <= review.rating ? "currentColor" : "none"}
                          />
                        ))}
                      </span>
                      <span className="example-tag">
                        {review.example
                          ? site.ui.exampleReview
                          : site.ui.browserReview}
                      </span>
                    </div>
                    <blockquote>{review.text}</blockquote>
                    <div className="review-author">
                      <span className="avatar">
                        {review.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <strong>{review.name}</strong>
                        {review.company && <span>{review.company}</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <p className="reviews-note">
                <Info size={15} />
                {site.reviews.demoNote}
              </p>
            </div>
          </section>
        )}

        {site.sections.faq && (
          <section id="faq" className="section container faq-carousel-section">
            <FaqCarousel />
          </section>
        )}

        {site.sections.contacts && (
          <section id="contacts" className="section contacts-section">
            <div className="container contacts-grid">
              <div className="contacts-copy">
                <p className="eyebrow">{site.contacts.eyebrow}</p>
                <WeightWave key={locale} text={site.contacts.waveTitle} />
                <p>{site.contacts.text}</p>
                <div className="contact-list">
                  {[
                    {
                      method: "phone",
                      icon: Phone,
                      label: site.ui.phoneLabel,
                      value: site.contacts.phone,
                      href: site.contacts.phone
                        ? `tel:${site.contacts.phone.replace(/\s/g, "")}`
                        : undefined,
                    },
                    {
                      method: "whatsapp",
                      icon: MessageCircle,
                      label: "WhatsApp",
                      value: site.contacts.whatsapp,
                      href: site.contacts.whatsapp
                        ? `https://wa.me/${site.contacts.whatsapp.replace(/\D/g, "")}`
                        : undefined,
                    },
                    {
                      method: "telegram",
                      icon: Send,
                      label: "Telegram",
                      value: site.contacts.telegram,
                      href: site.contacts.telegram
                        ? `https://t.me/+${site.contacts.telegram.replace(/\D/g, "")}`
                        : undefined,
                    },
                    {
                      method: "email",
                      icon: Mail,
                      label: "Email",
                      value: site.contacts.email,
                      href: site.contacts.email
                        ? `mailto:${site.contacts.email}`
                        : undefined,
                    },
                  ]
                    .filter((c) => c.value)
                    .map((c) => (
                    <div className="contact-item" key={c.label}>
                      <c.icon size={20} strokeWidth={1.5} />
                      <div>
                        <span>{c.label}</span>
                        {c.value ? (
                          <a
                            href={c.href}
                            onClick={() => track("contact_click", c.method)}
                            {...(c.href?.startsWith("http")
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                          >
                            {c.value}
                          </a>
                        ) : (
                          <span className="contact-placeholder">
                            {site.contacts.placeholder}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <InquiryForm topic={topic} onTopic={setTopic} />
            </div>
          </section>
        )}
      </main>
      <footer className="footer container">
        <div className="footer-top">
          <div>
            <Brand />
            <p>{site.footer.description}</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span>{site.footer.legal}</span>
          <span>{site.footer.copyright}</span>
        </div>
      </footer>
      {dialogOpen && (
        <ReviewDialog
          onClose={() => setDialogOpen(false)}
          onAdd={(review) => {
            setReviews((prev) => [review, ...prev]);
            setReviewNotice(true);
          }}
        />
      )}
    </>
  );
}
