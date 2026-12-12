import React, { useState } from 'react'
import DashboardLayout from '../../DashboardLayout'

export default function SelectMeetingtype() {
    return (

        <DashboardLayout>
            <div className='p-[20px]'>
                <button className='text-black fw-medium'><i className='fa-solid fa-arrow-left-long'></i> Back to Time Selection</button>
                <div className='mt-3 bg-white rounded-xl'>
                    <div className='flex flex-col-reverse md:flex-row justify-between items-center'>
                        <div className='ps-4 py-2'>
                            <p className='mb-0 text-xl text-black font-medium'>Select Meeting Preference</p>
                            <p className='mb-0 font-medium text-sm'>Choose how you’d like to meet with Dr. Wells</p>
                        </div>
                        <div className='flex text-white rounded-tr-xl rounded-bl-xl w-[100%] md:w-auto' style={{ background: 'linear-gradient(229.38deg, #5CB2FE 15.42%, #0040AB 83.74%)' }}>
                            <div className='w-28 rounded-tr-xl rounded-bl-xl overflow-hidden'>
                                <img src='https://img.freepik.com/free-photo/young-bearded-man-with-striped-shirt_273609-5677.jpg?w=740&q=80' className='w-full h-full object-cover'></img>
                            </div>
                            <div className='px-4 py-3 font-semibold'>
                                <p className='mb-0 text-2xl'>Dr. Wells</p>
                                <p className='mb-0'>Wellness & Lifestyle</p>
                            </div>
                        </div>
                    </div>
                    <div className='p-4'>
                        <p className='text-xl text-black font-semibold'>Meeting Type</p>
                        <div className='w-[100%] lg:w-[70%]'>
                            <div className='py-2 px-6 rounded-xl flex items-center gap-3' style={{border:'1px solid black'}}>
                                <div><input type='radio'  className='scale-[1.5] lg:scale-[2]'></input></div>
                                <div className='lg:px-4'><i class="fa-solid fa-video text-xl md:text-3xl text-blue-800"></i></div>
                                <div>
                                    <p className='text-xl font-medium mb-0 text-black'>Online Meeting</p>
                                    <p className='font-medium mb-0 '>Video call via your preferred platform</p>
                                </div>
                            </div>
                            <div className='mt-3 py-2 px-6 rounded-xl flex items-center gap-3' style={{border:'1px solid black'}}>
                                <div><input type='radio'  className='scale-[1.5] lg:scale-[2]'></input></div>
                                <div className='lg:px-4'><i class="fa-solid fa-location-dot text-xl md:text-3xl text-blue-800"></i></div>
                                <div>
                                    <p className='text-xl font-medium mb-0 text-black'>In-person Meeting</p>
                                    <p className='font-medium mb-0 '>Meet at consultant’s office</p>
                                </div>
                            </div>
                        </div>
                        <div className='flex justify-end'>
                            <button className='mt-3 px-4 py-2 rounded-4 text-white font-medium' style={{ background: 'linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)' }}>Continue</button>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>

    )
}
