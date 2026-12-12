import React from 'react'
import { Helmet } from 'react-helmet'
import '../../Home2/home.css'
import Header from '../../../Layout/Header'
import Footer2 from '../../../Layout/Footer2'
import './Individuals.css'
import SliderIndividual from '../../Slider/SliderIndividual'

export default function Individuals() {

  return (
    <div >
      <Helmet>
        <title>Personalised DNA Health Reports | Individual Testing UAE</title>
        <meta name="description"
          content="Discover your DNA story. From child wellness to adult longevity, get AI-driven genetic reports, counseling, and health plans tailored to your life stage." />
        <meta name="keywords"
          content="personal DNA testing UAE, AI genetic reports, child DNA wellness, longevity DNA testing, individual genomic health, personalised wellness plans, genetic counseling UAE, DNA health insights, DNA-based health reports, precision health for individuals" />
      </Helmet>
      <div className='pb-10'>
        <Header />
        <div className='flex flex-col lg:flex-row jusitfy-between items-center lg:gap-5 mt-20'>
          <div className='lg:w-[65%] px-5 py-2'>
            <div>
              <h1 className="aboutus-text-gradient individual-heading inline-block text-center fw-semibold py-2 uppercase">Your Health. Your DNA</h1>
              <p className='text-black uppercase font-semibold lg:text-xl/10' style={{ textAlign: 'justify' }}>Our DNA-based health packages are personalised to match your body’s unique genetic blueprint. From gut health to corporate wellness, childhood development to longevity, each panel delivers actionable insights designed to optimise your well-being.</p>
            </div>
          </div>
          <div className='lg:w-[45%] flex justify-center lg:justify-end'>
            <img className='w-9/12' src='/assets/images/Indi.svg'></img>
          </div>
        </div>
        <div className='mt-20'>
          <div className='flex justify-center'>
            <h2 className="aboutus-text-gradient inline uppercase text-center fw-bold fs-1 py-2 ">Explore Our Personalised Panels</h2>
          </div>
          <div className='w-[100%]'>
            <SliderIndividual />
          </div>
          <div className='mt-10 px-10'>
            <div className='rounded-xl flex justify-center bg-cover bg-center bg-no-repeat py-10' style={{ backgroundImage: "url('/assets/images/Indi-bg.svg')" }}>
              <div className='bg-gradient-to-t from-[#0C4E91] via-[#0C4E91] to-[#000000CC] rounded-xl py-3 px-5'>
                <p className='text-2xl font-bold uppercase text-white '>What You Get</p>
                <div>
                  <p className='flex justify-start items-center gap-2 text-white uppercase text-sm'><img src='/assets/images/Indi-icon-1.svg'></img>&nbsp;Full Genome Sequencing</p>
                  <p className='flex justify-start items-center gap-2 text-white uppercase text-sm'><img src='/assets/images/Indi-icon-2.svg'></img>&nbsp;AI-curated reports for clarity</p>
                  <p className='flex justify-start items-center gap-2 text-white uppercase text-sm'><img src='/assets/images/Indi-icon-3.svg'></img>&nbsp;1-on-1 expert consultations</p>
                  <p className='flex justify-start items-center gap-2 text-white uppercase text-sm'><img src='/assets/images/Indi-icon-4.svg'></img>&nbsp;Actionable lifestyle & nutrition plans</p>
                  <p className='flex justify-start items-center gap-2 text-white uppercase text-sm'><img src='/assets/images/Indi-icon-5.svg'></img>&nbsp;Book Your DNA Test : +971 555781646</p>

                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer2 />
    </div>
  )
}
