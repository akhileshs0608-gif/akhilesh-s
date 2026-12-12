import React from 'react';
import logoSkilleareum from '../assets/logo-skilleareum.png';
import logoDxart from '../assets/logo-dxart.png';
import logoFaai from '../assets/logo-faai.png';
import logoFabc from '../assets/logo-fabc.png';

const PARTNERS = [
  {
    name: 'Skilleareum.ai',
    location: 'Puerto Rico, USA',
    logo: logoSkilleareum,
    width: 230,
    height: 31,
  },
  {
    name: 'DXART',
    location: 'Dubai, UAE',
    logo: logoDxart,
    width: 230,
    height: 61,
  },
  {
    name: 'First Academy of AI',
    location: 'Hosur, India',
    logo: logoFaai,
    width: 162,
    height: 72,
  },
  {
    name: 'FABC',
    location: 'Dubai, UAE',
    logo: logoFabc,
    width: 62,
    height: 72,
  },
];

export function PartnerStrip({ captionVariant = 'v2' }) {
  return (
    <section className="partner-strip-section" aria-label="Technology partners">
      <div className="section-inner partner-strip-inner">
        <p className={`partner-strip-caption partner-strip-caption--${captionVariant}`}>
          Delivering an Agentic AI-ready future-skills ecosystem with our technology partners
        </p>

        <div className="partner-logos-row">
          {PARTNERS.map((partner) => (
            <div className="partner-card-wrap" key={partner.name}>
              <div className="partner-logo-card">
                <img
                  src={partner.logo}
                  alt={partner.name}
                  width={partner.width}
                  height={partner.height}
                  className="partner-logo-img"
                />
              </div>
              <p className="partner-location">{partner.location}</p>
            </div>
          ))}

          <div className="partner-card-wrap partner-card-wrap--faded" aria-hidden="true">
            <div className="partner-logo-card">
              <img
                src={PARTNERS[0].logo}
                alt=""
                width={PARTNERS[0].width}
                height={PARTNERS[0].height}
                className="partner-logo-img"
              />
            </div>
            <p className="partner-location">{PARTNERS[0].location}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
