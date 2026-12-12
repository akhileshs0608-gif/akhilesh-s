import React from 'react'

export default function Section1() {
    return (
        <div className='content-view text-black'>
            <div className='flex flex-col lg:flex-row gap-10 mt-24 lg:mt-16 items-center'>
                <div className='w-[100%] lg:w-[50%]'>
                    <h1 className='inline corporate-text-gradient corporate-heading py-2 fw-semibold uppercase'>Corporate Genomic Wellness</h1>
                    <p className='mt-3 text-black uppercase font-semibold lg:text-xl/10' style={{ textAlign: 'justify' }}>Empowering Workforces Across the UAE & Middle East with Precision Health</p>
                </div>
                <div className='w-[100%] lg:w-[50%]'>
                    <img src='/assets/images/corporatesec1.svg' className='mx-auto'></img>
                </div>
            </div>
            <p className='lg:text-lg/8 mt-5 lg:mt-0 mb-0' style={{ textAlign: 'justify' }}>We specialize in <strong className='capitalize'>genomics-based corporate wellness solutions</strong> for organizations across the <strong className='capitalize'>UAE, Dubai, Abu Dhabi, Saudi Arabia, Qatar,</strong> and the wider <strong className='capitalize'> Middle East.</strong> Our science-backed approach blends <strong className='capitalize'> genomic testing, AI-driven health insights </strong>, and <strong className='capitalize'> precision coaching </strong> to transform workplace productivity, reduce healthcare costs, and enhance employee wellbeing.</p>
            <div className='mt-5'>
                <h2 className='inline corporate-text-gradient text-[40px]/10 fw-semibold uppercase mb-0'>Why Genomic Wellness for Corporates?</h2>
                <p className='mt-3 lg:text-lg'>In today’s high-pressure business environment, executives and teams face increasing risks of burnout, chronic disease, and mental health challenges. </p>
                <p className='mt-3 lg:text-lg'>Our <strong className='capitalize'>corporate genomic panels</strong> offer:</p>
            </div>
            <div className='grid lg:grid-cols-4 gap-10 mt-3'>
                <div className='rounded-xl p-3 shadow-sm border text-center grid content-around gap-3'>
                    <img src='/assets/images/csec101.svg' className='mx-auto'></img>
                    <p>Early detection of health risks (heart, diabetes, mental health)</p>
                </div>
                <div className='rounded-xl p-3 shadow-sm border text-center grid content-around gap-3'>
                    <img src='/assets/images/csec102.svg' className='mx-auto'></img>
                    <p>Enhanced productivity through optimized nutrition and fitness plans.</p>
                </div>
                <div className='rounded-xl p-3 shadow-sm border text-center grid content-around gap-3'>
                    <img src='/assets/images/csec103.svg' className='mx-auto'></img>
                    <p>Preventive healthcare strategies for leadership longevity.</p>
                </div>
                <div className='rounded-xl p-3 shadow-sm border text-center grid content-around gap-3'>
                    <img src='/assets/images/csec104.svg' className='mx-auto'></img>
                    <p>Tailored wellness insights based on DNA, biomarkers, and lifestyle.</p>
                </div>
            </div>
        </div>
    )
}
