import React from 'react'

export default function Section3() {
    const Sec3 = [
        { s3img: '/assets/images/s301.svg', para: 'Personalized Healthcare' },
        { s3img: '/assets/images/s302.svg', para: 'Early Detection of Diseases' },
        { s3img: '/assets/images/s303.svg', para: 'Informed Lifestyle Strategies' },
        { s3img: '/assets/images/s304.svg', para: 'Tailored Medication Management' },
        { s3img: '/assets/images/s305.svg', para: 'Nutritional and Fitness Optimization' },
        { s3img: '/assets/images/s306.svg', para: 'Longevity and Aging' },
        { s3img: '/assets/images/s307.svg', para: 'Family Planning and Genetic Inheritance' },
        { s3img: '/assets/images/s308.svg', para: 'Preventive Health Strategies' },
        { s3img: '/assets/images/s309.svg', para: 'Cognitive Health Preservation' },
        { s3img: '/assets/images/s310.svg', para: 'Improving Pediatric Health and Development' }
    ]
    return (
        <div className='content-view'>
            <div className='section-3-bg' style={{backgroundImage:'url("/assets/images/section3bg.svg")'}}>
            <div className='section-3-grid mx-3'>
                {Sec3.map((item, index) => (
                    <div key={index} className='d-flex flex-column gap-4 '>
                        <div className='d-flex justify-content-center'>
                            <img src={item.s3img} className='sec-3-img'></img>
                        </div>
                        <h3 className='text-center text-black pb-0 fw-normal' style={{fontSize:'16px'}}>{item.para}</h3>
                    </div>
                ))}
            </div>
            </div>
        </div>
    )
}
