import React from 'react'

export default function Section1() {
    return (
        <div className='mt-24 pb-5'>
            <div className='relative'>
                <img src='/assets/images/psec1bg.svg' className='hidden lg:block w-full'></img>
                <div className='bg-ps1bg lg:bg-none lg:absolute top-0 lg:w-[60%] content-view grid content-center h-full '>
                    <div className='flex justify-start'>
                        <h1 className='aboutus-text-gradient partner-heading uppercase py-2 fw-semibold'>Genomic Solutions for Clinics, Labs & Wellness Partners</h1>
                    </div>
                    <p className='text-black uppercase font-semibold lg:text-xl/10' style={{ textAlign: 'justify' }}>At Beyond Horizon, we collaborate with hospitals, diagnostic labs, and wellness centers across the UAE and the Middle East to integrate genomic intelligence into daily healthcare practice.</p>
                </div>
            </div>
        </div>
    )
}
