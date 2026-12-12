import React, { useState } from 'react'
import PaymentSuccess from './PaymentSuccess';

const Payment = () => {

  const [paymentselected, setPaymentSelected] = useState('Fiat');
  const [paymentsuccess, setPaymentSuccess] = useState(false);


  return (
    <div className=' bg-[#edf3ff] text-black min-h-screen w-full absolute top-0 z-40 p-[25px] '>
      <p className=' font-medium '>Book DNA Test</p>
      <div className=' w-[100%] md:w-[85%] mx-auto mt-10'>
         <div className=' flex  gap-3 '>
           <div className=' w-1/2 text-sm '>
           <input type='text' readOnly className='bg-white px-3 py-2 border-[1px] border-[#44A9DE] rounded text-sm font-medium uppercase w-full focus:outline-none' value="Fitness & Recovery Panel" />
           </div>
            <div className=' w-1/2 text-sm '>
           <input type='text' readOnly className='bg-white px-3 py-2 border-[1px] border-[#44A9DE] rounded text-sm font-medium placeholder:text-black w-full focus:outline-none' placeholder=' VAT ' />
           </div>
         </div>

          <div className=' w-full mt-10 text-sm '>
           <input type='text' className='bg-white px-3 py-2 border-[1px] border-[#44A9DE] rounded text-sm font-medium placeholder:text-black w-full focus:outline-none' placeholder=' VAT ' />
           </div>

           <div className=' flex  gap-3 mt-10 '>
           <div className=' w-1/2 text-sm '>
           <select className='bg-white px-3 py-2 border-[1px] border-[#44A9DE] rounded text-sm font-medium uppercase w-full focus:outline-none' >
             <option>Date</option>
             <option>1 Aug 2025</option>
             <option>2 Aug 2025</option>
           </select>
           </div>
            <div className=' w-1/2 text-sm relative '>
           <input type='text' className='bg-white px-3 py-2 border-[1px] border-[#44A9DE] rounded text-sm font-medium placeholder:text-black w-full focus:outline-none' placeholder=' Coupon Code ' />
           <span className=' text-[#9C9C9C] text-xs absolute right-3 top-3 '>(Optional)</span>
           </div>
         </div>

         <div className='mt-10'>
          <p className=' font-medium '>Payment Options</p>
          <div className=' flex items-center gap-20 mt-3 '>
            <div className=' flex items-center gap-3 '>
              <div onClick={() => setPaymentSelected('Fiat')} className={` cursor-pointer  rounded-full w-4 h-4 ${paymentselected === 'Fiat' ? 'bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] ' : 'border-[3px] border-[#3693CA]'} `}/>
               <p className='mb-0 text-sm font-medium '>Fiat</p>
            </div>
            <div className=' flex items-center gap-3 '>
              <div onClick={() => setPaymentSelected('Crypto')} className={` cursor-pointer  rounded-full w-4 h-4 ${paymentselected === 'Crypto' ? 'bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] ' : 'border-[3px] border-[#3693CA]'} `}/>
               <p className='mb-0 text-sm font-medium '>Crypto</p>
            </div>
          </div>

          <div className=' w-[40%] flex items-center gap-5 text-sm mt-[35px] '>
           <select className='w-1/2 opacity-40 bg-white px-2 py-1.5 border-[1px] border-[#44A9DE] rounded text-sm font-medium uppercase w-full focus:outline-none' >
             <option>Stripe</option>
           </select>
            <select className='w-1/2 bg-white px-2 py-1.5 border-[1px] border-[#44A9DE] rounded text-sm font-medium uppercase w-full focus:outline-none' >
             <option>Pallapay</option>
           </select>
           </div>
         </div>

         <div onClick={() => setPaymentSuccess(true)} className=' mt-[35px] cursor-pointer bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl px-10 py-2 '>
                 <p className=' uppercase mb-0 font-medium text-white font-semibold text-center '>PAY securely</p>
         </div>

         {paymentsuccess && 
         <div className=' fixed inset-0 backdrop-blur w-full h-screen flex justify-center items-center z-50 '>
            <div className=' w-full max-w-md mx-auto '>
              <PaymentSuccess setPaymentSuccess={setPaymentSuccess}/>
            </div>
         </div>
          }

      </div>
    </div>
  )
}

export default Payment