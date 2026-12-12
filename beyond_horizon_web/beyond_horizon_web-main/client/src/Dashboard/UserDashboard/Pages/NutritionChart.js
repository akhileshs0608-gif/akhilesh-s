import React from 'react'
import DashboardLayout from '../DashboardLayout';

const NutritionChart = () => {

  const addOnPanels = [
    {
      title: "Nutrient-Rich Berry Smoothie",
      image: "/assets/images/mealplan.svg",
      alt: "Fitness and recovery",
      desc: "Blend of spinach, mixed berries, protein power, and almond milk."
    },
    {
      title: "Nutrient-Rich Berry Smoothie",
      image: "/assets/images/mealplan.svg",
      alt: "Women's health",
      desc: "Blend of spinach, mixed berries, protein power, and almond milk."
    },
    {
      title: "Nutrient-Rich Berry Smoothie",
      image: "/assets/images/mealplan.svg",
      alt: "Mental wellness",
      desc: "Blend of spinach, mixed berries, protein power, and almond milk."
    }
  ];


  return (
    <DashboardLayout>
    <div className=' pb-20 md:pb-10 mt-14 lg:mt-5 '>
         <div className=' text-black md:p-[20px] p-2 '>
         <p className="text-xl font-semibold mb-8">Consent Form</p>
         <div className=' w-full flex md:flex-row flex-col gap-3 '>
          <div className="md:w-[45%] bg-white rounded-md shadow-sm border p-4">
            <div className="flex flex-col items-center justify-center ">
              <div className="">
                <p className="font-semibold mb-3 ">Personalized nutrition plan based on DNA</p>
                <p className=' text-[#737171] font-medium  '>Download or print your personalized nutrition chart.</p>
                <div className="flex gap-3 ">
                  <div className=' bg-[#0D4A8D] rounded-lg text-sm px-2 md:px-8 py-2 text-white '>
                    <span className=' mr-3 '><i class="fa-solid fa-print"></i></span>
                    Print Chart
                  </div>
                  <div>
                  <div className=' bg-[#011632] rounded-lg text-white px-3 md:px-4 py-2 rounded-lg text-sm  transition-colors flex items-center space-x-2'>
                    <span>Download PDF</span>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z"/>
                    </svg>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="md:w-[45%] bg-white rounded-lg shadow-sm border p-4">
            <div className="flex flex-col items-center justify-center ">
              <div className="">
                <p className=" text-sm mb-2 leading-6"><span className='font-semibold'>Myth - </span>Genes are your destiny; you can't change outcomes.</p>
                 <p className=" text-sm mb-2"><span className='font-semibold'>Fact - </span>Genes provide predispositions, not certainties. </p>
                  <p className=" text-sm mb-2 leading-6 ">Diet and lifestyle can modify gene expression (epigenetics).</p>               
              </div>
            </div>
          </div>
          </div>
        
       <div className='md:mt-36 mt-14'>
        <p className=' font-medium text-lg '>Daily Meal Plan</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2  ">

          {addOnPanels.map((panel, index) => (
            <div key={index} className="bg-white shadow-md flex items-center gap-2 rounded-xl border overflow-hidden px-2">
              <div>
                <img src={panel.image} alt={panel.alt} className=" w-56 " />
              </div>
              
              <div className=" py-2 ">
                <p className=' text-[#737171] mb-1 text-sm '>Breakfast</p>
                <p className="text-sm font-semibold text-black mb-1 leading-tight">
                  {panel.title}
                </p>
                <p className='text-[11px] text-[#737171] mb-0 leading-tight my-2 '>{panel.desc}</p>
                 <p className=' text-[#0D4A8D] font-medium mt-1 mb-0 '>350 Kcal</p>
              </div>
            </div>
          ))}
        </div>
        </div>
      </div>
    </div>
    </DashboardLayout>
  )
}

export default NutritionChart