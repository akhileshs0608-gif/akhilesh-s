import React, { useState } from 'react';
import { Header } from '../components/Header.jsx';
import { ButtonPrimary, ButtonGhost } from '../components/Button.jsx';
import { Field } from '../components/Field.jsx';
import { CompassDial } from '../components/CompassDial.jsx';
import { PartnerStrip } from '../components/PartnerStrip.jsx';
import iconTeam from '../assets/icon-team.svg';
import iconGlobe from '../assets/icon-globe.svg';
import iconTool from '../assets/icon-tool.svg';
import iconBadge from '../assets/icon-badge.svg';
import pointerSvg from '../assets/pointer.svg';
import roadmapDotSvg from '../assets/roadmap-dot.svg';
import photoSlotImg from '../assets/photo-slot.png';
import iconClose from '../assets/icon-close.svg';
import iconPlus from '../assets/icon-plus.svg';

const KEY_FACTS = [
  { value: '38', label: 'Districts on our roadmap' },
  { value: '4', label: 'Technology partners' },
  { value: '3', label: 'Countries in our network' },
  { value: '1', label: 'Certificate with every program' },
];

const WHY_GAPS = [
  {
    title: 'Your syllabus hasn’t caught up',
    body: 'Learn the AI tools and skills your course doesn’t cover yet — the ones employers are already asking for.',
  },
  {
    title: 'You shouldn’t have to move',
    body: 'Learn near home. We bring the training to your district instead of making you go to a metro.',
  },
  {
    title: 'Few graduates are AI-ready',
    body: 'Fewer than 5% of graduates are AI-ready today*. Being one of them makes you stand out.',
  },
];

const V3_PROGRAMS = {
  learners: [
    {
      slot: 'Photo: students at laptops',
      chips: ['[4 weeks]', '[Online]'],
      title: '[AI Foundations]',
      desc: 'For students and anyone starting with AI',
      linkLabel: 'View program',
      action: 'signup',
    },
    {
      slot: 'Photo: workshop session in a classroom',
      chips: ['[2 days]', '[On campus]'],
      title: '[Applied AI Workshop]',
      desc: 'For campuses and community groups',
      linkLabel: 'View program',
      action: 'signup',
    },
    {
      slot: 'Photo: professionals in a training room',
      chips: ['[8 weeks]', '[Hybrid]'],
      title: '[AI for Professionals]',
      desc: 'For working professionals upskilling on the job',
      linkLabel: 'View program',
      action: 'signup',
    },
  ],
  organisations: [
    {
      slot: 'Photo: a campus session',
      chips: ['On campus', 'Faculty-led'],
      title: 'Colleges and schools',
      desc: 'Bring us to your campus. We set it up with your faculty and certify your students.',
      linkLabel: 'Talk to us',
      action: 'partner',
    },
    {
      slot: 'Photo: a corporate training room',
      chips: ['Custom track', 'On-site or online'],
      title: 'Companies',
      desc: 'Training shaped around your team’s work — not a generic course.',
      linkLabel: 'Talk to us',
      action: 'partner',
    },
    {
      slot: 'Photo: a district skilling program',
      chips: ['District-level', 'CSR-backed'],
      title: 'Government bodies',
      desc: 'District skilling missions and CSR-backed programs, delivered locally.',
      linkLabel: 'Talk to us',
      action: 'partner',
    },
  ],
};

const REASONS = [
  {
    icon: iconTeam,
    title: 'One local team',
    body: 'From enrolment to certificate, you deal with the same people, right here in Tamil Nadu.',
  },
  {
    icon: iconGlobe,
    title: 'Global course content',
    body: 'Programs built with AI partners in the USA and UAE.',
  },
  {
    icon: iconTool,
    title: 'Real tools, not slides',
    body: 'You’ll work hands-on with the AI tools employers use.',
  },
  {
    icon: iconBadge,
    title: 'A certificate that counts',
    body: 'Every program ends with a certificate employers can verify online.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: 1,
    stepLabel: 'Step 01 of 04',
    title: 'Choose a program',
    desc: 'Pick the course or workshop that fits your goal and schedule.',
    progressPct: 0,
    pointerPct: 12.5,
  },
  {
    num: 2,
    stepLabel: 'Step 02 of 04',
    title: 'Create your account',
    desc: 'Sign up with email, Google or Telegram, then enrol in your program in a few minutes.',
    progressPct: 33.33,
    pointerPct: 37.5,
  },
  {
    num: 3,
    stepLabel: 'Step 03 of 04',
    title: 'Learn by doing',
    desc: 'Work on real projects with AI tools, guided by our trainers at every step.',
    progressPct: 66.66,
    pointerPct: 62.5,
  },
  {
    num: 4,
    stepLabel: 'Step 04 of 04',
    title: 'Get certified',
    desc: 'Finish with a certificate employers can verify online, and add it to your CV.',
    progressPct: 100,
    pointerPct: 87.5,
  },
];

const FOUNDERS = [
  { name: 'Mr. Manjunathan V', role: 'Chief Executive Officer' },
  { name: 'Mr. Hudson Daniel', role: 'Chief Operating Officer' },
  { name: 'Mr. Rajkumar', role: 'Chief Marketing Officer' },
  { name: 'Mr. Saravanan', role: 'Chief Liaising Officer' },
];

const FAQS = [
  {
    q: 'Who are your programs for?',
    a: 'Students, job-seekers and working professionals who want practical AI skills. We also run programs for schools, colleges, companies and government bodies.',
  },
  {
    q: 'Where are you based, and where do you teach?',
    a: 'We are anchored in Hosur and deliver programs across all 38 districts of Tamil Nadu through campus cohorts, workshops, and hybrid online delivery.',
  },
  {
    q: 'Will I get a certificate?',
    a: 'Yes. Learners who complete assessments and project work earn recognised, verifiable credentials backed by our global AI curriculum partner network.',
  },
  {
    q: 'Do I need a technical background?',
    a: 'No. We offer structured pathways starting from foundational AI literacy and tool fluency through applied role-specific tracks.',
  },
  {
    q: 'Can my college or company partner with you?',
    a: 'Yes. Reach out through the enquiry form below and our institutional and corporate team will design a tailored rollout.',
  },
  {
    q: 'Where does your curriculum come from?',
    a: 'Our global AI curriculum and technology partner network supplies up-to-date content, platforms, and certification standards, delivered locally by our Tamil Nadu team.',
  },
  {
    q: 'How do I sign up?',
    a: 'Click Create account in the top navigation to register as a learner, or send us an enquiry for institutional and corporate programs.',
  },
];

function Kicker({ label }) {
  return (
    <div className="section-marker-row">
      <div className="section-marker-bar" aria-hidden="true" />
      <span className="v3-kicker-label">{label}</span>
    </div>
  );
}

export function HomeV3({ onNavigate, onScrollToSection, onOpenPartnerDialog }) {
  const [audience, setAudience] = useState('learners');
  const [activeStep, setActiveStep] = useState(1);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [enquiry, setEnquiry] = useState({
    fullName: '',
    email: '',
    role: '',
    message: '',
  });
  const [enquiryStatus, setEnquiryStatus] = useState('');

  const currentStep = HOW_IT_WORKS_STEPS[activeStep - 1];
  const cards = V3_PROGRAMS[audience];

  const handleEnquirySubmit = (e) => {
    e.preventDefault();
    if (!enquiry.fullName.trim() || !enquiry.email.trim()) {
      setEnquiryStatus('Please enter your full name and email address.');
      return;
    }
    setEnquiryStatus('Thank you! Your message has been received and our team will reply shortly.');
    setEnquiry({ fullName: '', email: '', role: '', message: '' });
  };

  return (
    <div className="home-page">
      <Header
        onNavigate={onNavigate}
        onScrollToSection={onScrollToSection}
        homeRoute="home-v3"
      />

      {/* Hero */}
      <section id="hero" className="hero-section">
        <div className="section-inner hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">Powering Tamilnadu’s AI generation.</h1>
            <p className="hero-desc">
              Practical, hands-on AI skills for learners and institutions across Tamil Nadu.
            </p>
            <div className="hero-buttons">
              <ButtonPrimary
                label="Create account"
                onClick={() => onNavigate('create-account')}
              />
              <ButtonGhost
                label="Explore our programs"
                onClick={() => onScrollToSection('programs')}
              />
            </div>
            <p className="hero-motto hero-motto--italic">
              Learn today. Innovate tomorrow. Lead the future.
            </p>
          </div>
          <CompassDial size={520} />
        </div>
      </section>

      {/* Partner strip */}
      <PartnerStrip captionVariant="v3" />

      {/* Key facts */}
      <section className="v3-facts-section" aria-label="Key facts">
        <div className="section-inner v3-facts-inner">
          <div className="v3-facts-grid">
            {KEY_FACTS.map((fact, idx) => (
              <div
                className={`v3-fact-col ${idx > 0 ? 'v3-fact-col--bordered' : ''}`}
                key={fact.label}
              >
                <div className="v3-fact-accent" aria-hidden="true" />
                <div className="v3-fact-value">{fact.value}</div>
                <p className="v3-fact-label">{fact.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section className="problem-section">
        <div className="section-inner section-pad">
          <div className="v3-split-heading">
            <div className="v3-split-heading-left">
              <Kicker label="Why it matters" />
              <h2 className="v3-h2">
                AI is changing every job. Make sure you’re ready for it.
              </h2>
            </div>
            <p className="v3-split-heading-right">
              The gap between what colleges teach and what employers need is growing every year.
            </p>
          </div>

          <div className="gaps-grid">
            {WHY_GAPS.map((gap) => (
              <div className="bordered-item" key={gap.title}>
                <h3 className="v3-card-title">{gap.title}</h3>
                <p className="item-body-16">{gap.body}</p>
              </div>
            ))}
          </div>

          <p className="v3-footnote">
            *Industry estimate for entry-level, AI-tool-fluent readiness among general graduates.
          </p>
        </div>
      </section>

      {/* Programs (Interactive ProgramsToggle) */}
      <section id="programs" className="about-section">
        <div className="section-inner section-pad">
          <div className="v3-split-heading">
            <div className="v3-split-heading-left">
              <Kicker label="Programs" />
              <h2 className="v3-h2">Find the right program for you.</h2>
            </div>
            <p className="v3-split-heading-right">
              Learn the AI skills of the next five years — including AI agents — with real tools
              from day one.
            </p>
          </div>

          <div className="v3-programs-toggle">
            <div className="v3-audience-tabs" role="tablist" aria-label="Program audience">
              <button
                type="button"
                role="tab"
                aria-selected={audience === 'learners'}
                className={`v3-audience-tab ${
                  audience === 'learners' ? 'v3-audience-tab--active' : ''
                }`}
                onClick={() => setAudience('learners')}
              >
                For learners
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={audience === 'organisations'}
                className={`v3-audience-tab ${
                  audience === 'organisations' ? 'v3-audience-tab--active' : ''
                }`}
                onClick={() => setAudience('organisations')}
              >
                For organisations
              </button>
            </div>

            <div className="v3-program-cards">
              {cards.map((card) => (
                <article className="v3-program-card" key={card.title}>
                  <div className="v3-photo-slot">
                    <span>{card.slot}</span>
                  </div>
                  <div className="v3-program-card-body">
                    <div className="v3-chip-row">
                      {card.chips.map((chip) => (
                        <span className="v3-chip" key={chip}>
                          {chip}
                        </span>
                      ))}
                      <span className="v3-chip v3-chip--cert">Certificate</span>
                    </div>
                    <h3 className="v3-card-title">{card.title}</h3>
                    <p className="item-body-16">{card.desc}</p>
                    <button
                      type="button"
                      className="v3-card-link"
                      onClick={() =>
                        card.action === 'partner'
                          ? onOpenPartnerDialog()
                          : onNavigate('create-account')
                      }
                    >
                      {card.linkLabel}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why learn with us */}
      <section className="problem-section">
        <div className="section-inner section-pad">
          <div className="v3-split-heading">
            <div className="v3-split-heading-left">
              <Kicker label="Why learn with us" />
              <h2 className="v3-h2">Learning that fits your life and your career.</h2>
            </div>
            <p className="v3-split-heading-right">
              What you get when you train with Future Academy.
            </p>
          </div>

          <div className="v3-reasons-grid">
            {REASONS.map((reason) => (
              <div className="v3-reason-card" key={reason.title}>
                <div className="v3-icon-tile">
                  <img src={reason.icon} alt="" width={28} height={28} />
                </div>
                <div className="v3-reason-text">
                  <h3 className="v3-card-title">{reason.title}</h3>
                  <p className="item-body-16">{reason.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works (Interactive Stepper) */}
      <section className="about-section">
        <div className="section-inner section-pad">
          <div className="v3-split-heading">
            <div className="v3-split-heading-left">
              <Kicker label="How it works" />
              <h2 className="v3-h2">From sign-up to certificate in four steps.</h2>
            </div>
            <p className="v3-split-heading-right">
              Here’s what happens once you decide to learn with us.
            </p>
          </div>

          <div className="v3-stepper">
            <div className="v3-stepper-track">
              <div className="v3-track-line" aria-hidden="true">
                <div
                  className="v3-track-progress"
                  style={{ width: `${currentStep.progressPct}%` }}
                />
              </div>

              {HOW_IT_WORKS_STEPS.map((st) => {
                const isActive = activeStep === st.num;
                return (
                  <button
                    key={st.num}
                    type="button"
                    className="v3-step-btn"
                    onMouseEnter={() => setActiveStep(st.num)}
                    onClick={() => setActiveStep(st.num)}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <span
                      className={`v3-step-circle ${isActive ? 'v3-step-circle--active' : ''}`}
                    >
                      {st.num}
                    </span>
                    <span
                      className={`v3-step-label ${isActive ? 'v3-step-label--active' : ''}`}
                    >
                      {st.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="v3-travel-box">
              <div
                className="v3-travel-pointer"
                style={{ left: `${currentStep.pointerPct}%` }}
                aria-hidden="true"
              >
                <img src={pointerSvg} alt="" width={18} height={10} />
              </div>
              <p className="v3-travel-kicker">{currentStep.stepLabel}</p>
              <h3 className="v3-travel-title">{currentStep.title}</h3>
              <p className="v3-travel-desc">{currentStep.desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* About us */}
      <section id="about-us" className="problem-section">
        <div className="section-inner section-pad">
          <div className="v3-about-layout">
            <div className="v3-about-left">
              <Kicker label="About us" />
              <h2 className="v3-h2 v3-h2--about">Built in Hosur, for all of Tamil Nadu.</h2>
            </div>
            <div className="v3-about-right">
              <p className="v3-about-body">
                Founded by four local leaders committed for the long term, we started in Hosur to
                bring practical AI education beyond the big cities. Our course content is built with
                AI partners in the USA and UAE; everything else — enrolment, teaching and support —
                happens right here in Tamil Nadu.
              </p>
              <div className="v3-roadmap-line">
                <img src={roadmapDotSvg} alt="" width={10} height={10} />
                <span>Starting in Hosur. Coming to your district next.</span>
              </div>
            </div>
          </div>

          <div className="v3-founders-block">
            <h3 className="v3-h3">Our founders</h3>
            <div className="v3-founders-grid">
              {FOUNDERS.map((founder) => (
                <div className="v3-founder-card" key={founder.name}>
                  <img
                    src={photoSlotImg}
                    alt={founder.name}
                    width={88}
                    height={88}
                    className="v3-founder-avatar"
                  />
                  <div className="v3-founder-meta">
                    <h4 className="v3-card-title">{founder.name}</h4>
                    <p className="item-body-16">{founder.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="about-section">
        <div className="section-inner faq-inner">
          <div className="section-heading faq-heading">
            <div className="section-marker-row">
              <div className="section-marker-bar" aria-hidden="true" />
              <span className="section-marker-label">FAQs</span>
            </div>
            <h2 className="section-title">Questions, answered.</h2>
            <button
              type="button"
              className="section-subtitle faq-contact-trigger"
              onClick={() => onScrollToSection('contact-us')}
            >
              Can’t find what you need? Send us a message and we’ll reply.
            </button>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div className="faq-item" key={item.q}>
                  <button
                    type="button"
                    className="faq-row-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                  >
                    <span className="faq-question">{item.q}</span>
                    <img
                      src={isOpen ? iconClose : iconPlus}
                      alt=""
                      width={20}
                      height={20}
                    />
                  </button>
                  {isOpen && <p className="faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact us */}
      <section id="contact-us" className="problem-section">
        <div className="section-inner contact-inner">
          <div className="contact-info">
            <div className="section-heading">
              <div className="section-marker-row">
                <div className="section-marker-bar" aria-hidden="true" />
                <span className="section-marker-label">Contact us</span>
              </div>
              <h2 className="section-title">
                Bring AI education to your campus, team or career.
              </h2>
            </div>

            <div className="contact-details">
              <div className="contact-detail">
                <div className="contact-detail-label">Email</div>
                <div className="contact-detail-value">[EMAIL ADDRESS]</div>
              </div>
              <div className="contact-detail">
                <div className="contact-detail-label">Phone</div>
                <div className="contact-detail-value">[PHONE NUMBER]</div>
              </div>
            </div>
          </div>

          <form className="enquiry-form" onSubmit={handleEnquirySubmit}>
            <div className="enquiry-row-two">
              <Field
                id="v3-full-name"
                label="Full name"
                placeholder="Your full name"
                value={enquiry.fullName}
                onChange={(e) => setEnquiry({ ...enquiry, fullName: e.target.value })}
              />
              <Field
                id="v3-email"
                label="Email address"
                placeholder="yourname@example.com"
                type="email"
                value={enquiry.email}
                onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
              />
            </div>
            <Field
              id="v3-role"
              label="I’m enquiring as"
              placeholder="Learner"
              value={enquiry.role}
              onChange={(e) => setEnquiry({ ...enquiry, role: e.target.value })}
            />
            <Field
              id="v3-message"
              label="Message"
              placeholder="Tell us what you’re looking for"
              multiline
              value={enquiry.message}
              onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
            />
            {enquiryStatus && (
              <div
                className={`form-feedback ${
                  enquiryStatus.startsWith('Thank you') ? 'form-feedback--success' : ''
                }`}
              >
                {enquiryStatus}
              </div>
            )}
            <ButtonPrimary label="Send Message" type="submit" />
          </form>
        </div>
      </section>

      {/* Closing */}
      <section className="closing-section">
        <div className="section-inner closing-inner">
          <h2 className="closing-title">
            Building Tamil Nadu’s AI-ready generation, one institution and one learner at a time.
          </h2>
          <div className="hero-buttons">
            <ButtonPrimary
              label="Create account"
              onClick={() => onNavigate('create-account')}
            />
            <ButtonGhost
              label="Contact us"
              bold
              onClick={() => onScrollToSection('contact-us')}
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="faai-footer">
        <div className="section-inner footer-inner">
          <div className="footer-brand">
            <div className="footer-logo" aria-hidden="true" />
            <p className="footer-copyright">© 2026 Future Academy of Artificial Intelligence</p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            <button type="button" onClick={() => onScrollToSection('about-us')}>
              About us
            </button>
            <button type="button" onClick={() => onScrollToSection('programs')}>
              Programs
            </button>
            <button type="button" onClick={() => onScrollToSection('faqs')}>
              FAQs
            </button>
            <button type="button" onClick={() => onScrollToSection('contact-us')}>
              Contact us
            </button>
            <button type="button" onClick={() => onNavigate('login')}>
              Login
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
