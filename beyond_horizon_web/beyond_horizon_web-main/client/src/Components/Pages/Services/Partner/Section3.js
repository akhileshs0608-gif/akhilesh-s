import React from 'react'

export default function Section3() {
    const ausec3 = [
        {
            auiconimg: 'ausec301.svg',
            sec3para: 'Expand your service offerings'
        },
        {
            auiconimg: 'ausec302.svg',
            sec3para: 'Enhance patient outcomes'
        }, {
            auiconimg: 'ausec303.svg',
            sec3para: 'Stay competitive with next-gen health solutions'
        },
    ]
    return (
        <div className='sec3-partner-content-view text-black'>
            <div className='flex justify-center'>
                <h2 className='aboutus-text-gradient uppercase fs-1 text-center text-base/8 py-2 fw-semibold'>Why Partner With Us?</h2>
            </div>
            <div className='flex flex-col lg:flex-row items-center gap-10 mt-10'>
                <div className='w-[100%] lg:w-[55%]'>
                    <img src='/assets/images/psec4hero.svg'></img>
                </div>
                <div className='w-[100%] lg:w-[45%] flex flex-col gap-3'>
                    {ausec3.map((item, index) => (
                        <div key={index} className='p-[2px] shadow-md shadow-black/25 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl hover:-translate-y-3 duration-500'>
                            <div className='flex flex-col lg:flex-row items-center justify-start gap-4 bg-white rounded-xl px-6 py-3'>
                                <img src={`/assets/images/${item.auiconimg}`}></img>
                                <p className='mb-0 lg:text-lg font-medium'>{item.sec3para}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
