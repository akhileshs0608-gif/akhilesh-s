import React from 'react';
import Header from '../../../Components/Layout/Header';
import Footer2 from '../../../Components/Layout/Footer2';
import { useNavigate } from "react-router-dom";

const BookDnaKit = () => {

  const navigate = useNavigate();


  return (

    <div>
      <Header />
      <div className="min-h-screen relative overflow-hidden bg-cover bg-center " style={{ backgroundImage: "url(/assets/images/dnatestbg.svg)" }}>


        <div className="relative sm:h-screen z-10 flex justify-center items-center p-[20px]">

          <div className='max-w-xl w-full p-[1px] rounded-3xl bg-gradient-to-b from-[#48B0E4] via-[#0C4E91] to-[#EE3239] '>
            <div className="w-full bg-[#def0fa] backdrop-blur-lg rounded-3xl shadow-2xl p-8  border border-white/30">
              <div className=" mb-6">
                <p className=" md:text-2xl text-xl font-medium text-[#434A54] mb-2">
                  Register your{' '}
                  <span className="bg-gradient-to-r from-[#0C4E91] via-[#48B0E4] to-[#E42E3B] bg-clip-text text-transparent font-semibold ">
                    BEYOND HORIZON DNA
                  </span>{' '}
                </p>
                <p className=" text-xl text-left font-semibold text-[#434A54] ">Test Kit</p>
              </div>

              <div className="mb-6 text-black/80 ">
                <p className=" text-sm leading-relaxed mb-4">
                  Congratulations! You're one step closer to unlocking valuable insights into your health with the{' '}
                  <span className=" font-semibold ">BEYOND HORIZON DNA</span> Health DNA Test Kit-
                </p>

                <p className="font-semibold text-black/60 mb-2 text-xl ">Get Your Kit Today</p>
                <p className=" text-black text-sm leading-relaxed">
                  Explore Your Genetic Data And Take Control Of Your Wellness Journey.
                </p>
              </div>

              <div className=" w-full md:w-[80%] mx-auto text-center rounded-full bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] ">
                <button onClick={() => { navigate('/health-packages') }} className=" text-white font-semibold py-2 px-8 rounded-full  ">
                  SHOP NOW
                </button>
              </div>


            </div>
          </div>
        </div>

        <div className="absolute top-1/2 left-0 w-32 h-32 bg-gradient-to-r from-blue-200 to-transparent rounded-full opacity-20 blur-xl"></div>
        <div className="absolute bottom-1/4 right-0 w-40 h-40 bg-gradient-to-l from-purple-200 to-transparent rounded-full opacity-15 blur-2xl"></div>
      </div>
      <Footer2 />
    </div>
  );
};

export default BookDnaKit;