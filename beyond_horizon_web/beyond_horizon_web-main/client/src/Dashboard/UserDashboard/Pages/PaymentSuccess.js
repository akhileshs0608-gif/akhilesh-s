import { faCheck, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'

const PaymentSuccess = ({setPaymentSuccess}) => {
  return (
    <div className=' w-[95%] mx-auto md:w-full h-full relative '>
      
      <div className=' w-full h-full flex flex-col justify-center items-center p-[10px] md:p-[25px] bg-cover bg-center rounded-2xl text-white bg-gradient-to-b from-[#44A9DE] to-[#0D4A8D] '>
         <div className=' absolute top-5 right-5 '>
          <button onClick={() => setPaymentSuccess(false)}>
            <FontAwesomeIcon icon={faXmark} className=' font-semibold text-white text-xl ' />
            </button>
         </div>
        <div className=' bg-[#25282E] rounded-full w-14 h-14 absolute -top-7 flex justify-center items-center '>
          <div className=' bg-[#41D195] rounded-full w-7 h-7 flex justify-center items-center  '>
            <FontAwesomeIcon icon={faCheck} className=' text-[#25282E] ' />
          </div>
        </div>
        <div className=' pt-10 text-center '>
          <p className='text-2xl font-semibold '>Payment Success!</p>
          <p className='text-sm '>Redirect to Thank You Page</p>
        </div>
        <hr className=' bg-white/15 w-full md:w-[95%] my-2 mx-auto '/>

        <div className='md:w-[95%] w-full mx-auto mt-3 pb-[20px] '>
          <div className='w-full flex gap-3 '>
             <div className='w-1/2 border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
             <p className=' mb-0 text-white/75 font-semibold '>Order Id</p>
             <p className='mb-0 md:text-base text-sm '>000085752257</p>
             </div>
              <div className='w-1/2 border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
             <p className=' mb-0 text-white/75 font-semibold '>Confirmation</p>
             <p className='mb-0 md:text-base text-sm '>25 Feb 2023, 13:22</p>
             </div>
          </div>
          <div className='w-full border-[1px] border-white/15 rounded-xl p-3 mt-3 min-h-32 '>
             <p className=' mb-0 text-white/75 font-semibold '>Appointment Details</p>
             </div>
        </div>

      </div>
      </div>
  )
}

export default PaymentSuccess

