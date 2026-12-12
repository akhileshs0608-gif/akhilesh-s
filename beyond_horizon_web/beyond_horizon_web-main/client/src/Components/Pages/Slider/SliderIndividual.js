import React from 'react'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function SliderIndividual() {
    const settings = {
        dots: false,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: true,
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 3,
                },
            },
            {
                breakpoint: 992,
                settings: {
                    slidesToShow: 2,
                },
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 1,
                },
            },
        ],

    };
  return (
    <div>
        <Slider {...settings}>
             <div className='SLIDE-1 w-[100%]'>
                <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
                   <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
                   <div>
                   <div>
                       <img src='/assets/images/Group 1597883843.svg'></img>
                       </div>
                       <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                           <p className='text-center text-white uppercase text-2xl font-bold '>Brain Health Panel</p>
                           <p className='text-white italic text-xl px-2'>For cognitive clarity, emotional resilience & neurological support.</p>
                           <div className='flex flex-col gap-4'>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Endocrinology & Metabolic Disorders</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Sleep Disorders</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Mental Health & Addictions</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Autism Spectrum Disorder</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Cardiovascular & Autoimmune Influences</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutrition for brain optimisation</p>

                           </div>
                       </div> 
                       </div>
                   </div>
                   <div className='lg:w-[55%] '>
                     <img className='' src='/assets/images/Indi-1.svg'></img>
                   </div>
                </div>                       
             </div>   
             <div className='SLIDE-2 w-[100%]'>
                <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
                   <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
                   <div>
                   <div>
                       <img src='/assets/images/Group 1597883864.svg'></img>
                       </div>
                       <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                           <p className='text-center text-white uppercase text-2xl font-bold '>Gut Health Panel</p>
                           <p className='text-white italic text-xl px-2'>Decode your gut, the root of your health.</p>
                           <div className='flex flex-col gap-4'>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Endocrinology & Metabolic Disorders</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Gastrointestinal Function</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Thyroid & Autoimmune Diseases</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Inflammation Markers</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Microbiome Analysis</p>
                           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Behavioural and Nutritional Traits</p>

                           </div>
                       </div> 
                       </div>
                   </div>
                   <div className='lg:w-[55%] '>
                     <img className='' src='/assets/images/Indi-2.svg'></img>
                   </div>
                </div>                       
             </div>   
             <div className='SLIDE-3 w-[100%]'>
             <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
                <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
                <div>
                <div>
                    <img src='/assets/images/Group 1597883865.svg'></img>
                    </div>
                    <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                        <p className='text-center text-white uppercase text-2xl font-bold '>Beauty Panel</p>
                        <p className='text-white italic text-xl px-2'>Wellness that shows — from the inside out.</p>
                        <div className='flex flex-col gap-5'>
                        <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Skin & Hair Genetics</p>
                        <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Facial Harmonisation</p>
                        <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Sleep Health & Recovery</p>
                        <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutritional Markers</p>
                        <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Genetic Fitness Indicators</p>

                        </div>
                    </div> 
                    </div>
                </div>
                <div className='lg:w-[55%] '>
                  <img className='' src='/assets/images/Indi-3.svg'></img>
                </div>
             </div>                       
          </div>     
          <div className='SLIDE-4 w-[100%]'>
          <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
             <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
             <div>
             <div>
                 <img src='/assets/images/Group 1597883866.svg'></img>
                 </div>
                 <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                     <p className='text-center text-white uppercase text-2xl font-bold '>Diabetes Panel</p>
                     <p className='text-white italic text-xl px-2'>Precision nutrition and early risk detection for diabetes management.</p>
                     <div className='flex flex-col gap-5'>
                     <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Diabetes Risk Assessment</p>
                     <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutrition Genomics</p>
                     

                     </div>
                 </div> 
                 </div>
             </div>
             <div className='lg:w-[55%] '>
               <img className='' src='/assets/images/Indi-4.svg'></img>
             </div>
          </div>                       
       </div>      
       <div className='SLIDE-5 w-[100%]'>
          <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
             <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
             <div>
             <div>
                 <img src='/assets/images/Group 1597883867.svg'></img>
                 </div>
                 <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                     <p className='text-center text-white uppercase text-2xl font-bold '>Micro Metabolic Pathways Panel</p>
                     <p className='text-white italic text-xl px-2'>Zoom into metabolic nuances for targeted interventions.</p>
                     <div className='flex flex-col gap-5'>
                     <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Fatty Liver</p>
                     <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Peri/Postmenopausal Transitions</p>
                     
                     <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Cholesterol & Fatty Acid Regulation</p>

                     </div>
                 </div> 
                 </div>
             </div>
             <div className='lg:w-[55%] '>
               <img className='' src='/assets/images/Indi-5.svg'></img>
             </div>
          </div>                       
       </div>   
       <div className='SLIDE-6 w-[100%]'>
       <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
          <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
          <div>
          <div>
              <img src='/assets/images/Group 1597883868.svg'></img>
              </div>
              <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
                  <p className='text-center text-white uppercase text-2xl font-bold '>Sports Health Panel</p>
                  <p className='text-white italic text-xl px-2'>Train smarter. Recover better. Perform longer.</p>
                  <div className='flex flex-col gap-5'>
                  <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Sports & Genetic Fitness Traits</p>
                  <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Mental Resilience</p>
                  
                  <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutrition Optimization</p>
                  <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Microbiome & Recovery</p>

                  </div>
              </div> 
              </div>
          </div>
          <div className='lg:w-[55%] '>
            <img className='' src='/assets/images/Indi-6.svg'></img>
          </div>
       </div>                       
    </div> 
    <div className='SLIDE-7 w-[100%]'>
    <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
       <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
       <div>
       <div>
           <img src='/assets/images/Group 1597883869.svg'></img>
           </div>
           <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
               <p className='text-center text-white uppercase text-2xl font-bold '>Longevity Panel</p>
               <p className='text-white italic text-xl px-2'>Plan for a longer, healthier life with science on your side.</p>
               <div className='flex flex-col gap-3'>
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Complete Metabolic Pathway</p>
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Men’s/Women’s Health</p>
               
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutrition & Fitness</p>
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Beauty: Skin, Hair, Facial Analysis</p>
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Sleep Optimization</p>
               <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;One Disease Panel (custom based on your current concern: diabetes, fatty liver, or cardiovascular)</p>

               </div>
           </div> 
           </div>
       </div>
       <div className='lg:w-[55%] '>
         <img className='' src='/assets/images/Indi-7.svg'></img>
       </div>
    </div>                       
 </div> 
 <div className='SLIDE-8 w-[100%]'>
 <div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
    <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
    <div>
    <div>
        <img src='/assets/images/Group 1597883870.svg'></img>
        </div>
        <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
            <p className='text-center text-white uppercase text-2xl font-bold '>Full Metabolic Pathway Panel</p>
            <p className='text-white italic text-xl px-2'>A holistic view of your body’s internal workings.</p>
            <div className='flex flex-col gap-5'>
            <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Metabolic Pathway Mapping</p>
            <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Men’s/Women’s Health</p>
            
            <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Nutrigenomics</p>

            </div>
        </div> 
        </div>
    </div>
    <div className='lg:w-[55%] '>
      <img className='' src='/assets/images/Indi-8.svg'></img>
    </div>
 </div>                       
</div> 
<div className='SLIDE-9 w-[100%]'>
<div className='flex flex-col-reverse  lg:flex-row justify-between gap-3 px-5'>
   <div className='lg:w-[45%] py-2 px-2 bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-xl flex justify-center'>
   <div>
   <div>
       <img src='/assets/images/Group 1597883871.svg'></img>
       </div>
       <div className='w-[90%] rounded-xl bg-[#001C39]/30 py-8 mt-2'>
           <p className='text-center text-white uppercase text-2xl font-bold '>Kids Health Panel</p>
           <p className='text-white italic text-xl px-2'>Foundational genetics for growing minds and bodies.</p>
           <div className='flex flex-col gap-5'>
           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Pediatric Wellness</p>
           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Functional Nutrition</p>
           
           <p className='flex justify-start text-white gap-2 px-3'><img src='/assets/images/hugeicons_tick-01.svg'></img>&nbsp;Whole Metabolic Pathway for Children</p>

           </div>
       </div> 
       </div>
   </div>
   <div className='lg:w-[55%] '>
     <img className='' src='/assets/images/Indi-9.svg'></img>
   </div>
</div>                       
</div> 
                  </Slider>
    </div>
  )
}
