import React from 'react'

export default function Section2() {
    return (
        <div className='content-view bg-cover bg-no-repeat text-black' style={{ backgroundImage: 'url("/assets/images/ausec2-bg.svg")' }}>
            <div>
                <div className='flex justify-start'>
                    <h2 className='fs-1 fw-normal'>A Brief<span className='aboutus-text-gradient py-2 font-semibold'> History</span></h2>
                </div>
                <p className='mt-3 lg:text-lg'>Founded with a vision to bridge the gap between genomic science and everyday healthcare, Beyond Horizon emerged as a leader in <strong className='capitalize'>longevity, preventive care, and personalized wellness.</strong></p>
                <p className='lg:text-lg'>In the wake of rising chronic conditions and complex health challenges, our team — comprising genomic scientists, clinicians, AI experts, and wellness strategists — created a unified platform that transforms raw genetic data into meaningful health action.</p>
            </div>
        </div>
    )
}
