import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Package,
  Wheat,
  Blocks,
  FlaskConical,
  Settings2,
  Check,
  Star,
  Plus,
  Minus,
  Phone,
  MessageCircle,
  Mail,
  Globe2,
  FileCheck2,
  Info,
} from "lucide-react";
import { site } from "./data/site";
import Lamp from "./components/Lamp";
import DynamicMenu from "./components/DynamicMenu";
import WordRoll from "./components/WordRoll";
import WeightWave from "./components/WeightWave";
import ReviewDialog from "./components/ReviewDialog";
import { getReviews } from "./services/reviews";
import type { Review } from "./services/reviews";
import { submitInquiry } from "./services/inquiries";
import ThemeToggle from "./components/ThemeToggle";
import SpringyInput from "./components/SpringyInput";
import { useTheme } from "./hooks/useTheme";
import { MOBILE_QUERY, useMediaQuery } from "./hooks/useMediaQuery";

const icons = {
  package: Package,
  wheat: Wheat,
  blocks: Blocks,
  flask: FlaskConical,
  settings: Settings2,
};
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
  return (
    <a className="brand" href="#top" aria-label={`${site.name} — на главную`}>
      <span className="brand-symbol" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>{site.name}</span>
    </a>
  );
}

function InquiryForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    const name = String(data.get("name") || "").trim(),
      contact = String(data.get("contact") || "").trim(),
      task = String(data.get("task") || "").trim();
    const next: Record<string, string> = {};
    if (!name) next.name = site.ui.nameError;
    if (!(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ||
      (/^[+\d\s()\-]+$/.test(contact) &&
        contact.replace(/\D/g, "").length >= 10 &&
        contact.replace(/\D/g, "").length <= 15)
    ))
      next.contact = site.ui.contactError;
    if (task.length < 10) next.task = site.ui.taskError;
    setErrors(next);
    setStatus("");
    if (Object.keys(next).length) {
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setPending(true);
    try {
      setStatus((await submitInquiry({ name, contact, task })).message);
    } catch {
      setStatus(site.ui.inquiryError);
    } finally {
      setPending(false);
    }
  }
  return (
    <form className="inquiry-form" noValidate onSubmit={submit}>
      <div className="form-intro">
        <h3>{site.ui.inquiryTitle}</h3>
        <span>{site.ui.inquirySubtitle}</span>
      </div>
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
              {errors.name}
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
              {errors.contact}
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
          {errors.task}
        </span>
      )}
      <button className="button primary" type="submit" disabled={pending}>
        {pending ? site.ui.pending : site.ui.prepareInquiry}
        <Arrow />
      </button>
      <p className="form-note">
        <Info size={15} />
        {site.contacts.demoNote}
      </p>
      {status && (
        <p className="form-result" role="status">
          <Check size={20} />
          {status}
        </p>
      )}
    </form>
  );
}

export default function App() {
  const { theme, changeTheme } = useTheme();
  const mobile = useMediaQuery(MOBILE_QUERY);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [reviews, setReviews] = useState<Review[]>(getReviews);
  const [reviewNotice, setReviewNotice] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  useEffect(() => {
    function storage(e: StorageEvent) {
      if (e.key === "equipment-reviews-v1") setReviews(getReviews());
    }
    window.addEventListener("storage", storage);
    return () => window.removeEventListener("storage", storage);
  }, []);
  const navigation = site.navigation.filter(
    (n) => site.sections[n.id as keyof typeof site.sections],
  );
  const contactLink = site.sections.contacts ? "#contacts" : "#top";
  return (
    <>
      <a className="skip-link" href="#main">
        Перейти к содержимому
      </a>
      <header className="header">
        <div className="header-inner">
          <Brand />
          <div className="header-actions">
            {mobile && <ThemeToggle theme={theme} onChange={changeTheme} />}
            <DynamicMenu items={navigation} />
          </div>
        </div>
      </header>
      <main id="main">
        <section id="top" className="hero container">
          {!mobile && <Lamp onChange={changeTheme} />}
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="blue-dot" />
              {site.hero.eyebrow}
            </p>
            <h1 aria-label={site.hero.title.replaceAll("\n", " ")}>
              {site.hero.title.split("\n").map((line, i, lines) => (
                <span
                  className={
                    i < lines.length - 1 ? "hero-title-word" : undefined
                  }
                  key={i}
                >
                  {line}
                  {i < lines.length - 1 && (
                    <>
                      {" "}
                      <br />
                    </>
                  )}
                </span>
              ))}
            </h1>
            <p className="hero-subtitle">{site.hero.subtitle}</p>
            <WordRoll />
            <div className="hero-actions">
              <a className="button primary" href={contactLink}>
                {site.ui.discussSelection}
                <Arrow />
              </a>
              {site.sections.equipment && (
                <a className="text-link" href="#equipment">
                  {site.ui.directions}
                  <ArrowDown size={17} />
                </a>
              )}
            </div>
          </div>
          <figure className="hero-visual">
            <img
              src={site.hero.image}
              alt={site.hero.imageAlt}
              fetchPriority="high"
            />
            <div className="image-scrim" />
            <figcaption>
              <div>
                <span className="image-eyebrow">{site.ui.imageEyebrow}</span>
                <p>{site.hero.caption}</p>
              </div>
              <span className="image-label">
                <span />
                {site.hero.note}
              </span>
            </figcaption>
            <span className="image-corner">
              <ArrowUpRight size={22} />
            </span>
          </figure>
          <div className="hero-footnote">
            <span>{site.ui.heroFootnote}</span>
            <span>
              <Globe2 size={16} />
              {site.ui.origin} <ArrowRight size={14} /> {site.ui.destination}
            </span>
          </div>
        </section>

        {site.sections.equipment && (
          <section id="equipment" className="section equipment-section">
            <div className="container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{site.equipment.eyebrow}</p>
                  <h2>
                    <Lines text={site.equipment.title} />
                  </h2>
                </div>
                <p>{site.equipment.description}</p>
              </div>
              <div className="equipment-grid">
                {site.equipment.items.map((item, i) => {
                  const Icon = icons[item.icon as keyof typeof icons];
                  return (
                    <a
                      key={item.title}
                      className={`equipment-card equipment-card-${i}`}
                      href={contactLink}
                    >
                      <div className="equipment-card-top">
                        <Icon size={30} strokeWidth={1.3} />
                        <span className="card-arrow">
                          <Arrow />
                        </span>
                      </div>
                      <div>
                        <span className="card-tag">{item.tag}</span>
                        <h3>{item.title}</h3>
                        <p>{item.text}</p>
                      </div>
                    </a>
                  );
                })}
                <div className="equipment-help">
                  <span className="small-cross">+</span>
                  <h3>
                    <Lines text={site.ui.equipmentHelpTitle} />
                  </h3>
                  <p>{site.ui.equipmentHelpText}</p>
                  <a className="text-link" href={contactLink}>
                    {site.ui.discussTask}
                    <Arrow />
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {site.sections.process && (
          <section id="process" className="section container process-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">{site.process.eyebrow}</p>
                <h2>
                  <Lines text={site.process.title} />
                </h2>
              </div>
              <span className="section-side-note">
                <Lines text={site.ui.processNote} />
              </span>
            </div>
            <div className="process-grid">
              {site.process.items.map((item, i) => (
                <article className="process-step" key={item.title}>
                  <div className="step-line">
                    <span>0{i + 1}</span>
                    {i < 3 && <ArrowRight size={19} />}
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {site.sections.grants && (
          <section id="grants" className="container grants-wrap">
            <div className="grants-panel">
              <div className="grants-copy">
                <p className="eyebrow">{site.grants.eyebrow}</p>
                <h2>
                  <Lines text={site.grants.title} />
                </h2>
                <p className="grants-description">{site.grants.text}</p>
                <a className="button primary" href={contactLink}>
                  {site.grants.button}
                  <Arrow />
                </a>
                <p className="fine-print">{site.grants.note}</p>
              </div>
              <div className="grant-art" aria-hidden="true">
                <div className="grant-orbit orbit-one" />
                <div className="grant-orbit orbit-two" />
                <div className="paper paper-back" />
                <div className="paper paper-front">
                  <div className="paper-icon">
                    <FileCheck2 size={35} strokeWidth={1.35} />
                  </div>
                  <div className="paper-line long" />
                  <div className="paper-line" />
                  <div className="paper-rule" />
                  <div className="paper-item">
                    <Check size={15} />
                    <i />
                  </div>
                  <div className="paper-item">
                    <Check size={15} />
                    <i />
                  </div>
                  <div className="paper-item">
                    <Check size={15} />
                    <i />
                  </div>
                  <div className="paper-stamp">
                    <ArrowUpRight size={30} />
                  </div>
                </div>
                <span className="art-caption">{site.ui.artCaption}</span>
              </div>
            </div>
          </section>
        )}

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
                  {reviewNotice}
                </p>
              )}
              <div className="reviews-grid">
                {[...reviews, ...site.reviews.seeds].map((review) => (
                  <article className="review-card" key={review.id}>
                    <div className="review-card-top">
                      <span
                        className="stars"
                        aria-label={`Оценка ${review.rating} из 5`}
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
          <section id="faq" className="section container faq-section">
            <div>
              <p className="eyebrow">{site.faq.eyebrow}</p>
              <h2>{site.faq.title}</h2>
              <p className="faq-caption">
                {site.ui.faqCaption}
                <br />
                <a className="text-link" href={contactLink}>
                  {site.ui.discussPersonally}
                  <Arrow />
                </a>
              </p>
            </div>
            <div className="faq-list">
              {site.faq.items.map((item, i) => (
                <article className="faq-item" key={i}>
                  <h3>
                    <button
                      id={`faq-button-${i}`}
                      aria-expanded={openFaq === i}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      {item.question}
                      {openFaq === i ? <Minus size={20} /> : <Plus size={20} />}
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-button-${i}`}
                    hidden={openFaq !== i}
                  >
                    <p>{item.answer}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {site.sections.contacts && (
          <section id="contacts" className="section contacts-section">
            <div className="container contacts-grid">
              <div className="contacts-copy">
                <p className="eyebrow">{site.contacts.eyebrow}</p>
                <WeightWave text={site.contacts.waveTitle} />
                <p>{site.contacts.text}</p>
                <div className="contact-list">
                  {[
                    {
                      icon: Phone,
                      label: "Телефон",
                      value: site.contacts.phone,
                      href: site.contacts.phone
                        ? `tel:${site.contacts.phone.replace(/\s/g, "")}`
                        : undefined,
                    },
                    {
                      icon: MessageCircle,
                      label: "WhatsApp",
                      value: site.contacts.whatsapp,
                      href: site.contacts.whatsapp
                        ? `https://wa.me/${site.contacts.whatsapp.replace(/\D/g, "")}`
                        : undefined,
                    },
                    {
                      icon: Mail,
                      label: "Email",
                      value: site.contacts.email,
                      href: site.contacts.email
                        ? `mailto:${site.contacts.email}`
                        : undefined,
                    },
                  ].map((c) => (
                    <div className="contact-item" key={c.label}>
                      <c.icon size={20} strokeWidth={1.5} />
                      <div>
                        <span>{c.label}</span>
                        {c.value ? (
                          <a href={c.href}>{c.value}</a>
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
              <InquiryForm />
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
          <nav aria-label="Навигация в подвале">
            {navigation.map((n) => (
              <a key={n.id} href={`#${n.id}`}>
                {n.label}
              </a>
            ))}
          </nav>
          <a className="back-top" href="#top" aria-label="Наверх">
            <ArrowUpRight size={20} />
          </a>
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
            setReviewNotice(site.ui.reviewSaved);
          }}
        />
      )}
    </>
  );
}
