import React from 'react'
import { Helmet } from 'react-helmet'
import Header from '../../../Layout/Header'
import Footer2 from '../../../Layout/Footer2'
import './corporate.css'
import Section1 from './Section1'
import Section2 from './Section2'
import Section3 from './Section3'
import Section4 from './Section4'


export default function Corporate() {
    return (
        <div style={{ fontFamily: 'Poppins' }}>
            <Helmet>
                <title>Corporate Genomic Wellness Solutions UAE | Precision DNA Health for Workforces</title>
                <meta name="description"
                    content="Transform your workplace with genomic-based corporate wellness solutions across UAE, Dubai, Abu Dhabi, and the Middle East. Empower your team with AI-driven health insights, personalized DNA panels, and longevity-focused care." />
                <meta name="keywords"
                    content="Corporate wellness UAE, genomic wellness Dubai, precision health Middle East, employee DNA testing, executive DNA plans, workplace genomics, B2B genetic health, wellness programs UAE, personalized corporate healthcare, genetic testing for companies" />
            </Helmet>
            <Header />
            <div>
                <Section1 />
                <Section2 />
                <Section3 />
                <Section4 />
            </div>
            <Footer2 />
        </div>
    )
}
