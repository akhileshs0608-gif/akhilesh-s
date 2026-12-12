import React from 'react'
import { Helmet } from 'react-helmet'
import Header from '../../../Layout/Header'
import Section1 from './Section1'
import Section2 from './Section2'
import Section3 from './Section3'
import './partner.css'
import Footer2 from '../../../Layout/Footer2'

export default function Partner() {
  return (
    <div style={{ fontFamily: 'Poppins' }}>
      <Helmet>
        <title>Genomic Partnerships for Healthcare Providers</title>
        <meta name="description"
          content="Partner with Beyond Horizon to bring precision genetics to your clinic, hospital, or wellness center. Offer DNA testing, AI-driven dashboards, and genomic consultations to your patients." />
        <meta name="keywords"
          content="Corporate wellness UAE, genomic wellness Dubai, precision health Middle East, employee DNA testing, executive DNA plans, workplace genomics, B2B genetic health, wellness programs UAE, personalized corporate healthcare, genetic testing for companies" />
      </Helmet>
      <Header />
      <main>
        <Section1 />
        <Section2 />
        <Section3 />
      </main>
      <Footer2 />
    </div>
  )
}
