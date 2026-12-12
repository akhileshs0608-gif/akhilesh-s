import React from 'react'

export default function Section2() {
    return (
        <div className='position-relative overflow-hidden'>
            <div className='content-view mt-3 d-flex d-lg-flex flex-column flex-lg-row align-items-center gap-5'>
                <div className='col-lg-6 d-flex justify-content-center'>
                    <img src='/assets/images/herosection2.svg'></img>
                </div>
                <div className='col-lg-6 text-black'>
                    <h2 className='fs-1 fw-medium' style={{lineHeight:'3rem'}}>Your Genetic Blueprint for Optimal <span className='gradient-text-section-2 fw-semibold'>Wellness in Middle East</span></h2>
                    <p className='text-size-s2' style={{lineHeight:'2.25rem'}}>Beyond Horizon is a UAE-based <strong>longevity and wellness</strong> platform transforming health, chronic disease management, and wellness. We provide personalized health solutions through <strong>genomic analysis</strong>, predictive insights, and precision healthcare strategies. We offer <strong>genomic intelligence and wellness </strong> insights that enhance employee health, improve outcomes, and drive corporate innovation.</p>
                </div>
            </div>
            <img src='/assets/images/section2blur.svg' className='section2-images-blur'></img>
        </div>
    )
}
