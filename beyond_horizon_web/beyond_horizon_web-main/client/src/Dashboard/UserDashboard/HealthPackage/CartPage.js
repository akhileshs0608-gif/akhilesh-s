import React, { useEffect, useState } from "react";
import axios from "axios";
import Header from "../../../Components/Layout/Header";
import Footer2 from "../../../Components/Layout/Footer2";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faTrash,
  faArrowLeft,
  faClock,
  faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../DashboardLayout";
import { useCart } from "../../../context/CartContext";

const CartPage = () => {
  const [cartData, setCartData] = useState([]);
  const [quoteStatus, setQuoteStatus] = useState(null);
  const [quoteText, setQuoteText] = useState(null);
const { setCartCount } = useCart();
  const navigate = useNavigate();
const plans = [
    {
      id:12,
      name: 'Basic DNA Test',
      subtitle: 'Laying the Foundation for Personalized Health & Wellness',
      price: 'AED 2000',
      package_name:"Man/Woman Health Package",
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
  const fetchCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to view your cart.');
      navigate('/login');
      return;
    }

    try {
      const res = await axios.get(`${SERVER_URL}/api/user/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(res.data);

      setCartData(res.data);
      setCartCount(res.data.length);
    } catch (err) {
      console.error("Failed to fetch Cart details : ", err)
      if (err?.response.status === 403) {
        navigate('/login')
      } else {
        toast.error('Failed to load cart.');
      }
    }

    try {
      const quoteRes = await axios.get(`${SERVER_URL}/api/user/active-quote`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (quoteRes.data.available) {
        setQuoteStatus(quoteRes.data.available);
        setQuoteText(quoteRes.data.status)
      }
    } catch (err) {
      console.error("Failed to fetch Quote details : ", err)
      if (err?.response.status === 403) {
        toast.error('Session Expired. Login again');
        navigate('/login')
      }
    }
  };

  const removeFromCart = async (categoryId) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${SERVER_URL}/api/user/cart/remove`, {
        category_id: categoryId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCart()
    } catch (err) {
      if (err?.response.status === 403) {
        navigate('/login')
      }
      toast.error('Failed to remove item.');
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const clearCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login first.');
      navigate('/login');
      return;
    }
    try {
      const response = await axios.post(`${SERVER_URL}/api/user/cart-clear`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.status === 200) {
        toast.success("Cart cleared.");
      }
      fetchCart();
    } catch (err) {
      console.error("Clear cart failed:", err);
      if (err?.response.status === 403) {
        navigate('/login')
      }
      toast.error("Failed to clear cart.");
    }
  };

  return (
    <DashboardLayout>
      <div className="">
        <div className="pt-5 max-w-6xl mx-auto px-4">
          
          <div className="pb-24">
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
    {cartData?.length === 0 && (
      <p className="text-center col-span-full">No items in cart.</p>
    )}

    {plans
      .filter(plan => cartData?.includes(plan.id)) // 👈 show only plans whose id (category_id) is in cart
      .map(plan => (
        <div
          key={plan.id}
          className="bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] p-[1.5px] rounded-lg shadow-md"
        >
          <div className="bg-white rounded-lg overflow-hidden p-3 flex flex-col h-full justify-between relative">
            <div className="mb-2">
              <div
                className="mb-2 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] p-3 relative bg-cover bg-center rounded-lg"
                style={{ backgroundImage: "url(/assets/images/HealthPacks/bg2.svg)" }}
              >
                <div className="bg-white/15 backdrop-blur border border-white/70 bg-opacity-20 rounded-lg p-4 flex items-center justify-center shadow-lg rounded-lg">
                  <img src="/assets/images/HealthPacks/mockup.svg" className="rounded-lg" alt="Package Mockup" />
                </div>
              </div>

              <p className="text-[#0C4E91] font-semibold text-lg mb-1">
                {plan.name}
              </p>
              <p className="text-sm text-gray-500 mb-1 italic">
                {plan.subtitle}
              </p>
            </div>

            <div className="space-y-1 text-sm">
              {plan.features.map((feature, idx) => (
                <p key={idx} className="flex items-start">
                  <FontAwesomeIcon icon={faCheck} className="text-[#FFCF00] mr-2" />
                  {feature}
                </p>
              ))}
            </div>

           
              <div className="w-[80%] mx-auto rounded-xl p-[1.5px] bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] cursor-pointer mt-2">
                <div
                  onClick={() => removeFromCart(plan.id)}
                  className="rounded-xl bg-white text-black text-sm px-4 py-2 overflow-hidden flex items-center justify-center transition cursor-pointer text-sm"
                >
                  <FontAwesomeIcon icon={faTrash} className="mr-2" />
                  Remove
                </div>
              </div>
           
          </div>
        </div>
      ))}
  </div>
</div>


{plans.filter(plan => cartData?.includes(plan.id)).length > 0 && (
  <div className="flex flex-col sm:flex-row gap-3 justify-end pb-5">
    <div
      className={`p-[2px] rounded-full bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239]
        ${quoteText !== "quoted" ? "opacity-60" : ""}`}
    >
      <div
        onClick={() =>  navigate("/OrderCheckout")}
        className={`w-full py-2.5 px-4 rounded-full font-medium transition-colors duration-200 text-sm sm:text-base
          ${
             "bg-white text-black cursor-pointer"
           }`}
      >
        Checkout to Payment
      </div>
    </div>
  </div>
)}



        </div>
      </div>
    </DashboardLayout>
  );
};

export default CartPage;
