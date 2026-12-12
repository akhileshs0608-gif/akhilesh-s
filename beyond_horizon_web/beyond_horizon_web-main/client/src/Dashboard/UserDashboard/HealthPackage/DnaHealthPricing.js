import { faArrowLeft, faCheckCircle, faXmarkCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { iconClasses } from '@mui/material';
import axios from 'axios';
import { SERVER_URL } from '../../../config/config';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../context/CartContext';

const DnaHealthPricing = () => {
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setLoadingId] = useState(null);
  const [isInCart, setisInCart] = useState(false);
  const { setCartCount } = useCart();
  const navigate = useNavigate();
  const plans = [
    {
      id: 12,
      name: 'Basic DNA Test',
      subtitle: 'Laying the Foundation for Personalized Health & Wellness',
      price: 'AED 2000',
      package_name: "Man/Woman Health Package",
      originalPrice: null,
      borderColor: '#5CB2FE',
      iconColor: '#5CB2FE',
      bestValue: false,
      features: [
        'Direct Consultation with Our Medical Team',
        'Full Genome Analysis (26,600 Genes)',
        'Essential Insights: Genetic Pathways & Biological Age Assessment',
        'Men/Women Reproductive Health Panel',
        '1 Geneticist & Nutritionist Consultation',
        'Curated Nutrigenomics Diet Plan',
        'Personalized Supplements Formulation Guide',
        'Claim My Health Blueprint'
      ]
    },
    {
      id: 2,
      package_name: "Full Metabolic Pathways",
      name: 'Standard DNA Test',
      subtitle: 'Mastering Your Functional and Metabolic Code',
      price: 'AED 3000',
      originalPrice: null,
      borderColor: '#5CB2FE',
      iconColor: '#112E64',
      bestValue: false,
      features: [
        'Interpretation Led by the Chief Geneticist',
        'Full Genome Analysis (26,600 Genes)',
        'Deep Metabolic Pathway Analysis',
        'Specialized Men/Women/Kid Health & Nutrition Panels',
        '2 Geneticist & 2 Nutritionist Consultations',
        'Advanced Nutrigenomics Action Plan',
        'Personalized Supplements Formulation Guide',
        'Activate My Metabolic Strategy'
      ]
    },
    {
      id: 1,
      package_name: "Longevity Package",
      name: 'Advanced DNA Test',
      subtitle: 'Ultimate 360° Health Optimization & Ascent Oversight',
      price: 'AED 4000',
      originalPrice: 'AED 8800',
      borderColor: '#B80101',
      iconColor: '#B80101',
      bestValue: true,
      features: [
        'Exclusive Interpretation with the Chief Geneticist',
        'Comprehensive Genetic Data, Pathways, and Biological Age',
        'ALL 7 Signature Panels Included: Metabolic, Nutrition, Fitness, Beauty, Sleep, Men/Women Health, and the Essential Disease Panel',
        'Quarterly Geneticist Consultations for 1 Year',
        'Exclusive Weekly Follow-ups for 1 Year (52 Sessions of Dedicated Oversight)',
        'Definitive Nutrigenomics Action Plan',
        'Personalized Supplements Formulation Guide',
        'Unlock My Longevity Masterplan'
      ]
    }
  ];
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCartItems();
  }, []);

  const fetchCartItems = async () => {

    if (!token) return;

    try {
      const res = await axios.get(`${SERVER_URL}/api/user/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCartItems(res.data); // contains array of category_ids
      setCartCount(res.data.length);
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  };

  // 🔹 Handle add/remove from cart
  const handleCartAction = async (plan) => {

    if (!token) {
      toast.error("Please log in first!");
      return;
    }

    const isInCart = cartItems.includes(plan.id);
    const endpoint = isInCart ? "/api/user/cart/remove" : "/api/user/cart/add";
    const action = isInCart ? "removed" : "added";

    try {
      setLoadingId(plan.id);
      await axios.post(
        `${SERVER_URL}${endpoint}`,
        { category_id: plan.id, amount: plan.price.replace("AED ", "") },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchCartItems(); // refresh cart state
      toast.success(`Package ${action} successfully.`);
    } catch (error) {
      console.error("Cart action error:", error);
      toast.error(error.response?.data?.error || "Something went wrong");
    } finally {
      setLoadingId(null);
    }
  };

  const highlightText = (text) => {
    const parts = text.split(/(\(.*?\)|ALL 7 Signature Panels Included:|Quarterly|Exclusive Weekly Follow-ups for 1 Year|52 Sessions of Dedicated Oversight|1 Year)/g);

    return parts.map((part, i) => {
      if (part.match(/\(.*?\)/) ||
        part === 'ALL 7 Signature Panels Included:' ||
        part === 'Quarterly' ||
        part === 'Exclusive Weekly Follow-ups for 1 Year' ||
        part === '52 Sessions of Dedicated Oversight' ||
        part === '1 Year') {
        return <span key={i} className="font-bold">{part}</span>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const features = [
    { label: 'Price (AED)', basic: '2000', standard: '3000', advanced: '4000 (AED 8800)' },
    { label: 'Analysis Scope', basic: 'Essential', standard: 'Focused Advanced', advanced: '360° Full Genomic Analysis' },
    { label: 'DNA Analysis (26,600 Genes)', basic: 'check', standard: 'check', advanced: 'check', subLabel: 'Full Analysis' },
    { label: 'Interpretation', basic: 'Medical Team', standard: 'Chief Geneticist', advanced: 'Chief Geneticist' },
    { label: 'Genetic Pathways', basic: 'check', standard: 'check', advanced: 'check' },
    { label: 'Biological Age', basic: 'check', standard: 'cross', advanced: 'check' },
    { label: 'Full Metabolic Pathway', basic: 'cross', standard: 'check', advanced: 'check' },
    { label: 'Men/Women Health Panel', basic: 'check', standard: 'check', advanced: 'check' },
    { label: 'Nutrition Panel', basic: 'cross', standard: 'check', advanced: 'check' },
    { label: 'Fitness Panel', basic: 'cross', standard: 'cross', advanced: 'check' },
    { label: 'Beauty Panel', basic: 'cross', standard: 'cross', advanced: 'check' },
    { label: 'Sleep Panel', basic: 'cross', standard: 'cross', advanced: 'check' },
    { label: 'Essential Disease Panel', basic: 'cross', standard: 'cross', advanced: 'check' },
    { label: 'Geneticist Consultation', basic: '1 Session', standard: '2 Sessions', advanced: 'Annual Quarterly' },
    { label: 'Nutritionist Consultation', basic: '1 Session', standard: '2 Sessions', advanced: 'Quarterly (For 1 Year)' },
    { label: 'Nutrigenomist Follow-up Call', basic: 'One-Time', standard: 'Monthly', advanced: 'Weekly (For 1 Year)' },
    { label: 'Personalized Nutrigenomics Plan', basic: 'check', standard: 'check', advanced: 'check' },
    { label: 'Personalized Supplements Formula', basic: 'check', standard: 'check', advanced: 'check' },
    { label: 'Turnaround Time', basic: '4 Weeks', standard: '4 Weeks', advanced: '4 Weeks' }
  ];

  const renderCell = (value) => {
    if (value === 'check') {
      return <i className="fas fa-check-circle text-green-500 text-xl"></i>;
    } else if (value === 'cross') {
      return <i className="fas fa-times-circle text-red-500 text-xl"></i>;
    }
    return <span className="text-gray-800 text-sm">{value}</span>;
  };



  return (
    <div className="container bg-white relative py-5">

      <div className=" text-black font-poppins ">
        <button
          // onClick={() => BackToShopNow()}
          className="absolute top-3 left-4 flex items-center text-black hover:text-gray-200 z-10"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2 text-sm" />
          <span className="hidden md:inline text-sm font-medium">Back</span>
        </button>

        <div className="w-full mx-auto">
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


          <div className="text-center mb-12">
            <p className="text-[#0C4E91] font-semibold text-xl md:text-3xl mb-2">
              Start your Personalized DNA Health & Wellness Journey
            </p>
            <p className=" text-xl font-medium">
              Prevention. Precision. Personalization
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan, index) => (
              <div key={index} className="flex">
                <div
                  className={` bg-[#D9D9D94D] border-[${plan.borderColor}] border-[3px] rounded-2xl px-2 py-3 bg-white relative transition-transform duration-300 hover:-translate-y-2 flex flex-col w-full shadow-md flex flex-col justify-between overflow-hidden `}
                >

                  {plan.bestValue && (
                    <div className=" absolute top-3 -right-6 text-center bg-[#B80101] text-white px-4 py-1 font-bold text-xs transform rotate-[35deg]">
                      Best Value
                    </div>
                  )}

                  <div>
                    <p className=" font-semibold text-2xl text-center mb-2 mt-3">
                      {plan.name}
                    </p>

                    <p className="text-[#999999] leading-4 italic text-[10px] text-center mb-6 ">
                      {plan.subtitle}
                    </p>

                    <div className="mb-3 text-center">
                      <span className=" font-bold text-3xl">
                        {plan.price}
                      </span>
                      {plan.originalPrice && (
                        <span className="text-[#9F9F9F] text-lg font-bold line-through ml-2">
                          {plan.originalPrice}
                        </span>
                      )}
                    </div>
                    <hr className=' w-[90%] mx-auto h-[3px] bg-[#999999] ' />

                    <ul className="mb-8 pl-0 mt-2 " style={{ paddingLeft: '0px' }}>
                      {plan.features.map((feature, featureIndex) => (
                        <li
                          key={featureIndex}
                          className={`flex items-start py-1 ${featureIndex !== plan.features.length - 1 ? 'border-b border-gray-100' : ''}`}
                        >
                          <i className={`fas fa-check-circle mr-3 mt-1 text-lg flex-shrink-0`} style={{ color: `${plan.iconColor}` }}></i>
                          <span className=" text-sm font-medium ">
                            {highlightText(feature)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    onClick={() => handleCartAction(plan)}
                    className={`cursor-pointer ${plan.name === "Basic DNA Test"
                        ? "bg-gradient-to-bl from-[#5CB2FE] to-[#0040AB]"
                        : plan.name === "Standard DNA Test"
                          ? "bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392]"
                          : "bg-gradient-to-bl from-[#DA0000] to-[#0062B9]"
                      } w-[80%] mx-auto text-center py-2.5 px-3 text-xl font-semibold rounded-xl text-white mt-10`}
                  >
                    {isLoading === plan.id
                      ? "Processing..."
                      : cartItems.includes(plan.id)
                        ? "Remove from Cart"
                        : "Book Now"}
                  </div>


                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14">
        <p className="text-black font-semibold text-3xl text-center mb-8">
          Comprehensive Feature Comparison Table
        </p>

        {/* <div className="overflow-x-auto shadow-lg rounded-lg mt-10">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="bg-gradient-to-b from-[#4A0000] to-[#7A0000] text-white font-bold text-base py-3 px-6 text-left rounded-tl-lg min-w-[200px]">
                Feature
              </th>
              <th className="bg-[#3B82F6] text-white py-3 px-6 min-w-[180px]">
                <div className="font-bold text-lg">Basic DNA Test</div>
                <div className="font-normal text-sm mt-1 opacity-90">Essential Health</div>
              </th>
              <th className="bg-[#1E40AF] text-white py-3 px-6 min-w-[180px]">
                <div className="font-bold text-lg">Standard DNA Test</div>
                <div className="font-normal text-sm mt-1 opacity-90">Metabolic Focus</div>
              </th>
              <th className="bg-gradient-to-b from-[#1E40AF] to-[#DC143C] text-white py-3 px-6 rounded-tr-lg min-w-[200px] border-l-4 border-r-4 border-t-4 border-[#DC143C]">
                <div className="font-bold text-lg">Advanced DNA Test</div>
                <div className="font-normal text-sm mt-1 opacity-90">Ultimate Longevity</div>
              </th>
            </tr>
          </thead>
          
          <tbody>
            {features.map((feature, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-[#FCE8E8]' : 'bg-white'}>
                <td className="py-3 px-6 text-gray-900 font-semibold text-sm">
                  {feature.label}
                </td>
                <td className="py-3 px-6 text-center">
                  {renderCell(feature.basic, feature.type)}
                </td>
                <td className="py-3 px-6 text-center">
                  {renderCell(feature.standard, feature.type)}
                </td>
                <td className={`py-3 px-6 text-center border-l-4 border-r-4 border-[#DC143C] ${index === features.length - 1 ? 'border-b-4 rounded-br-lg' : ''}`}>
                  {renderCell(feature.advanced, feature.type)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div> */}

        <div className="overflow-x-auto mt-10 grid lg:grid-cols-4 md:grid-cols-3 grid-cols-1 gap-[20px] ">
          <div className=''>
            <div className='flex  justify-center items-center bg-gradient-to-b from-[#B80101] to-[#520000] rounded-t-2xl h-24 px-3 '>
              <p className='text-lg text-center text-white mb-0 '>Feature</p>
            </div>
            <div className=' text-black bg-gradient-to-b from-[#B80101]/20 to-[#FFFFFF00] to-40% '>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Price (AED)</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Analysis Scope</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>DNA Analysis (26,600 Genes)</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Interpretation</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Genetic Pathways</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Biological Age</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Full Metabolic Pathway</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Men/Women Health Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Nutrition Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Fitness Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Beauty Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Sleep Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Essentional Disease Panel</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Geneticist Consultation</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Nutrigenomist Consultation</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Nutrigenomist Follow-up Call</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Personalized Nutrigenomics Plan</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Personalized Supplements Formula</p>
              </div>
              <div className=' py-1 h-16 flex justify-start items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Turnaround Time</p>
              </div>

            </div>
          </div>
          <div className=''>
            <div className='flex flex-col justify-center items-center bg-gradient-to-bl from-[#5CB2FE] to-[#0040AB] rounded-t-2xl text-white h-24 '>
              <p className='text-xl font-bold text-center mb-0 '>Basic DNA Test </p>
              <span className=' italic '>Essential Health</span>
            </div>
            <div className=' text-black bg-[#7C7C7C1A] text-center '>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>2000</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Essential</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '> <span className=' pr-3 '><FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' /></span>Full Analysis</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Medical Team</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '><FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' /></p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>1 Session</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>1 Session</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>One-Time</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>4 Weeks</p>
              </div>

            </div>
          </div>
          <div className=''>
            <div className='flex flex-col justify-center items-center bg-gradient-to-bl from-[#041536] via-[#112D63] to-[#1A4392] rounded-t-2xl text-white h-24 '>
              <p className='text-xl font-bold text-center mb-0 '>Standard DNA Test </p>
              <span className=' italic '>Metabolic Focus</span>
            </div>
            <div className=' text-black bg-[#7C7C7C1A] text-center '>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>3000</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Focused Advanced</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '> <span className=' pr-3 '><FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' /></span>Full Analysis</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Chief Geneticist</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '><FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' /></p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faXmarkCircle} className=' text-[#EE3239] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>2 Sessions</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>2 Sessions</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Monthly</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>4 Weeks</p>
              </div>

            </div>
          </div>
          <div className=''>
            <div className='flex flex-col justify-center items-center bg-gradient-to-bl from-[#DA0000] to-[#0062B9] rounded-t-2xl text-white h-24 '>
              <p className='text-xl font-bold text-center mb-0 '>Advanced DNA Test </p>
              <span className=' italic '>Ultimate Longevity</span>
            </div>
            <div className=' text-black bg-[#7C7C7C1A] text-center '>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '><p className='font-medium mb-0'>
                  4000 (<del className='text-gray-500'>AED 8809</del>)
                </p></p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>360-Degree Full Genomic Analysis</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '> <span className=' pr-3 '><FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' /></span>Full Analysis</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Chief Geneticist</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '><FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' /></p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Annual Quarterly</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Annual Quarterly</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>Weekly (for 1 Year)</p>
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <FontAwesomeIcon icon={faCheckCircle} className=' text-[#0DBC21] ' />
              </div>
              <div className=' py-1 h-16 flex justify-center items-center px-3 border-b border-[#00000040] '>
                <p className=' font-medium mb-0 '>4 Weeks</p>
              </div>

            </div>
          </div>
        </div>

        <div className="text-center mt-10">
          <p className=" italic mb-5">
            For more details about our Specialized Panels reach out to our team
          </p>
          <a
            href="https://wa.me/971543627222?text=Hi%20I%20want%20to%20know%20more%20about%20your%20panel%20details"
            target="_blank"
            rel="noopener noreferrer"
            className=" w-72 mx-auto bg-gradient-to-bl from-[#5CB2FE] to-[#0040AB] text-white font-bold text-lg py-2 px-5 cursor-pointer rounded-xl transition-colors duration-300 shadow-md">
            Explore Panels
          </a>
        </div>
      </div>
    </div>
  );
};

export default DnaHealthPricing;