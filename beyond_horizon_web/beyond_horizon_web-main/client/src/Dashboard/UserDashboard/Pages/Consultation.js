// import React, { useState } from 'react';
// import DashboardLayout from '../DashboardLayout';
// import GeneticistBooking from './GeneticistBooking';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faArrowLeftLong, faXmark } from '@fortawesome/free-solid-svg-icons';

// const Consultation = () => {

//   const [openBookConsultation, setOpenBookConsultation] = useState(false);

//   return (
//     <DashboardLayout>
//       <div className='w-full relative p-[20px] '>
//         {!openBookConsultation ? (
//           <div className="h-full ">
//             <p className="text-xl font-semibold text-black mb-3">Consultation</p>

//             <div className="bg-white rounded-2xl p-3 md:p-8 mb-8 max-w-3xl mx-auto">
//               <div className="text-center">
//                 <p className="text-3xl font-medium text-[#011632] mb-4">Geneticist</p>
//                 <p className="text-[#090909] mb-2">Welcome to Your Consultation Hub</p>
//                 <p className="text-[#3C4959] text-sm mb-8 leading-relaxed">
//                   Get expert guidance based on your DNA test results. Our health specialists are here to help you understand your reports, clarify recommendations, and guide your next steps.
//                 </p>
//                 <button onClick={() => setOpenBookConsultation(true)} className=" w-[90%] md:w-[70%] bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2 px-8 rounded-5 transition-all duration-300 transform hover:scale-105 text-sm ">
//                   BOOK A CONSULTATION
//                 </button>
//               </div>
//             </div>
//             {/* opacity-40 */}
//             <div className="bg-white rounded-2xl p-3 md:p-8 mb-8 max-w-3xl mx-auto"> 
//               <div className="text-center">
//                 <p className="text-3xl font-medium text-[#011632] mb-4">Nutritionist</p>
//                 <p className=" text-[#090909] mb-2">Welcome to Your Consultation Hub</p>
//                 <p className="text-[#3C4959] text-sm mb-8 leading-relaxed">
//                   Get expert guidance based on your DNA test results. Our health specialists are here to help you understand your reports, clarify recommendations, and guide your next steps.
//                 </p>
//                 <button className=" w-[90%] md:w-[70%] bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2 px-8 rounded-5 transition-all duration-300 transform hover:scale-105 text-sm ">
//                   BOOK A CONSULTATION
//                 </button>
//               </div>
//             </div>

//           </div>
//         ) : (
//           <div className='w-full'>
//             <button onClick={() => setOpenBookConsultation(false)}>
//               <FontAwesomeIcon icon={faXmark} className=' text-xl absolute top-1 sm:top-9 right-2 ' />
//             </button>
//             <GeneticistBooking />
//           </div>
//         )}
//       </div>
//     </DashboardLayout>
//   );
// };

// export default Consultation;



import React, { useState } from 'react';
import DashboardLayout from '../DashboardLayout';
import GeneticistBooking from './GeneticistBooking';
import NutritionistBooking from './NutritionistBooking'; // Assuming a similar component for Nutritionist
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

const Consultation = () => {
  const [openGeneticist, setOpenGeneticist] = useState(false);
  const [openNutritionist, setOpenNutritionist] = useState(false);
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className='w-full relative p-[20px] '>

        <div className="flex items-center">
          <button
            onClick={() => navigate('/user/ConsultationDashboard')}
            className="text-[#0C4E91] hover:text-blue-700 mr-6"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-xl" />
          </button>
          <p className="text-xl font-semibold mt-2 text-black ml-5">Consultation</p>
        </div>

        {!openGeneticist && !openNutritionist ? (
          <div className="h-full ">

            <div className="bg-white rounded-2xl p-3 md:p-8 mb-8 max-w-3xl mx-auto">
              <div className="text-center">
                <p className="text-3xl font-medium text-[#011632] mb-4">Geneticist</p>
                <p className="text-[#090909] mb-2">Welcome to Your Consultation Hub</p>
                <p className="text-[#3C4959] text-sm mb-8 leading-relaxed">
                  Get expert guidance based on your DNA test results. Our health specialists are here to help you understand your reports, clarify recommendations, and guide your next steps.
                </p>
                <button onClick={() => setOpenGeneticist(true)} className=" w-[90%] md:w-[70%] bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2 px-8 rounded-5 transition-all duration-300 transform hover:scale-105 text-sm ">
                  BOOK A CONSULTATION
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-3 md:p-8 mb-8 max-w-3xl mx-auto">
              <div className="text-center">
                <p className="text-3xl font-medium text-[#011632] mb-4">Nutritionist</p>
                <p className=" text-[#090909] mb-2">Welcome to Your Consultation Hub</p>
                <p className="text-[#3C4959] text-sm mb-8 leading-relaxed">
                  Get expert guidance based on your DNA test results. Our health specialists are here to help you understand your reports, clarify recommendations, and guide your next steps.
                </p>
                <button onClick={() => setOpenNutritionist(true)} className=" w-[90%] md:w-[70%] bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2 px-8 rounded-5 transition-all duration-300 transform hover:scale-105 text-sm ">
                  BOOK A CONSULTATION
                </button>
              </div>
            </div>
          </div>
        ) : openGeneticist ? (
          <div className='w-full'>
            <button onClick={() => setOpenGeneticist(false)}>
              <FontAwesomeIcon icon={faXmark} className=' text-xl absolute top-1 sm:top-9 right-2 ' />
            </button>
            <GeneticistBooking category="genetic" />
          </div>
        ) : (
          <div className='w-full'>
            <button onClick={() => setOpenNutritionist(false)}>
              <FontAwesomeIcon icon={faXmark} className=' text-xl absolute top-1 sm:top-9 right-2 ' />
            </button>
            <NutritionistBooking category="nutrition" />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Consultation;