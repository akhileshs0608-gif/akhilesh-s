import React from 'react'

export default function Section1() {
    return (
        <div className='content-view'>
            <div className='mt-24 lg:mt-16 position-relative'>
                <div className='grid content-between py-6 px-10 rounded-3xl min-h-[350px] bg-cover bg-center bg-no-repeat' style={{ backgroundImage: 'url("/assets/images/aboutus-hero.svg")' }}>
                    <div className='flex justify-start'>
                        <p className='aboutus-text-gradient fs-1 py-2 font-semibold' >ABOUT US</p>
                    </div>
                    <div className='flex flex-col lg:flex-row items-center'>
                        <p className='fs-3 text-white font-semibold mb-0' style={{ textShadow: '2px 5px 5px rgba(0,0,0,0.5)' }}>About Beyond Horizon</p>
                        <div className='my-3 lg:my-0 mx-3 h-[1px] lg:h-10 w-[100%] lg:w-[1px] bg-white'></div>
                        <p className='fs-3 text-white font-semibold mb-0' style={{ textShadow: '2px 5px 5px rgba(0,0,0,0.5)' }}>Precision Genomics & Personalised Healthcare UAE</p>
                    </div>
                </div>
            </div>
            <div className='d-flex d-lg-flex flex-column flex-lg-row align-items-center gap-10 lg:gap-0' style={{ paddingTop: '100px' }}>
                <div className='col-lg-6'>
                    <img src='/assets/images/aboutsec1.svg' className='img-fluid'></img>
                </div>
                <div className='col-lg-6'>
                    <p className='text-black lg:text-lg/12'>At <strong>Beyond Horizon</strong>, we are redefining the future of healthcare through <strong>Precision Genomics, AI-Driven Insights, and Personalized Medicine .</strong> Our mission is to empower individuals and organisations with advanced health intelligence that drives better decisions, longer lifespans, and a higher quality of life.</p>
                </div>
            </div>
        </div>
    )
}
