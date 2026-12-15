import {
  ArrowUpRight, Bot, Briefcase, Calculator, Cog, Factory, FileText, Globe2,
  Handshake, HardHat, Info, Shovel, Landmark, MessageCircle, MessagesSquare,
  Percent, Search, Send, Users, Building2, Workflow,
} from "lucide-react";
import { track } from "../analytics";
import { useSite } from "../i18n";
import { contactDetails } from "../i18n/shared";
import type { Topic } from "../services/inquiries";

type CtaProps = { contactHref: string; onPick: (topic: Topic) => void };

const number = (index: number) => String(index + 1).padStart(2, "0");

function Heading({ eyebrow, title, text, id }: { eyebrow: string; title: string; text?: string; id: string }) {
  return (
    <header className="biz-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
      </div>
      {text && <p>{text}</p>}
    </header>
  );
}

const teamIcons = [Shovel, HardHat];
const expertiseIcons = [Bot, Workflow];

export function Expertise() {
  const site = useSite();
  const expertise = site.expertise;
  // In-house teams come first and carry a badge; the rest follow.
  const cards = [
    ...expertise.teamItems.map((item) => ({ ...item, team: true })),
    ...expertise.items.map((item) => ({ ...item, team: false })),
  ];
  return (
    <section id="expertise" className="section container" aria-labelledby="expertise-title">
      <Heading id="expertise-title" eyebrow={expertise.eyebrow} title={expertise.title} text={expertise.text} />
      <ul className="expertise-grid">
        {cards.map((item, index) => {
          const Icon = item.team ? teamIcons[index] ?? HardHat : expertiseIcons[index - expertise.teamItems.length] ?? Cog;
          return (
            <li key={item.title} className={item.team ? "is-team" : undefined}>
              <div className="biz-card-top">
                <span className="biz-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                {item.team ? (
                  <span className="team-badge">{expertise.teamBadge}</span>
                ) : (
                  <span className="biz-number" aria-hidden="true">{number(index)}</span>
                )}
              </div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const fundingIcons = [Search, Landmark, Percent, FileText, MessagesSquare, Send];

export function Funding({ contactHref, onPick }: CtaProps) {
  const site = useSite();
  const funding = site.funding;
  return (
    <section id="grants" className="section funding-section" aria-labelledby="funding-title">
      <div className="container">
        <Heading id="funding-title" eyebrow={funding.eyebrow} title={funding.title} text={funding.text} />
        <ul className="funding-grid">
          {funding.items.map((item, index) => {
            const Icon = fundingIcons[index] ?? Landmark;
            return (
              <li key={item.title}>
                <span className="biz-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="funding-footer">
          <a className="button primary" href={contactHref} onClick={() => onPick("funding")}>
            {funding.button}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <p><Info size={17} aria-hidden="true" />{funding.note}</p>
        </div>
      </div>
    </section>
  );
}

// Layout for real case studies. Nothing here is presented as a completed
// project: replace the placeholders only with facts confirmed by the company.
export function Projects({ contactHref, onPick }: CtaProps) {
  const site = useSite();
  const projects = site.projects;
  return (
    <section id="projects" className="section container" aria-labelledby="projects-title">
      <Heading id="projects-title" eyebrow={projects.eyebrow} title={projects.title} text={projects.text} />
      <div className="projects-grid">
        {projects.items.map((project) => (
          <article key={project.title} className="project-card">
            <div className="project-photo">
              <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" width={1080} height={806} />
            </div>
            <div className="project-body">
              <h3>{project.title}</h3>
              <dl>
                <div>
                  <dt>{projects.industryLabel}</dt>
                  <dd>{project.industry}</dd>
                </div>
                <div>
                  <dt>{projects.equipmentLabel}</dt>
                  <dd>{project.equipment}</dd>
                </div>
              </dl>
            </div>
          </article>
        ))}
      </div>
      <a className="button primary projects-cta" href={contactHref} onClick={() => onPick("investment")}>
        {projects.button}
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </section>
  );
}

const trustIcons = [Globe2, Handshake, Building2, Users];

export function Trust() {
  const site = useSite();
  const trust = site.trust;
  return (
    <section id="trust" className="section container" aria-labelledby="trust-title">
      <Heading id="trust-title" eyebrow={trust.eyebrow} title={trust.title} text={trust.text} />
      <ul className="trust-numbers">
        {trust.numbers.map((label) => (
          <li key={label}>
            <strong aria-hidden="true">—</strong>
            <span>{label}</span>
            <small>{trust.badge}</small>
          </li>
        ))}
      </ul>
      <ul className="trust-blocks">
        {trust.blocks.map((block, index) => {
          const Icon = trustIcons[index] ?? Users;
          return (
            <li key={block.title}>
              <span className="biz-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
              <h3>{block.title}</h3>
              <p>{block.text}</p>
              <div className="trust-slots" aria-hidden="true"><i /><i /><i /><i /></div>
              <small>{trust.badge}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const leadIcons = [MessagesSquare, Calculator, Cog, Landmark, Briefcase];

export function Leads({ contactHref, onPick }: CtaProps) {
  const site = useSite();
  const leads = site.leads;
  const whatsapp = contactDetails.whatsapp?.replace(/\D/g, "");
  return (
    <section className="section leads-section" aria-labelledby="leads-title">
      <div className="container">
        <Heading id="leads-title" eyebrow={leads.eyebrow} title={leads.title} />
        <ul className="leads-grid">
          {leads.items.map((item, index) => {
            const Icon = leadIcons[index] ?? Cog;
            return (
              <li key={item.topic}>
                <a
                  href={contactHref}
                  onClick={() => {
                    track("cta_click", { topic: item.topic });
                    onPick(item.topic);
                  }}
                >
                  <Icon size={26} strokeWidth={1.5} aria-hidden="true" />
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                  <em>{item.button}<ArrowUpRight size={16} aria-hidden="true" /></em>
                </a>
              </li>
            );
          })}
          <li className="leads-whatsapp">
            {whatsapp ? (
              <a
                href={`https://wa.me/${whatsapp}`}
                onClick={() => track("contact_click", { method: "whatsapp", location: "leads" })}
              >
                <MessageCircle size={26} strokeWidth={1.5} aria-hidden="true" />
                <strong>WhatsApp</strong>
                <em>{leads.whatsapp}<ArrowUpRight size={16} aria-hidden="true" /></em>
              </a>
            ) : (
              <div>
                <MessageCircle size={26} strokeWidth={1.5} aria-hidden="true" />
                <strong>{leads.whatsapp}</strong>
                <span>{leads.whatsappPending}</span>
              </div>
            )}
          </li>
        </ul>
      </div>
    </section>
  );
}
