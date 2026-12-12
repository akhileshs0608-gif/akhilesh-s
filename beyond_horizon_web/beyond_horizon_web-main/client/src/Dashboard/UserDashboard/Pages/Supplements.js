import React from 'react'
import DashboardLayout from '../DashboardLayout'

const Supplements = () => {
  return (
    <DashboardLayout>
      <div className='p-[20px]'>
        <p className="text-xl font-semibold text-black mb-3">Supplements</p>
        <div className='w-full relative'>
          <img src='/assets/images/medpic.svg' className='w-full h-full ' />
          <div className='opacity-85 bg-gradient-to-r from-[#48AFE3] via-[#0A4E92] to-[#EE3238] w-full h-full absolute top-0 flex justify-center items-center'>
            <p className='text-3xl font-semibold text-white'>Coming Soon</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Supplements