import React, { useState } from 'react';
import { Header } from '../components/Header.jsx';
import { ButtonPrimary, ButtonGhost } from '../components/Button.jsx';
import { Field } from '../components/Field.jsx';
import { CompassDial } from '../components/CompassDial.jsx';
import { PartnerStrip } from '../components/PartnerStrip.jsx';
import iconClose from '../assets/icon-close.svg';
import iconPlus from '../assets/icon-plus.svg';

const FIGURES = [
  { value: '38', caption: 'districts in Tamil Nadu we serve', highlight: true },
  { value: '<5%', caption: 'of graduates are AI-workforce ready*' },
  { value: '7.8 Cr+', caption: 'people in Tamil Nadu (2026 est.)' },
  { value: '500K+', caption: 'graduates enter the workforce each year' },
];

const THREE_GAPS = [
  {
    title: 'The skills gap',
    body: 'Curricula move slower than AI itself. Most learners graduate without hands-on, tool-level AI fluency.',
  },
  {
    title: 'The access gap',
    body: 'Quality AI education is concentrated in a handful of metros, leaving Tier-2 and Tier-3 towns and districts underserved.',
  },
  {
    title: 'The employability gap',
    body: 'Institutions and companies want AI-ready hires and teams, but lack a structured, local partner to deliver it.',
  },
];

const AUDIENCE_PROGRAMS = {
  learners: {
    intro: 'Students, job-seekers and working professionals building tool-level AI skills.',
    items: [
      {
        title: 'AI education programs',
        body: 'Structured learning pathways for students and early-career professionals.',
      },
      {
        title: 'Skilling and workshops',
        body: 'Hands-on, applied AI workshops for campuses and community groups.',
      },
      {
        title: 'Certification',
        body: 'Recognised, verifiable credentials that show real AI capability.',
      },
      {
        title: 'Short-format workshops',
        body: 'Fee-based, credentialed short-format AI workshops for individuals.',
      },
    ],
    ctaLabel: 'Create account',
    ctaAction: 'signup',
  },
  institutions: {
    intro: 'Schools, colleges, companies and government bodies preparing their people for AI.',
    items: [
      {
        title: 'Corporate programs',
        body: 'Custom AI-fluency tracks delivered to teams inside partner companies.',
      },
      {
        title: 'Institutional partnerships',
        body: 'Programs for schools, colleges and universities across Tamil Nadu.',
      },
      {
        title: 'Government skilling missions',
        body: 'State and district-level skilling mandates and CSR-backed programs.',
      },
    ],
    ctaLabel: 'Partner with us',
    ctaAction: 'partner',
  },
};

const ROUTE_STOPS = [
  {
    title: 'Institutions and companies',
    body: 'Schools, colleges, companies and government bodies',
  },
  {
    title: 'Future Academy',
    body: 'Our Tamil Nadu delivery engine: outreach, enrolment and relationships',
    active: true,
  },
  {
    title: 'Curriculum network',
    body: 'Global AI content, platform and certification partners',
  },
  {
    title: 'AI-ready learners',
    body: 'Certified, workforce-ready talent',
  },
];

const STRENGTHS_ROW_1 = [
  {
    title: 'On-the-ground local expertise',
    body: 'First-hand knowledge of Tamil Nadu’s institutional and corporate landscape.',
  },
  {
    title: 'Trusted relationships',
    body: 'Direct, long-standing access to schools, colleges, government bodies and companies.',
  },
];

const STRENGTHS_ROW_2 = [
  {
    title: 'Governed for the long term',
    body: 'Equal founder ownership and a clear, written governance framework.',
  },
  {
    title: 'Backed by a global network',
    body: 'An established AI curriculum and technology partner ecosystem behind every program.',
  },
];

const ROADMAP_STAGES = [
  {
    stage: 'Stage 1',
    title: 'Foundation',
    body: 'Establish our Hosur base and launch flagship institutional and corporate partnerships across key districts.',
    active: true,
  },
  {
    stage: 'Stage 2',
    title: 'Scale',
    body: 'Build a state-wide institutional network, take on government skilling engagements and grow certified learners.',
  },
  {
    stage: 'Stage 3',
    title: 'Expand',
    body: 'Extend the regional model to neighbouring states and select international markets.',
  },
];

const FOUNDERS = [
  {
    name: 'Mr. Manjunathan V',
    role: 'Chief Executive Officer',
    bio: 'Overall leadership, strategy and partner coordination.',
  },
  {
    name: 'Mr. Hudson Daniel',
    role: 'Chief Operating Officer',
    bio: 'Day-to-day operations, execution and delivery.',
  },
  {
    name: 'Mr. Rajkumar',
    role: 'Chief Marketing Officer',
    bio: 'Marketing strategy and demand generation.',
  },
  {
    name: 'Mr. Saravanan',
    role: 'Chief Liaising Officer',
    bio: 'Institutional and government relationships.',
  },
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

function SectionMarker({ label }) {
  return (
    <div className="section-marker-row">
      <div className="section-marker-bar" aria-hidden="true" />
      <span className="section-marker-label">{label}</span>
    </div>
  );
}

export function HomeV2({ onNavigate, onScrollToSection, onOpenPartnerDialog }) {
  const [audience, setAudience] = useState('learners');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [enquiry, setEnquiry] = useState({
    fullName: '',
    email: '',
    role: '',
    message: '',
  });
  const [enquiryStatus, setEnquiryStatus] = useState('');

  const activeAudience = AUDIENCE_PROGRAMS[audience];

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
        homeRoute="home-v2"
      />

      {/* Hero */}
      <section id="hero" className="hero-section">
        <div className="section-inner hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">Powering Tamilnadu’s AI generation.</h1>
            <p className="hero-desc">
              We turn students, job-seekers and working professionals into certified, AI-capable
              talent, and help schools, colleges and companies become AI-ready.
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
      <PartnerStrip captionVariant="v2" />

      {/* About us */}
      <section id="about-us" className="about-section">
        <div className="section-inner about-inner">
          <div className="section-heading">
            <SectionMarker label="About us" />
            <h2 className="section-title">
              Tamil Nadu is producing talent faster than it is producing AI-ready talent.
            </h2>
            <p className="section-subtitle">
              Future Academy of Artificial Intelligence exists to close that gap, as the regional
              partner built to bring practical AI education to every district.
            </p>
          </div>

          <div className="ruler-block">
            <div className="ruler-scale-line" />
            <div className="ruler-figures">
              {FIGURES.map((fig) => (
                <div className="ruler-figure" key={fig.value}>
                  <div
                    className={`ruler-tick ${fig.highlight ? 'ruler-tick--signal' : ''}`}
                    aria-hidden="true"
                  />
                  <div className="ruler-value">{fig.value}</div>
                  <p className="ruler-caption">{fig.caption}</p>
                </div>
              ))}
            </div>
            <p className="ruler-footnote">
              *Industry estimate for entry-level, AI-tool-fluent readiness among general graduates.
            </p>
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="problem-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="The problem" />
            <h2 className="section-title">
              Three gaps holding the state back from the AI economy.
            </h2>
          </div>

          <div className="gaps-grid">
            {THREE_GAPS.map((gap) => (
              <div className="bordered-item" key={gap.title}>
                <h3 className="item-title-20">{gap.title}</h3>
                <p className="item-body-16">{gap.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Programs (with audience tabs) */}
      <section id="programs" className="about-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="Programs" />
            <h2 className="section-title">Practical AI education, delivered where you are.</h2>
          </div>

          <div className="v2-tabs" role="tablist" aria-label="Program audience">
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'learners'}
              className={`v2-tab ${audience === 'learners' ? 'v2-tab--active' : ''}`}
              onClick={() => setAudience('learners')}
            >
              For learners
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={audience === 'institutions'}
              className={`v2-tab ${audience === 'institutions' ? 'v2-tab--active' : ''}`}
              onClick={() => setAudience('institutions')}
            >
              For institutions and companies
            </button>
          </div>

          <div className="v2-program-card">
            <p className="v2-program-intro">{activeAudience.intro}</p>
            <div className="program-panel-items">
              {activeAudience.items.map((item) => (
                <div className="bordered-item" key={item.title}>
                  <h3 className="program-item-title">{item.title}</h3>
                  <p className="item-body-16 v2-item-width">{item.body}</p>
                </div>
              ))}
            </div>
            {activeAudience.ctaAction === 'signup' ? (
              <ButtonPrimary
                label={activeAudience.ctaLabel}
                onClick={() => onNavigate('create-account')}
              />
            ) : (
              <ButtonPrimary
                label={activeAudience.ctaLabel}
                onClick={onOpenPartnerDialog}
              />
            )}
          </div>
        </div>
      </section>

      {/* How we deliver */}
      <section className="problem-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="How we deliver" />
            <h2 className="section-title">One regional engine. One learner journey.</h2>
          </div>

          <div className="route-wrapper">
            <div className="route-line" aria-hidden="true" />
            {ROUTE_STOPS.map((stop) => (
              <div className="route-stop" key={stop.title}>
                <div
                  className={`stop-marker ${stop.active ? 'stop-marker--active' : ''}`}
                  aria-hidden="true"
                />
                <h3 className="stop-title">{stop.title}</h3>
                <p className="stop-desc">{stop.body}</p>
              </div>
            ))}
          </div>

          <p className="deliver-note">
            We own the learner and institutional relationship in Tamil Nadu end to end. A global AI
            curriculum and technology partner network supplies the content, platform and
            certification depth behind the scenes.
          </p>
        </div>
      </section>

      {/* Why Future Academy */}
      <section className="about-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="Why Future Academy" />
            <h2 className="section-title">
              Built to be Tamil Nadu’s most trusted AI-education partner.
            </h2>
          </div>

          <div className="strengths-row">
            {STRENGTHS_ROW_1.map((item) => (
              <div className="bordered-item" key={item.title}>
                <h3 className="item-title-20">{item.title}</h3>
                <p className="item-body-16">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="strengths-row">
            {STRENGTHS_ROW_2.map((item) => (
              <div className="bordered-item" key={item.title}>
                <h3 className="item-title-20">{item.title}</h3>
                <p className="item-body-16">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="problem-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="Roadmap" />
            <h2 className="section-title">
              From Hosur to every district, then beyond Tamil Nadu.
            </h2>
          </div>

          <div className="stages-grid">
            {ROADMAP_STAGES.map((stage) => (
              <div
                className={`bordered-item ${stage.active ? 'bordered-item--signal' : ''}`}
                key={stage.stage}
              >
                <span className={`stage-tag ${stage.active ? 'stage-tag--active' : ''}`}>
                  {stage.stage}
                </span>
                <h3 className="item-title-20">{stage.title}</h3>
                <p className="item-body-16">{stage.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="about-section">
        <div className="section-inner section-pad">
          <div className="section-heading">
            <SectionMarker label="Leadership" />
            <h2 className="section-title">
              Four founders. Equal ownership. One shared mandate.
            </h2>
          </div>

          <div className="founders-grid">
            {FOUNDERS.map((founder) => (
              <div className="founder-card" key={founder.name}>
                <h3 className="founder-name">{founder.name}</h3>
                <div className="founder-role">{founder.role}</div>
                <p className="founder-bio">{founder.bio}</p>
              </div>
            ))}
          </div>

          <p className="leadership-footnote">
            Each founder holds an equal 20% stake, with 20% reserved for future investors and ESOP.
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="problem-section">
        <div className="section-inner faq-inner">
          <div className="section-heading faq-heading">
            <SectionMarker label="FAQs" />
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
      <section id="contact-us" className="about-section">
        <div className="section-inner contact-inner">
          <div className="contact-info">
            <div className="section-heading">
              <SectionMarker label="Contact us" />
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
                id="v2-full-name"
                label="Full name"
                placeholder="Your full name"
                value={enquiry.fullName}
                onChange={(e) => setEnquiry({ ...enquiry, fullName: e.target.value })}
              />
              <Field
                id="v2-email"
                label="Email address"
                placeholder="yourname@example.com"
                type="email"
                value={enquiry.email}
                onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
              />
            </div>
            <Field
              id="v2-role"
              label="I’m enquiring as"
              placeholder="Learner"
              value={enquiry.role}
              onChange={(e) => setEnquiry({ ...enquiry, role: e.target.value })}
            />
            <Field
              id="v2-message"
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
