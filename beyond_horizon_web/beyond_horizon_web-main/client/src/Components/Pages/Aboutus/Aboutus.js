import React from 'react'
import { Helmet } from "react-helmet";
import Header from '../../Layout/Header'
import Footer2 from '../../Layout/Footer2'
import './Aboutus.css';
import Section1 from './Section1'
import Section2 from './Section2';
import Section3 from './Section3';
import Section4 from './Section4';
import Section5 from './Section5';

export default function Aboutus() {
  return (
    <div style={{ fontFamily: 'Poppins' }}>
      <Helmet>
        <title>About Beyond Horizon | Precision Genomics & Personalised Healthcare UAE</title>
        <meta name="description"
          content="Beyond Horizon is transforming global wellness through precision genomics, AI-driven health insights, and personalised medicine. Learn how we empower individuals and organisations to achieve optimal health and longevity." />
        <meta name="keywords"
          content="Beyond Horizon UAE, precision medicine, personalised healthcare, genomics company Dubai, AI-driven health solutions, genetic longevity, preventive wellness UAE, healthcare innovation Middle East, personalised DNA wellness, genomics platform Asia" />
      </Helmet>
      <Header />
      <main>
        <Section1 />
        <Section2 />
        <Section3 />
        <Section4 />
        <Section5 />
      </main>
      <Footer2 />
    </div>
  )
}
