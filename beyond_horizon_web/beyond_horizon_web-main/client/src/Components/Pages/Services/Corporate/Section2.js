import React from 'react'
import CountUp from 'react-countup'

export default function Section2() {
    return (
        <div className='content-view bg-gradient-to-r from-[#48B0E4]/10 to-[#0C4E91]/10'>
            <div className='flex flex-col lg:flex-row gap-10 items-center'>
                <div className='w-[100%] lg:w-[30%]'>
                    <div className='grid gap-4 text-center position-relative'>
                        <div>
                            <div className='d-flex justify-content-center mt-4'>
                                <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={26617} duration={10} /></p>
                            </div>
                            <p className='text-black mb-0 mt-2'>Genes Analyzed</p>
                        </div>
                        <div>
                            <div className='d-flex justify-content-center mt-4'>
                                <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={40} duration={10} />+ Million</p>
                            </div>
                            <p className='text-black mb-0 mt-2'>Genetic Markers</p>
                        </div>
                        <div>
                            <div className='d-flex justify-content-center mt-4'>
                                <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={5000} duration={10} />+</p>
                            </div>
                            <p className='text-black mb-0 mt-2'>Diseases Analyzed</p>
                        </div>
                        <div>
                            <div className='d-flex justify-content-center mt-4'>
                                <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={2.2} decimals={2} duration={10} />+ Million</p>
                            </div>
                            <p className='text-black mb-0 mt-2'>Tests Completed</p>
                        </div>
                    </div>
                </div>
                <div className='w-[100%] lg:w-[70%]'>
                    <div className='lg:flex lg:justify-end'>
                        <h2 className='inline py-2 corporate-text-gradient text-[40px]/10 fw-semibold uppercase mb-0'>UAE’s Advanced Genetics Company</h2>
                    </div>
                    <img src='/assets/images/csec2hero.svg' className='mt-6 mx-auto'></img>
                </div>
            </div>
        </div>
    )
}
