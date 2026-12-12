import { faArrowLeft, faCheck, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { SERVER_URL, STRIPE_PUBLIC_KEY } from '../../../config/config';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import CountryList from '../../../config/CountryCode.json';
import StateList from '../../../config/States.json';
import Header from '../../Layout/Header';
import { ethers } from 'ethers';
import { useAppKitProvider } from "@reown/appkit/react";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAppKitTheme } from "@reown/appkit/react";
import { bscTestnet, bsc } from "@reown/appkit/networks";
import { useAppKitNetwork } from "@reown/appkit/react";

const OrderCheckout = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quote, setQuote] = useState(null);
  const [quoteItems, setQuoteItems] = useState(null);
  const [packageDetails, setpackageDeatils] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subtotal, setSubtotal] = useState(0);
  const [tax, setTax] = useState(0);
  const [total, setTotal] = useState(0);
  const [filteredStates, setFilteredStates] = useState([]);
  const [shippingDetailsId, setShippingDetailsId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [popup, setPopup] = useState({ show: false, success: false, message: '', txDetails: null });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [walletLoading, setWalletLoading] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const token = localStorage.getItem('token');

  const { setThemeMode } = useAppKitTheme();
  setThemeMode("light");

  const { chainId, switchNetwork } = useAppKitNetwork()

  const { walletProvider } = useAppKitProvider("eip155");
  const { address, caipAddress, isConnected } = useAppKitAccount();
  const [showWalletPopup, setShowWalletPopup] = useState(false);
  const [bnbPrice, setBnbPrice] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [bnbAmount, setBnbAmount] = useState(null);   
  const [sessionId, setSessionId] = useState(null);   
  const [userBalance, setUserBalance] = useState(null);
  const [insufficientBalance, setInsufficientBalance] = useState(false);
  const recipientAddress = "0x8eE748576d927af1C4661Dd12adb4AA88E396CDA";
  const [couponCode, setCouponCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    country: '',
    countryCode: '+91',
    flatHouse: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    landmark: ''
  });

  const [formErrors, setFormErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    country: '',
    flatHouse: '',
    address: '',
    city: '',
    state: '',
    postalCode: ''
  });

  const validateInput = (name, value) => {
    if (!value || value.trim() === '') {
      return 'This field is required';
    }

    switch (name) {
      case 'firstName':
      case 'lastName':
        return /^[a-zA-Z\s-]{2,50}$/.test(value)
          ? ''
          : 'Must be 2-50 characters, letters, spaces, or hyphens only';
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? ''
          : 'Please enter a valid email address';
      case 'phoneNumber':
        return /^\d{8,15}$/.test(value)
          ? ''
          : 'Phone number must be 8-15 digits';
      case 'country':
        return value ? '' : 'Please select a country';
      case 'flatHouse':
        return /^[a-zA-Z0-9\s,\/-]{1,100}$/.test(value)
          ? ''
          : 'Invalid flat/house number';
      case 'address':
        return /^[a-zA-Z0-9\s,.-]{5,200}$/.test(value)
          ? ''
          : 'Address must be 5-200 characters';
      case 'city':
        return /^[a-zA-Z\s-]{2,100}$/.test(value)
          ? ''
          : 'City must be 2-100 characters, letters only';
      case 'state':
        return value ? '' : 'Please select a state';
      case 'postalCode':
        return /^[a-zA-Z0-9\s-]{3,10}$/.test(value)
          ? ''
          : 'Invalid postal code';
      default:
        return '';
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

 useEffect(() => {
  if (!packageDetails || packageDetails.length === 0) {
    setSubtotal(0);
    setTax(0);
    setTotal(0);
    return;
  }

  const sub = packageDetails.reduce((acc, cat) => {
    const price = parseFloat(cat.price.replace("AED ", "")) || 0;
    return acc + price;
  }, 0);

  const taxAmount = sub * 0.05; // 5% VAT
  const totalAmount = sub + taxAmount - discount;

  setSubtotal(sub);
  setTax(taxAmount);
  setTotal(totalAmount);
}, [packageDetails, discount]);


const plans = [
    {
      id:12,
      name: 'Basic DNA Test',
      subtitle: 'Laying the Foundation for Personalized Health & Wellness',
      price: 'AED 2000',
      package_name:"Man/Woman Health Package",
      originalPrice: "AED 3000",
      
    },
    {
       id: 2,
      package_name: "Full Metabolic Pathways",
      name: 'Standard DNA Test',
      subtitle: 'Mastering Your Functional and Metabolic Code',
      price: 'AED 3000',
      originalPrice: "AED 4000",
    },
    {
       id: 1,
      package_name: "Longevity Package",
      name: 'Advanced DNA Test',
      subtitle: 'Ultimate 360° Health Optimization & Ascent Oversight',
      price: 'AED 4000',
      originalPrice: 'AED 8809',
      
    }
  ];

  const fetchShippingDetails = async (quoteId) => {
    try {
      const response = await axios.get(`${SERVER_URL}/api/user/get-shipping-details?quoteId=${quoteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = response.data.data;
      if (response.data.success && data) {
        const filtered = StateList.filter(
          (state) => state.country_name === data.country
        );

        setFilteredStates(filtered);

        setFormData(prev => ({
          ...prev,
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          email: data.email || '',
          phoneNumber: data.phone_number || '',
          country: data.country || '',
          countryCode: data.country_code || '+91',
          flatHouse: data.flat_house || '',
          address: data.address || '',
          city: data.city || '',
          state: data.state || '',
          postalCode: data.postal_code || '',
          landmark: data.landmark || ''
        }));
      }
    } catch (err) {
      console.error("Error fetching shipping details:", err);
    }
  };

 const fetchQuote = async () => {
  const token = localStorage.getItem('token');
  if (!token) {
    toast.error('Please login first.');
    navigate('/login');
    return;
  }

  try {
    const response = await axios.get(`${SERVER_URL}/api/user/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 200) {
      const categoryIds = response.data; // e.g., [1, 2, 12]
      setQuoteItems(categoryIds);

      // Match plans by category ID
      const matchedPackages = plans.filter(plan =>
        categoryIds.includes(plan.id)
      );
      // console.log("Matched Packages: ", matchedPackages);

      setpackageDeatils(matchedPackages);

      if (response.data.coupon) {
        setCouponCode(response.data.coupon);
      }
    }
  } catch (error) {
    console.error('Error fetching quote:', error);
    if (error.response?.status === 403) {
      localStorage.removeItem('token');
      toast.error('Session expired. Please log in again.');
      navigate('/login');
    }
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  const query = new URLSearchParams(window.location.search);
  const id = query.get('session_id');
  setSessionId(id); // store in state
  // console.log("Session ID detected in URL:", id);
}, [location]);

useEffect(() => {
  const query = new URLSearchParams(window.location.search);
  const sessionId = query.get('session_id');
  const storedQuoteId = localStorage.getItem('quoteId');
  // console.log("Session ID or Quote ID changed:", sessionId, quote?.id,storedQuoteId);

  if (!sessionId || !storedQuoteId) return;

  const verifyPayment = async () => {
    try {
      setPaymentLoading(true);
      // console.log("Verifying payment for session:", sessionId);

      const response = await fetch(`${SERVER_URL}/api/user/payment/verify-session`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ sessionId }),
      });

      const data = await response.json();
      // console.log("Verify response:", data);

      if (data?.paymentIntent) {
        const paymentIntent = data.paymentIntent;

        if (paymentIntent.status === 'succeeded') {
          await fetch(`${SERVER_URL}/api/user/payment/save-transaction`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              quoteId: storedQuoteId,
              paymentIntentId: paymentIntent.id,
              amount: paymentIntent.amount / 100,
              currency: paymentIntent.currency,
              status: paymentIntent.status,
              provider: 'Stripe'
            })
          });

          setPopup({
            show: true,
            success: true,
            message: 'Payment successful! Thank you for your purchase.'
          });
localStorage.removeItem('quoteId');

          // clean URL
          window.history.replaceState({}, document.title, window.location.pathname);
        } else {
          setPopup({
            show: true,
            success: false,
            message: 'Payment failed or incomplete.'
          });
        }
      }
    } catch (error) {
      console.error('Failed to verify Stripe payment:', error);
      if (error?.response?.status === 403) navigate('/login');
      setPopup({
        show: true,
        success: false,
        message: 'Error verifying payment. Please try again.'
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  verifyPayment();
}, [sessionId, quote?.id]);



  const storeShippingInfo = async (shippingData) => {
    try {
      const response = await axios.post(`${SERVER_URL}/api/user/quote-shipping-details`, shippingData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200 || response.status === 201) {
        console.log("Shipping info stored:", response.data);
        setShippingDetailsId(response.data.id);
        setQuote(response.data.quoteId);
        localStorage.setItem('quoteId',response.data.quoteId.id);

        return { success: true, data: response.data };
      }
    } catch (error) {
      console.error('Error storing shipping info:', error);
      if (error.response?.status === 403) {
        localStorage.removeItem('token');
        toast.error('Session expired. Please log in again.');
        navigate('/login');
      } else {
        toast.error('Failed to save shipping information. Please try again.');
      }
      return { success: false, error: error.message };
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setFormErrors(prev => ({ ...prev, [field]: validateInput(field, value) }));
  };

  const handleCountryChange = (event) => {
    const selectedCountry = event.target.value;
    const selectedCountryData = CountryList.find(country => country.country_name === selectedCountry);

    const filtered = StateList.filter(
      (state) => state.country_name === selectedCountry
    );

    setFilteredStates(filtered);
    setFormData((prevFormData) => ({
      ...prevFormData,
      country: selectedCountry,
      countryCode: selectedCountryData ? selectedCountryData.country_code : '+91',
      state: ""
    }));
    setFormErrors(prev => ({
      ...prev,
      country: validateInput('country', selectedCountry),
      state: ''
    }));
  };

  const handleContinue = () => {
    const requiredFields = ['firstName', 'lastName', 'email', 'phoneNumber', 'country'];
    const errors = {};
    let isValid = true;

    requiredFields.forEach(field => {
      const error = validateInput(field, formData[field]);
      errors[field] = error;
      if (error) isValid = false;
    });

    setFormErrors(prev => ({ ...prev, ...errors }));

    if (!isValid) {
      return;
    }

    setCurrentStep(2);
  };

  const handleAddressContinue = () => {
    const requiredFields = ['flatHouse', 'address', 'city', 'state', 'postalCode'];
    const errors = {};
    let isValid = true;

    requiredFields.forEach(field => {
      const error = validateInput(field, formData[field]);
      errors[field] = error;
      if (error) isValid = false;
    });

    setFormErrors(prev => ({ ...prev, ...errors }));

    if (!isValid) {
      toast.error('Please fill in all required address fields correctly');
      return;
    }

    setCurrentStep(3);
  };

 const handleSubmit = async () => {
  setIsSubmitting(true);

  const requiredFields = [
    'firstName', 'lastName', 'email', 'phoneNumber', 'country',
    'flatHouse', 'address', 'city', 'state', 'postalCode'
  ];
  
  const errors = {};
  let isValid = true;

  requiredFields.forEach(field => {
    const error = validateInput(field, formData[field]);
    errors[field] = error;
    if (error) isValid = false;
  });

  setFormErrors(prev => ({ ...prev, ...errors }));

  if (!isValid) {
    setIsSubmitting(false);
    return;
  }

  try {
    const result = await storeShippingInfo(formData);
    if (result.success) {
      setCurrentStep(4);
    }
  } catch (error) {
    console.error('Error in handleSubmit:', error);
    toast.error('Something went wrong while submitting.');
  } finally {
    setIsSubmitting(false);
  }
};

 const handleApplyCoupon = async () => {
  if (!couponCode.trim()) {
    toast.error("Please enter a code");
    return;
  }

  setIsApplying(true);
  try {
    const res = await fetch(`${SERVER_URL}/api/user/apply-referral-or-coupon`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code: couponCode }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Invalid code");
    }

    // Ensure backend returns `discount_percent`
    const discount_percent = data.data?.discount_percent || 0;
    const discountAmount = (subtotal * discount_percent) / 100;

    setDiscount(discountAmount);
    toast.success(`Discount of ${discount_percent}% applied!`);
  } catch (err) {
    console.error("Error applying code:", err);
    toast.error(err.message || "Invalid Referral Code.");
  } finally {
    setIsApplying(false);
  }
};

  const handleStripeCheckout = async () => {
    setPaymentLoading(true);
    setPaymentError(null);
    // console.log("Initiating Stripe checkout for amount:", quote);
    try {
      const response = await fetch(`${SERVER_URL}/api/user/payment/create-checkout-session`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: Math.round(total * 100),
          currency: 'aed',
          quoteId: quote.id
        }),
      });

      const { sessionId } = await response.json();

      const stripe = await window.Stripe(STRIPE_PUBLIC_KEY);
      const { error } = await stripe.redirectToCheckout({ sessionId });

      if (error) {
        setPaymentError(error.message);
        setPaymentLoading(false);
      }
    } catch (err) {
      console.error("Error initiating Stripe checkout:", err);
      setPaymentError('An error occurred during Stripe payment initiation. Please try again.');
      setPaymentLoading(false);
    }
  };

const handleWalletCheckout = async () => {
  setWalletLoading(true);
  setPaymentError(null);

  try {
    // 1️⃣ Fetch BNB to USD price
    const priceRes = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd");
    const priceData = await priceRes.json();
    const bnbPriceInUsd = priceData?.binancecoin?.usd;
    if (!bnbPriceInUsd) throw new Error("Failed to fetch BNB price.");

    // 2️⃣ Fetch AED to USD rate (updated source)
    const currencyRes = await fetch("https://open.er-api.com/v6/latest/AED");
    const currencyData = await currencyRes.json();
    const aedToUsdRate = currencyData?.rates?.USD;
    if (!aedToUsdRate) throw new Error("Failed to fetch AED to USD conversion rate.");

    // 3️⃣ Convert AED → USD → BNB
    const totalInUsd = total * aedToUsdRate;
    const amountInBnb = totalInUsd / bnbPriceInUsd;

    setBnbPrice(bnbPriceInUsd);
    setBnbAmount(amountInBnb);
    setShowWalletPopup(true);
  } catch (err) {
    console.error("Wallet checkout error:", err);
    setPaymentError(err.message || "Failed to prepare wallet payment.");
  } finally {
    setWalletLoading(false);
  }
};



  useEffect(() => {
    if (isConnected && showWalletPopup && walletProvider && address && bnbAmount) {
      const fetchBalance = async () => {
        try {
          const provider = new ethers.BrowserProvider(walletProvider);
          const balance = await provider.getBalance(address);
          const balanceInBnb = parseFloat(ethers.formatEther(balance));
          setUserBalance(balanceInBnb);

          // Add a small gas margin (e.g., 0.001 BNB)
          if (balanceInBnb < bnbAmount + 0.001) {
            setInsufficientBalance(true);
          } else {
            setInsufficientBalance(false);
          }
        } catch (err) {
          console.error("Error fetching balance:", err);
          setPaymentError('Failed to fetch wallet balance.');
        }
      };

      fetchBalance();
    }
  }, [isConnected, showWalletPopup, walletProvider, address, bnbAmount]);


  const proceedWalletPayment = async () => {
    if (insufficientBalance || !walletProvider || !address) return;

    setWalletLoading(true);
    setPaymentError(null);

    const toastId = toast.loading("Processing your wallet payment...");

    try {
      const provider = new ethers.BrowserProvider(walletProvider);

      if (chainId !== bscTestnet.chainId) {
        toast.loading("Switching to BSC Testnet...", { id: toastId });

        try {

          await switchNetwork(bscTestnet);

          toast.success("Switched to BSC Testnet successfully!", { id: toastId });
        } catch (switchError) {
          console.error("Failed to switch network:", switchError);
          setPaymentError("Please switch to BSC Testnet to proceed.");
          toast.error("Failed to switch network. Please try manually.", { id: toastId });
          setWalletLoading(false);
          return;
        }
      }

      const signer = await provider.getSigner(address);

      const tx = {
        to: recipientAddress,
        value: ethers.parseEther(bnbAmount.toFixed(8)),
        gasLimit: 21000,
      };

      toast.loading("Sending transaction...", { id: toastId });

      const transaction = await signer.sendTransaction(tx);
      const receipt = await transaction.wait();

      if (receipt.status === 1) {

        await axios.post(
          `${SERVER_URL}/api/user/payment/save-transaction`,
          {
            quoteId: quote.id,
            paymentIntentId: receipt.hash,
            amount: total,
            currency: "USD",
            status: "completed",
            provider: "Wallet",
            convertedAmount: bnbAmount,
            convertedCurrency: "BNB",
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        toast.success("Payment successful!", { id: toastId });

        setPopup({
          show: true,
          success: true,
          message: `Payment successful! Transaction Hash: ${receipt.transactionHash}`,
          txDetails: {
            hash: receipt.transactionHash,
            from: address,
            to: recipientAddress,
            amount: bnbAmount,
            currency: "BNB",
            network: "BSC Testnet",
          },
        });

        setShowWalletPopup(false);
      } else {
        toast.error("Wallet payment failed. Please try again.", { id: toastId });
      }
    } catch (err) {
      console.error("Error processing wallet payment:", err);
      setPaymentError("An error occurred during wallet payment.");
      toast.error("Payment failed. Please try again.", { id: toastId });
    } finally {
      setWalletLoading(false);
    }
  };

  const handleStepClick = (step) => {
    if (step <= currentStep && step < 4) {
      setCurrentStep(step);
    }
  };

  const closePopup = () => {
  setPopup({ show: false, success: false, message: '', txDetails: null });
  if (popup.success) {
    // Redirect to consent form instead of notifications
    navigate('/user/ConsentForm/1');
  }
};

  if (loading) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading your order...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className="bg-white min-h-screen md:px-4 pb-5 pt-10 text-black relative">
        <button
          onClick={() => navigate('/user/cart-page')}
          className="absolute top-4 left-4 flex items-center text-black hover:text-gray-200 z-10"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="mr-2" />
          <span className="hidden md:inline">Back</span>
        </button>
        <div className="max-w-6xl mx-auto flex flex-col space-y-10 lg:flex-row lg:space-y-0 lg:space-x-10">
          <div className="lg:w-1/2 space-y-6 pt-10 w-[95%] mx-auto ">
            <p className="text-2xl font-bold text-[#0C4E91] mb-6">Order Summary</p>
            <div className="space-y-4">
  {plans
    .filter(plan => quoteItems?.includes(plan.id))
    .map(item => (
      <div
        key={item.id}
        className="flex justify-between items-center p-3 rounded-lg border"
      >
        {/* Left side: name & package */}
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] rounded flex items-center justify-center p-2">
            <img
              src="/assets/images/HealthPacks/mockup.svg"
              alt="Package"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-medium mb-1">{item.name}</p>
            <div className="text-xs text-gray-500">
              Package: {item.package_name}
            </div>
          </div>
        </div>

        {/* Right side: price */}
        <div className="text-right">
          <p className="text-sm font-semibold text-[#083B6B]">
            AED {item.price.replace("AED ", "")}
          </p>
        </div>
      </div>
    ))}
</div>

             {/* Coupon Input */}
      <div className="flex items-center space-x-2 mt-4">
        <input
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value)}
          placeholder="Enter coupon/referral code"
          className="border border-gray-300 rounded-md px-3 py-2 flex-grow text-sm focus:outline-none focus:ring-2 focus:ring-[#0D4A8D]"
        />
        <button
          onClick={handleApplyCoupon}
          disabled={isApplying}
          className={`bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white px-4 py-2 rounded-md text-sm font-medium transition ${
            isApplying ? "opacity-70 cursor-not-allowed" : "hover:opacity-90"
          }`}
        >
          {isApplying ? "Applying..." : "Apply"}
        </button>
      </div>
<div className="w-full md:w-[80%] ml-auto space-y-3">
  <div className="flex justify-between text-sm">
    <span className="text-[#6C6C6C] font-medium">Subtotal</span>
    <span className="font-medium text-[#585858]">AED {subtotal.toFixed(2)}</span>
  </div>

  <div className="flex justify-between text-sm border-t border-gray-200 pt-3">
    <span className="text-[#6C6C6C] font-medium">Discount</span>
    <span className="font-medium text-green-600">AED {discount.toFixed(2)}</span>
  </div>

  <div className="flex justify-between text-sm border-t border-gray-200 pt-3">
    <span className="text-[#6C6C6C] font-medium">VAT (5%)</span>
    <span className="font-medium text-[#585858]">AED {tax.toFixed(2)}</span>
  </div>

  <div className="flex justify-between text-sm border-t border-gray-200 pt-3">
    <span className="text-gray-600 font-medium">Shipping Fee</span>
    <span className="font-medium text-[#48B0E4]">FREE</span>
  </div>

  <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-3">
    <span className="text-sm text-gray-600 font-medium">Total Due</span>
    <span className="text-blue-800">AED {total.toFixed(2)}</span>
  </div>
</div>


          </div>
          <div className="lg:w-1/2 bg-gray-50 rounded-lg md:p-10 p-4  w-[95%] mx-auto ">
            <div className=" grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map((step, index) => (
                <React.Fragment key={step}>
                  <div
                    className="flex items-center cursor-pointer"
                    onClick={() => handleStepClick(step)}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${currentStep >= step ? 'bg-[#083B6B] text-white' : 'bg-gray-300 text-gray-500'}`}>
                      {currentStep > step ? '✓' : step}
                    </div>
                    <span className={`ml-2 text-sm font-medium ${currentStep >= step ? 'text-[#083B6B]' : 'text-gray-500'}`}>
                      {step === 1 ? 'Personal' : step === 2 ? 'Address' : step === 3 ? 'Review' : 'Payment'}
                    </span>
                  </div>
                  {/* {step < 4 && (
                    <div className={`flex-1 h-px mx-4 ${currentStep > step ? 'bg-blue-500' : 'bg-gray-300'}`}></div>
                  )} */}
                </React.Fragment>
              ))}
            </div>
            {currentStep === 1 && (
              <>
                {/* <h3 className="text-lg font-semibold mb-4 text-blue-800">Personal Information</h3> */}
                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">First Name *</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className={`w-full focus:outline-none px-3 py-2 border ${formErrors.firstName ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                        required
                      />
                      {formErrors.firstName && <p className="text-red-500 text-xs mt-1">{formErrors.firstName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Last Name *</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className={`w-full focus:outline-none px-3 py-2 border ${formErrors.lastName ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                        required
                      />
                      {formErrors.lastName && <p className="text-red-500 text-xs mt-1">{formErrors.lastName}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    />
                    {formErrors.email && <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Country *</label>
                    <select
                      value={formData.country}
                      onChange={handleCountryChange}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.country ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    >
                      <option value="">Select Country</option>
                      {CountryList.map((country, index) => (
                        <option key={index} value={country.country_name}>
                          {country.country_name}
                        </option>
                      ))}
                    </select>
                    {formErrors.country && <p className="text-red-500 text-xs mt-1">{formErrors.country}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone Number *</label>
                    <div className="flex">
                      <input
                        type="text"
                        value={formData.countryCode}
                        readOnly
                        className="w-20 focus:outline-none px-3 py-2 border border-gray-300 rounded-l-md bg-gray-100 text-sm text-center"
                      />
                      <input
                        type="text"
                        value={formData.phoneNumber}
                        onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                        className={`flex-1 focus:outline-none px-3 py-2 border ${formErrors.phoneNumber ? 'border-red-500' : 'border-gray-300'} rounded-r-md text-sm`}
                        placeholder="Enter phone number"
                        required
                      />
                    </div>
                    {formErrors.phoneNumber && <p className="text-red-500 text-xs mt-1">{formErrors.phoneNumber}</p>}
                  </div>
                </div>
                <div className="flex justify-end">
                  <div onClick={handleContinue} className='w-32 ml-auto text-sm rounded-full bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] cursor-pointer p-[1.5px] '>
                    <div className="w-full bg-white text-black font-medium py-2.5 px-4 rounded-full transition-colors text-center">
                      Next
                    </div>
                  </div>
                </div>
              </>
            )}
            {currentStep === 2 && (
              <>
                {/* <h3 className="text-lg font-semibold mb-4 text-blue-800">Shipping Address</h3> */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium mb-1">Flat / House No. *</label>
                    <input
                      type="text"
                      value={formData.flatHouse}
                      onChange={(e) => handleInputChange('flatHouse', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.flatHouse ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    />
                    {formErrors.flatHouse && <p className="text-red-500 text-xs mt-1">{formErrors.flatHouse}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Address *</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.address ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    />
                    {formErrors.address && <p className="text-red-500 text-xs mt-1">{formErrors.address}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City *</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.city ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    />
                    {formErrors.city && <p className="text-red-500 text-xs mt-1">{formErrors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">State *</label>
                    <select
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.state ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    >
                      <option value="">Select State</option>
                      {filteredStates.map((state, index) => (
                        <option key={index} value={state.name}>
                          {state.name}
                        </option>
                      ))}
                    </select>
                    {formErrors.state && <p className="text-red-500 text-xs mt-1">{formErrors.state}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Postal Code *</label>
                    <input
                      type="text"
                      value={formData.postalCode}
                      onChange={(e) => handleInputChange('postalCode', e.target.value)}
                      className={`w-full focus:outline-none px-3 py-2 border ${formErrors.postalCode ? 'border-red-500' : 'border-gray-300'} rounded-md text-sm`}
                      required
                    />
                    {formErrors.postalCode && <p className="text-red-500 text-xs mt-1">{formErrors.postalCode}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Landmark</label>
                    <input
                      type="text"
                      value={formData.landmark}
                      onChange={(e) => handleInputChange('landmark', e.target.value)}
                      className="w-full focus:outline-none px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center mt-6">

                  <div onClick={() => setCurrentStep(1)} className='w-32 text-sm rounded-lg bg-[#0C4E91] cursor-pointer p-[1.5px] '>
                    <div className="w-full bg-white text-[#0C4E91] font-medium py-2.5 px-4 rounded-lg transition-colors text-center ">
                      Back
                    </div>
                  </div>
                  <div onClick={handleAddressContinue} className='w-32 text-sm rounded-full bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] cursor-pointer p-[1.5px] '>
                    <div className="w-full text-white font-medium py-2.5 px-4 rounded-full transition-colors text-center ">
                      Next
                    </div>
                  </div>
                </div>
              </>
            )}
            {currentStep === 3 && (
              <>
                <div className="mb-6">
                  <p className=" font-semibold mb-4 text-[#0C4E91] ">Review Your Information</p>
                  <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
                    <p className="font-semibold text-black mb-3">Personal Information</p>
                    <div className='mb-2'>
                      <span className="text-gray-600">Name:</span>
                      <span className="ml-2 font-medium">{formData.firstName} {formData.lastName}</span>
                    </div>
                    <div className='mb-2'>
                      <span className="text-gray-600">Email:</span>
                      <span className="ml-2 font-medium">{formData.email}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 ">
                      <div>
                        <span className="text-gray-600">Phone:</span>
                        <span className="ml-2 font-medium">{formData.countryCode} {formData.phoneNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Country:</span>
                        <span className="ml-2 font-medium">{formData.country}</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <p className="font-semibold text-black mb-3">Shipping Address</p>
                    <div className="text-sm space-y-1">
                      <div><span className="font-medium">{formData.flatHouse}, {formData.address}</span></div>
                      <div>{formData.city}, {formData.state} - {formData.postalCode}</div>
                      <div>{formData.country}</div>
                      {formData.landmark && <p className="text-gray-600">Landmark:<span className="font-medium ml-2 text-black">{formData.landmark}</span> </p>}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div onClick={() => setCurrentStep(2)} className='cursor-pointer text-sm w-28 bg-white text-[#0C4E91] border-2 border-[#0C4E91] rounded-lg text-center py-2 px-3 font-medium '>
                    Back
                  </div>
                  <div onClick={handleSubmit} className={`w-50 text-sm rounded-full ${isSubmitting ? 'bg-gray-400' : 'bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239]'} cursor-pointer`}>
                    <button
                      className="w-full text-white font-medium py-2.5 px-4 rounded-lg transition-colors"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Saving...' : 'Continue to Payment'}
                    </button>
                  </div>
                </div>
              </>
            )}
            {currentStep === 4 && (
              <>
                <div className="mb-6">
                  <p className="text-lg font-semibold mb-4 text-[#0C4E91]">Payment</p>
                  <div className="bg-white rounded-lg p-6 border border-gray-200 text-center">
                    <div className="mb-6">
                      <h4 className="text-xl font-bold text-[#48B0E4] mb-2">Secure Checkout</h4>
                      <p className="text-gray-600">Complete your order with Stripe or Wallet</p>
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">AED {total.toFixed(2)}</p>
                        <p className="text-sm text-gray-500">Total Amount</p>
                      </div>
                    </div>
                    <div
                      onClick={handleStripeCheckout}
                      disabled={paymentLoading || walletLoading}
                      className=" w-[90%] md:w-[65%] mx-auto cursor-pointer bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] cursor-pointer p-[1.5px] text-white py-2.5 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-md mb-4"
                    >
                      {paymentLoading ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Processing...
                        </div>
                      ) : (
                        'Pay with Stripe'
                      )}
                    </div>
                    <div
                      onClick={handleWalletCheckout}
                      disabled={paymentLoading || walletLoading}
                      className="w-[90%] md:w-[65%] mx-auto cursor-pointer bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] cursor-pointer p-[1.5px] text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-md mb-4 "
                    >
                      <div className=" w-full bg-white rounded-lg text-black py-2.5  ">
                        {walletLoading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          'Pay with Wallet'
                        )}
                      </div>
                    </div>
                    {paymentError && (
                      <div className="text-red-500 text-sm text-center mb-4">{paymentError}</div>
                    )}
                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                      </svg>
                      <span>Secured by Stripe & Wallet</span>
                    </div>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div onClick={() => setCurrentStep(3)} className='cursor-pointer w-28 bg-white text-[#0C4E91] border-2 border-[#0C4E91] rounded-lg text-center py-2 px-3'>
                    Back
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        {popup.show && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className='relative w-full max-w-lg flex flex-col justify-center items-center p-[10px] md:p-[25px] bg-cover bg-center rounded-2xl text-white bg-gradient-to-b from-[#44A9DE] to-[#0D4A8D] '>
              <div className=' absolute top-5 right-5 '>
                <button onClick={closePopup}>
                  <FontAwesomeIcon icon={faXmark} className=' font-semibold text-white text-xl ' />
                </button>
              </div>
              <div className=' bg-[#25282E] rounded-full w-14 h-14 absolute -top-7 flex justify-center items-center '>
                {popup.success ?
                  <div className=' bg-[#41D195] rounded-full w-7 h-7 flex justify-center items-center  '>
                    <FontAwesomeIcon icon={faCheck} className=' text-[#25282E] ' />
                  </div>
                  :
                  <div className=' bg-[#D95B5B] rounded-full w-7 h-7 flex justify-center items-center  '>
                    <FontAwesomeIcon icon={faXmark} className=' text-[#25282E] ' />
                  </div>
                }
              </div>
              <div className=' pt-10 text-center '>
                {popup.success ?
                  <div>
                    <p className='text-2xl font-semibold '>Payment Success!</p>
                    <p className='text-sm '>Redirect to Thank You Page</p>
                  </div>
                  :
                  <div>
                    <p className='text-2xl font-semibold '>Payment Failed!</p>
                  </div>
                }
              </div>
              <hr className=' bg-white/15 w-full md:w-[95%] my-2 mx-auto ' />
              <p className="text-gray-700 text-center text-sm mb-6">{popup.message}</p>
              {popup.txDetails && (
                <div className='md:w-[95%] w-full mx-auto mt-3 pb-[20px] '>
                  <div className='w-full flex flex-wrap gap-3 '>
                    <div className=' w-full border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
                      <p className=' mb-0 text-white/75 font-semibold '>Hash:</p>
                      <p className='mb-0 md:text-base text-sm '>{popup.txDetails.hash}</p>
                    </div>
                    <div className=' w-full border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
                      <p className=' mb-0 text-white/75 font-semibold '>From:</p>
                      <p className='mb-0 md:text-base text-sm '>{popup.txDetails.from}</p>
                    </div>
                    <div className=' w-full border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
                      <p className=' mb-0 text-white/75 font-semibold '>To:</p>
                      <p className='mb-0 md:text-base text-sm '>{popup.txDetails.to}</p>
                    </div>
                    <div className=' w-full border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
                      <p className=' mb-0 text-white/75 font-semibold '>Amount:</p>
                      <p className='mb-0 md:text-base text-sm '>{popup.txDetails.amount} {popup.txDetails.currency}</p>
                    </div>
                    <div className=' w-full border-[1px] border-white/15 rounded-xl md:p-3 p-2 '>
                      <p className=' mb-0 text-white/75 font-semibold '>Network:</p>
                      <p className='mb-0 md:text-base text-sm '>{popup.txDetails.network}</p>
                    </div>

                  </div>

                </div>

              )}

              {/* <div
                onClick={closePopup}
                className={`w-40 mx-auto cursor-pointer focus:outline-none py-1.5 rounded-xl font-semibold text-black bg-white text-center text-sm transition-all duration-300`}
              >
                Close
              </div> */}
            </div>
          </div>
        )}
        {showWalletPopup && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-2xl p-8 w-[95%] max-w-3xl shadow-2xl transform transition-all">
              <div className="flex flex-col md:flex-row gap-8">
                {/* Left Side: Transaction Summary */}
                <div className="flex-1 ">
                  <p className="text-lg font-semibold text-black mb-6">Transaction Summary</p>
                  <div className="space-y-3 pt-6 text-sm font-medium text-[#6C6C6C]">
                    <div className="flex justify-between ">
                      <span className="font-medium">Total Amount:</span>
                      <p className="mb-0 text-[#0C4E91]">AED ${total.toFixed(2)}</p>
                    </div>
                    <div className="flex justify-between ">
                      <span className="font-medium">Equivalent:</span>
                      <p className="mb-0 text-[#0C4E91]">{bnbAmount ? bnbAmount.toFixed(6) : 'Calculating...'} BNB</p>
                    </div>
                    <div className="flex justify-between ">
                      <span className="font-medium">Recipient:</span>
                      <p className="mb-0 text-[#0C4E91]">{recipientAddress.slice(0, 6)}...{recipientAddress.slice(-4)}</p>
                    </div>
                    <div className="flex justify-between ">
                      <span className="font-medium">Network:</span>
                      <p className="mb-0 text-[#0C4E91]">BSC Testnet</p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Wallet Actions */}
                <div className="flex-1 border-t md:border-t-0 md:border-l border-gray-200 pt-6 md:pt-0 md:pl-8 z-50">
                  <p className="text-lg font-semibold text-black mb-6">Wallet Actions</p>
                  {!isConnected ? (
                    <div className="z-50">
                      < appkit-button />
                    </div>

                  ) : (
                    <>
                      <div className="z-50">
                        < appkit-button />
                      </div>
                      <p className="text-base mb-2"><span className="font-medium">Connected:</span> {address.slice(0, 6)}...{address.slice(-4)}</p>
                      <p className="text-base mb-4">
                        <span className="font-medium">Balance:</span> {userBalance !== null ? userBalance.toFixed(4) : 'Fetching...'} BNB
                        {bnbPrice && userBalance !== null ? ` (~$${(userBalance * bnbPrice).toFixed(2)} USD)` : ''}
                      </p>
                      {insufficientBalance && (
                        <p className="text-red-500 text-sm mb-4">Insufficient balance</p>
                      )}
                      <button
                        onClick={proceedWalletPayment}
                        disabled={insufficientBalance || walletLoading || userBalance === null}
                        className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                      >
                        {walletLoading ? (
                          <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                            Processing...
                          </div>
                        ) : (
                          'Pay Now'
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Cancel Button */}
              <div
                onClick={() => setShowWalletPopup(false)}
                className=" w-40 mx-auto cursor-pointer mt-10 py-1.5 rounded-full font-semibold bg-gradient-to-br from-[#48B0E4] via-[#0C4E91] to-[#EE3239] transition-all duration-300 text-white text-center text-sm "
              >
                Cancel
              </div>
            </div>
          </div>
        )}

      </div>
    </div >
  );
};

export default OrderCheckout;