import React from 'react'

export default function Section3() {
    const ausec3 = [
        {
            auiconimg: 'ausec301.svg',
            sec3para: 'Transforming global wellness through precision health.'
        },
        {
            auiconimg: 'ausec302.svg',
            sec3para: 'Democratizing access to personalised genetic insights.'
        }, {
            auiconimg: 'ausec303.svg',
            sec3para: 'Building a future where health is proactive, not reactive.'
        },
        {
            auiconimg: 'ausec304.svg',
            sec3para: 'Empowering individuals to take charge of their health destiny.'
        }
    ]
    return (
        <div className='content-view text-black'>
            <div className='flex justify-start'>
                <p className='fs-1 text-center capitalize text-base/12'>Discover how our<span className='aboutus-text-gradient py-2 font-semibold'> vision is shaping a new era of healthcare</span></p>
            </div>
            <div className='flex flex-col lg:flex-row items-center gap-10 mt-10'>
                <div className='w-[100%] lg:w-[50%]'>
                    <img src='/assets/images/au-sec3.svg'></img>
                </div>
                <div className='w-[100%] lg:w-[50%] flex flex-col gap-3'>
                    {ausec3.map((item, index) => (
                        <div key={index} className='p-[1px] shadow-md shadow-black/25 bg-gradient-to-r from-[#0C4E91] to-[#48B0E4] rounded-xl hover:-translate-y-3 duration-500'>
                            <div className='flex flex-col lg:flex-row items-center justify-center gap-4 bg-white rounded-xl px-6 py-3'>
                                <img src={`/assets/images/${item.auiconimg}`}></img>
                                <p className='mb-0 lg:text-lg' style={{ textShadow: '2px 2px 2px rgba(0,0,0,0.25)' }}>{item.sec3para}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
