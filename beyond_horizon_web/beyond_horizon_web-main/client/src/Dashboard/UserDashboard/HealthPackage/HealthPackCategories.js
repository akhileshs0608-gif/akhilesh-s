import React from 'react';
import Header from '../../../Components/Layout/Header';
import Footer2 from '../../../Components/Layout/Footer2';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCartShopping, faCheck, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { HeartPulse, ShieldCheck, Stethoscope } from "lucide-react";
const HealthPackCategories = ({ handleCatogoryDetails, BackToShopNow }) => {
  const navigate = useNavigate();
   const icons = [HeartPulse, ShieldCheck, Stethoscope];

  const healthPackages = [
    {
      id: 1,
      name: "Longevity Package",
      image: "/assets/images/HealthPacks/2.svg",
    },
    {
      id: 2,
      name: "Full Metabolic Pathways",
      image: "/assets/images/HealthPacks/1.svg",
    },
    {
      id: 12,
      name: "Man/Woman Health Package",
      image: "/assets/images/HealthPacks/3.svg",
    }
    // {
    //   id: 4,
    //   name: "Brain Health Package",
    //   image: "/assets/images/HealthPacks/4.svg",
    // },
    // {
    //   id: 5,
    //   name: "Beauty Package",
    //   image: "/assets/images/HealthPacks/5.svg",
    // },
    // {
    //   id: 6,
    //   name: "Corporate Basic Health Package",
    //   image: "/assets/images/HealthPacks/6.svg",
    // },
    // {
    //   id: 7,
    //   name: "Corporate Health Package",
    //   image: "/assets/images/HealthPacks/7.svg",
    // },
    // {
    //   id: 8,
    //   name: "Corporate Premium Health Package",
    //   image: "/assets/images/HealthPacks/8.svg",
    // },
    // {
    //   id: 9,
    //   name: "Diabetes Package",
    //   image: "/assets/images/HealthPacks/9.svg",
    // },
    // {
    //   id: 10,
    //   name: "Micro Metabolic Pathways",
    //   image: "/assets/images/HealthPacks/10.svg",
    // },
    // {
    //   id: 11,
    //   name: "Sports Health Package",
    //   image: "/assets/images/HealthPacks/11.svg",
    // }
  ];

  const encode = (text) => encodeURIComponent(btoa(text));


  const handleNavigate = (id, name) => {
    handleCatogoryDetails(id, name)

    // const encodedId = encode(id.toString());
    // const encodedName = encode(name);
    // navigate(`/health-package/${encodedId}/${encodedName}`);
  };


  return (
    <div>
      <div className="pt-15 min-h-screen p-6 text-black font-poppins relative">
        <button
          onClick={() => BackToShopNow()}
          className="absolute top-4 left-4 flex items-center text-black hover:text-gray-200 z-10"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          <span className="hidden md:inline">Back</span>
        </button>

        <div className="max-w-6xl mx-auto">
          <div className="rounded-2xl md:p-6 mb-8 flex md:flex-row flex-col items-center gap-12 ">
            <div className=" md:w-[40%] flex-shrink-0">
              <img
                src="/assets/images/health2.svg"
                alt="DNA Testing at Home"
                className=" object-cover rounded-lg"
              />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[#3C95C6] mb-2">
                <span className=' text-black font-semibold '>DNA Testing at Home</span> - Simple, Fast, and Accurate
              </div>
              <p className=" mb-0 text-4xl font-medium text-[#02111DCC] mb-3">
                Get Your DNA Test Delivered to Your Doorstep!
              </p>
              <p className=" mb-0 text-sm leading-relaxed">
                Experience the convenience and accuracy of Vyas Health DNA testing at home. Receive a simple, painless sample collection kit, complete the test at home, and get fast, accurate results without stepping into a clinic. Whether you're focused on Sports Performance, Longevity, or Whole Body Metabolic Health, Vyas Health brings the lab to your doorstep.
              </p>
            </div>
          </div>

          <p className=" mb-0 mt-5 text-3xl font-medium text-center text-gray-800 mb-8">
            Health Package Categories
          </p>

          <div className="w-full flex justify-center mt-16 mb-10 px-4">
      <div className="flex flex-wrap justify-center gap-8 max-w-5xl">
        {healthPackages.slice(0, 3).map((pack, index) => {
          const Icon = icons[index % icons.length];
          return (
            <div
              key={pack.id}
              onClick={() => handleNavigate(pack.id, pack.name)}
              className="cursor-pointer bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] rounded-2xl p-6 text-white text-center flex flex-col items-center w-60 hover:scale-105 transition-transform duration-300 shadow-lg"
            >
              <div className="bg-white/20 rounded-full p-4 mb-4">
                <Icon className="w-10 h-10 text-white" />
              </div>
              <img src={pack.image} alt={pack.name} className="w-16 h-16 mb-3 rounded-full border border-white/40" />
              <p className="text-base font-semibold">{pack.name}</p>
            </div>
          );
        })}
      </div>
    </div>

          <div className="md:w-[85%] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {/* {healthPackages.slice(3).map((pack) => (
              <div
                key={pack.id}
                className="bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px] rounded-2xl shadow-sm h-full cursor-pointer"
                onClick={() => handleNavigate(pack.id, pack.name)}
              >
                <div className="bg-white rounded-2xl p-6 text-center h-full">
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-20 h-20 mx-auto"
                  />
                  <p className="mb-0 text-sm mt-2">{pack.name}</p>
                </div>
              </div>
            ))} */}
          </div>

        </div>
        <div className="fixed bottom-6 right-6 flex flex-col items-center gap-3">

  {/* 🛒 Cart Button */}
  <div
    onClick={() => navigate("/user/cart-page")}
    className="cursor-pointer w-14 h-14 flex justify-center items-center rounded-full shadow-lg transition-colors text-white"
    style={{
      background:
        "radial-gradient(69.51% 69.51% at 50% 50%, #48B0E4 0%, #0C4E91 100%)",
    }}
  >
    <FontAwesomeIcon icon={faCartShopping} className="text-lg" />
  </div>

  {/* 💬 WhatsApp Details Link */}
  <a
    href="https://wa.me/971543627222?text=Hi%20I%20want%20to%20know%20more%20about%20your%20panel%20details"
    target="_blank"
    rel="noopener noreferrer"
    className="text-white text-sm font-medium px-4 py-2 rounded-full shadow-md text-center hover:opacity-90 transition"
    style={{
      background:
        "linear-gradient(to right, #48B0E4, #0C4E91, #EE3239)",
    }}
  >
    Get More Panel Details
  </a>
</div>

      </div>
    </div>
  );
};

export default HealthPackCategories;
