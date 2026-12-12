import React from 'react'
import Header from '../Layout/Header'
import SideBar from '../Layout/Sidebar'

const Supplement = () => {
  return (
     <div className="d-flex flex-column vh-100">
          <Header />
          <div className="d-lg-flex view-content">
            <SideBar />
        <div className='Admin-content'>

      <div className='w-full min-h-screen overflow-y-auto p-[20px] bg-[#edf3ff]'>
        <p className="text-xl font-semibold text-black mb-3">Supplements</p>
        <div className='w-full relative'>
          <img src='/assets/images/Supply.svg' className='w-full h-full ' />
          <div className=' w-full h-full absolute top-0 flex justify-center items-center'>
            <p className=' md:text-3xl font-semibold text-white'>Coming Soon</p>
          </div>
        </div>
        </div>
      </div>
      </div>
      </div>
  )
}

export default Supplement