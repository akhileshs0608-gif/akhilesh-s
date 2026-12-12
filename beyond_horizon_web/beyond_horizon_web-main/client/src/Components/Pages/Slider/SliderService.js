import React from 'react';
import '../../Styles/App.css';

const sliders = [
  {
    img: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec4hero.svg',
    title: 'Corporate Wellness Program',
    desc: 'Experts boost workplace performance with precision genomic testing for healthier environments.',
  },
  {
    img: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec4hero2.svg',
    title: 'Genomic Solutions',
    desc: 'Precision medicine improves patient care via genomic diagnostics and personalized treatments.',
  },
  {
    img: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec4hero3.svg',
    title: 'Predictive Healthcare Analytics',
    desc: 'Our genomic platform helps insurers predict risk and optimize claims using DNA insights.',
  },
  {
    img: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec4hero4.svg',
    title: 'Clinical Research Collaborations',
    desc: 'We bridge genomics and pharma innovation, advancing drug discovery, trials, and biomarker research.',
  },
  {
    img: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec4hero5.svg',
    title: 'Government Healthcare Initiatives',
    desc: 'Strategic collaborations with governments through MoUs, supporting genomics programs and public health.',
  },
];

export default function SliderService() {
  return (
    <div className="slider-left-column">
      {sliders.map((item, idx) => (
        <div className="slider-card" key={idx}>
          <div className="position-relative text-center">
            <img src={item.img} alt={item.title} />
            <div className="sec-4-img-para rounded">
              <h3 className="text-white fw-semibold text-size-sec4">{item.title}</h3>
              <p className="mb-0" style={{ color: '#C0C4C7' }}>{item.desc}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}