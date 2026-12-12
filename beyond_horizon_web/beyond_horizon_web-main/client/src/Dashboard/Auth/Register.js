import { faArrowLeft, faEnvelope, faEye, faEyeSlash, faPhone } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react';
import CountryList from '../../config/CountryCode.json';
import StateList from '../../config/States.json';
import { useLocation, useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../config/config';
import axios from 'axios';

const Register = () => {
 const [formData, setFormData] = useState({
  fullName: '',
  email: '',
  phone: '',
  country: '',
  state: '',
  birthDate: '',
  password: '',
  confirmPassword: '',
  referralCode: '',
  whatsappNumber: '',

});

 const location = useLocation();
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUrlReferral, setisUrlReferral] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState();
  const [filteredStates, setFilteredStates] = useState([]);
  const navigate = useNavigate();

  // Regex Validators
  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^[0-9]{10,15}$/.test(phone);
  const validatePassword = (password) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password);

  // Handle Country & State Change
  const handleCountryChange = (event) => {
    const selected = event.target.value;
    setSelectedCountry(selected);
    const filtered = StateList.filter((state) => state.country_name === selected);
    setFilteredStates(filtered);
    setFormData((prev) => ({ ...prev, country: selected, state: "" }));
  };

  // Handle Form Input Change & Inline Validation
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    let errorMsg = "";
    if (name === "email" && value && !validateEmail(value)) errorMsg = "Invalid email format";
    if (name === "phone" && value && !validatePhone(value)) errorMsg = "Phone must be 10-15 digits";
    if (name === "password" && value && !validatePassword(value))
      errorMsg = "Password must be 8+ chars, include uppercase, lowercase, number & special char";
    if (name === "confirmPassword" && value && value !== formData.password)
      errorMsg = "Passwords do not match";

    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  const { fullName, email, phone, country, state, birthDate, password, confirmPassword, referralCode, whatsappNumber } = formData;

  let newErrors = {};
  
  if (!fullName) {
    newErrors.fullName = "Full name is required";
  } else if (fullName.length > 20) {
    newErrors.fullName = "Full name must not exceed 20 characters";
  } else if (!/^[A-Za-z\s]+$/.test(fullName)) {
    newErrors.fullName = "Full name can only contain letters and spaces";
  }
  if (!email) newErrors.email = "Email is required";
  else if (!validateEmail(email)) newErrors.email = "Invalid email format";

  if (!phone) newErrors.phone = "Phone number is required";
  else if (!validatePhone(phone)) newErrors.phone = "Phone must be 10-15 digits";

  if (!country) newErrors.country = "Please select a country";
  if (!state) newErrors.state = "Please select a state";
  if (!birthDate) newErrors.birthDate = "Please select your birth date";

  if (!password) newErrors.password = "Password is required";
  else if (!validatePassword(password)) newErrors.password = "Password must meet the rules";

  if (!confirmPassword) newErrors.confirmPassword = "Please confirm your password";
  else if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match";

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) {
    toast.error("Please fix the highlighted errors");
    return;
  }

  setIsSubmitting(true);

  try {
    // 🔹 Check referral code validity before registering
    if (referralCode) {
      const checkRef = await axios.post(`${SERVER_URL}/api/user/check-referral`, { referralCode });
      if (!checkRef.data.valid) {
        toast.error("Invalid referral code. Please check and try again.");
        setIsSubmitting(false);
        return;
      }
    }

    const response = await axios.post(`${SERVER_URL}/api/user/register`, {
      fullName, email, phone, country, state, birthDate, password, referralCode, whatsappNumber
    });

    if (response.status === 201) {
      toast.success(response.data.message || 'Registration successful!');
      setTimeout(() => navigate('/login'), 2000);
    }
  } catch (error) {
    console.error("Registration Error:", error);
    toast.error(error.response?.data?.message || 'Registration failed. Try again.');
  } finally {
    setIsSubmitting(false);
  }
};

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const couponCode = queryParams.get("coupon");
    console.log("Coupon code from URL:", couponCode);
    if (couponCode) {
      setFormData((prev) => ({ ...prev, referralCode: couponCode }));
      setisUrlReferral(true)
    }
  }, [location.search]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#48AFE3] via-[#0A4E92] to-[#EE3238] p-3 md:p-10 flex items-center justify-center">
      <div className="w-full max-w-6xl bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="md:p-[40px] p-[20px]">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <button onClick={() => navigate('/')} className="flex items-center justify-center text-black hover:text-gray-700 transition-colors duration-300">
                <FontAwesomeIcon icon={faArrowLeft} className="text-xl" />
              </button>
              <p className="text-2xl font-medium text-black">Registration</p>
            </div>
            <div className="w-16 h-1 bg-gradient-to-r from-[#48AFE3] to-[#0A4E92] rounded-full"></div>
          </div>

          <form onSubmit={handleSubmit}>
            <p className="font-semibold text-black mb-6">Personal Information</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-black text-sm">

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Enter Your Name"
                  className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                  required
                />
                {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
              </div>

              {/* State */}
              <div>
                <label className="block text-sm font-medium mb-2">Select State</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                  required
                >
                  <option value="">Select a state</option>
                  {filteredStates.map((state) => (
                    <option key={state.name} value={state.name}>{state.name}</option>
                  ))}
                </select>
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Enter Your Email"
                    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                    required
                  />
                  <FontAwesomeIcon icon={faEnvelope} className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* DOB */}
              <div>
  <label className="block text-sm font-medium mb-2">Date Of Birth</label>
  <input
    type="date"
    name="birthDate"
    value={formData.birthDate}
    onChange={handleInputChange}
    max={new Date().toISOString().split("T")[0]} // 👈 disables future dates
    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
    required
  />
  {errors.birthDate && (
    <p className="text-red-500 text-xs mt-1">{errors.birthDate}</p>
  )}
</div>


              {/* Phone */}
              <div>
                <label className="block text-sm font-medium mb-2">Enter Your Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Enter Your Number"
                    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                    required
                  />
                  <FontAwesomeIcon icon={faPhone} className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Enter Password"
                    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  >
                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-medium mb-2">Select a Country</label>
                <select
                  name="country"
                  value={selectedCountry}
                  onChange={handleCountryChange}
                  className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                  required
                >
                  <option value="">Select a country</option>
                  {CountryList.map((country) => (
                    <option key={country.country_name} value={country.country_name}>{country.country_name}</option>
                  ))}
                </select>
                {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium mb-2">Confirm Password</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm Password"
                    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  >
                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
              {/* Referral Code */}
              {/* Referral Code */}
<div>
  <label className="block text-sm font-medium mb-2">Referral Code (Optional)</label>
  <input
    type="text"
    name="referralCode"
    disabled={isUrlReferral}
    value={formData.referralCode}
    onChange={handleInputChange}
    placeholder="Referral Code"
    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
  />
</div>

{/* Whatsapp No */}
<div>
  <label className="block text-sm font-medium mb-2">Whatsapp No (Optional)</label>
  <input
    type="tel"
    name="whatsappNumber"
    value={formData.whatsappNumber}
    onChange={handleInputChange}
    placeholder="Whatsapp No"
    className="w-full px-4 py-2 border border-[#999999B2] rounded-lg focus:outline-none"
  />
</div>

            </div>



            {/* Submit Button */}
            <div className="text-center mt-8">
              <div className='bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white rounded-full w-full max-w-sm mx-auto'>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="py-2 px-8 font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {isSubmitting ? 'Registering...' : 'Register'}
                </button>
              </div>

              <p className="mt-6 text-xs text-black">
                Have an Account?{' '}
                <span
                  onClick={() => navigate('/Login')}
                  className="cursor-pointer text-[#0D4B8E] font-medium hover:underline"
                >
                  Login
                </span>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
