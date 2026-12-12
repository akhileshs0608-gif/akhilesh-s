import React from 'react'

export default function Section2() {
    const partnersec2 = [
        {
            spimage: '/assets/images/ps201.svg',
            psheadingsec2: 'Genomic Data Integration',
            psparasec2: 'Seamlessly incorporate genetic data into clinical workflows',
        },
        {
            spimage: '/assets/images/ps202.svg',
            psheadingsec2: 'AI-Powered Dashboards',
            psparasec2: 'Interpret DNA results using smart, visual reports',
        },
        {
            spimage: '/assets/images/ps203.svg',
            psheadingsec2: 'Certified Lab Testing',
            psparasec2: ' End-to-end genetic testing from reproductive to rare disease panels',
        },
        {
            spimage: '/assets/images/ps204.svg',
            psheadingsec2: 'Practitioner Support',
            psparasec2: 'Co-managed case reviews and test selection guidance',
        },
        {
            spimage: '/assets/images/ps205.svg',
            psheadingsec2: 'Compliance',
            psparasec2: 'Full adherence to genomic data privacy laws',
        },
    ]
    return (
        <div>
            <div className='flex justify-center'>
                <h2 className='aboutus-text-gradient uppercase fs-1 text-center text-base/8 py-2 fw-semibold'>Our Partner Solutions Include</h2>
            </div>
            <div className='content-view flex flex-wrap justify-center gap-10' style={{ backgroundImage: 'url("/assets/images/psec2bg.svg")' }}>
                {partnersec2.map((item, index) => (
                    <div key={index} className='lg:w-[25%] bg-white rounded-2xl text-black text-center overflow-hidden'>
                        <div className='overflow-hidden group'>
                            <img src={`${item.spimage}`} className='group-hover:scale-105 duration-500'></img>
                        </div>
                        <div className='p-4'>
                            <p className='mb-0 font-semibold text-lg mb-2'>{item.psheadingsec2}</p>
                            <p className='mb-0'>{item.psparasec2}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
