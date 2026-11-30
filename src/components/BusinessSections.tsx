import {
  ArrowUpRight, Bot, Briefcase, Calculator, Cog, Factory, FileText, Globe2,
  Handshake, Image as ImageIcon, Info, Landmark, MessageCircle, MessagesSquare,
  Percent, Search, Send, Users, Building2, Workflow,
} from "lucide-react";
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

const expertiseIcons = [Factory, Globe2, Bot, Workflow, Landmark, FileText, Handshake];

export function Expertise() {
  const site = useSite();
  return (
    <section id="expertise" className="section container" aria-labelledby="expertise-title">
      <Heading id="expertise-title" {...site.expertise} />
      <ul className="expertise-grid">
        {site.expertise.items.map((item, index) => {
          const Icon = expertiseIcons[index] ?? Cog;
          return (
            <li key={item.title}>
              <div className="biz-card-top">
                <span className="biz-icon"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span>
                <span className="biz-number" aria-hidden="true">{number(index)}</span>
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
        {[0, 1, 2].map((index) => (
          <article key={index} className="project-card">
            <div className="project-photo">
              <ImageIcon size={34} strokeWidth={1.3} aria-hidden="true" />
              <span>{projects.photo}</span>
              <b>{projects.badge}</b>
            </div>
            <div className="project-body">
              <h3>{projects.name} {number(index)}</h3>
              <dl>
                {projects.fields.map((field) => (
                  <div key={field}>
                    <dt>{field}</dt>
                    <dd>{projects.pending}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
      <a className="button secondary projects-cta" href={contactHref} onClick={() => onPick("investment")}>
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
                <a href={contactHref} onClick={() => onPick(item.topic)}>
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
              <a href={`https://wa.me/${whatsapp}`}>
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
