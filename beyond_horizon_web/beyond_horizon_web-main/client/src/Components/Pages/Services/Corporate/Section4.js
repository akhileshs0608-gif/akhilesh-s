import React from 'react'

export default function Section4() {
    return (
        <div>
            <div className='py-6 px-10 bg-cover bg-center bg-no-repeat min-h-[250px] grid content-center gap-7' style={{ backgroundImage: 'url("/assets/images/csec4bg.svg")' }}>
                <div className='flex justify-center lg:w-auto'>
                    <h2 className='py-2 text-center corporate-text-gradient text-[40px]/10 fw-semibold uppercase mb-0'>What We Offer</h2>
                </div>
                <p className='text-center text-white text-xl mx-auto lg:w-[40%]' style={{ textAlign: 'justify' }}>We provide <strong className='capitalize'>70+ specialized DNA panels</strong> for leadership and team health, including:</p>
            </div>
            <div className='content-view text-black bg-gradient-to-br from-[#48B0E480] to-[#FFFFFF]'>
                <h3 className='fw-semibold text-center' style={{fontSize:'36px'}}>Corporate Wellness Panel</h3>
                <p className='mt-4 text-center'>Tailored for today's workforce and tomorrow’s leaders.</p>
                <div className='grid lg:grid-cols-3 gap-10 mt-5'>
                    <div className='p-1 rounded-2xl bg-gradient-to-bl from-[#48B0E4] via-white to-[#0C4E91] shadow-md shadow-[#00000040]'>
                        <div className='rounded-xl p-5 bg-white min-h-[350px] grid content-around'>
                            <img src='/assets/images/cs401.svg'></img>
                            <p className='text-xl font-medium mt-3'>Corporate Basic</p>
                            <ul style={{ listStyleType: 'disc' }}>
                                <li>Essential Corporate Panel (Male/Female)</li>
                            </ul>
                        </div>
                    </div>
                    <div className='p-1 rounded-2xl bg-gradient-to-bl from-[#48B0E4] via-white to-[#0C4E91] shadow-md shadow-[#00000040]'>
                        <div className='rounded-xl p-5 bg-white min-h-[350px] grid content-around'>
                            <img src='/assets/images/cs402.svg'></img>
                            <p className='text-xl font-medium mt-3'>Corporate Health</p>
                            <ul style={{ listStyleType: 'disc' }}>
                                <li>Corporate Panel +</li>
                                <li>Gender-Specific Health + Nutrition Focus</li>
                            </ul>
                        </div>
                    </div>
                    <div className='p-1 rounded-2xl bg-gradient-to-bl from-[#48B0E4] via-white to-[#0C4E91] shadow-md shadow-[#00000040]'>
                        <div className='rounded-xl p-5 bg-white min-h-[350px] grid content-around'>
                            <img src='/assets/images/cs403.svg'></img>
                            <p className='text-xl font-medium mt-3'>Corporate Premium</p>
                            <ul style={{ listStyleType: 'disc' }}>
                                <li>Corporate Panel +</li>
                                <li>Metabolic Pathway + Sleep + Fitness + Full Nutrition Optimization</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            <div className='flex flex-col lg:flex-row gap-10 items-center relative'>
                <div className='w-[100%] lg:w-[35%]'>
                    <img src='/assets/images/csec4hero.svg'></img>
                </div>
                <div className='w-[100%] lg:w-[65%] text-white font-medium lg:text-lg uppercase'>
                    <p className='font-semibold text-3xl'>What’s Included in Each Program?</p>
                    <p>Full DNA Sequencing (26,617 Genes | 40M+ markers)</p>
                    <p>1-on-1 Consultation with Genomic Specialists</p>
                    <p>Hyper-Personalized Health Plans</p>
                    <p>Ongoing Coaching Support (Monthly + Quarterly)</p>
                </div>
                <div className='radial-gradient-sec-4-corporate'></div>
            </div>
        </div>
    )
}
