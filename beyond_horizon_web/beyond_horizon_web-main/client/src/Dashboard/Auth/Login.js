import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { SERVER_URL } from '../../config/config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return passwordRegex.test(password);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'email') {
      setErrors((prev) => ({
        ...prev,
        email: validateEmail(value) ? '' : 'Please enter a valid email address',
      }));
    }

    if (name === 'password') {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(value)
          ? ''
          : 'Password must be 8+ chars with uppercase, lowercase, number & special char',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = formData;

    if (!validateEmail(email)) {
      setErrors((prev) => ({ ...prev, email: 'Please enter a valid email address' }));
      return;
    }

    if (!validatePassword(password)) {
      setErrors((prev) => ({
        ...prev,
        password: 'Password must be 8+ chars with uppercase, lowercase, number & special char',
      }));
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('logging');

    try {
      const response = await axios.post(`${SERVER_URL}/api/user/login`, { email, password });

      if (response.status === 200) {
        const { token } = response.data;
        localStorage.setItem('token', token);
        toast.success('Login successful!');
        setSubmitStatus('success');
        setTimeout(() => navigate('/user/dashboard'), 1500);
      }
    } catch (error) {
      console.error('Login failed:', error.response?.data || error.message);
      toast.error(error.response?.data?.message || 'Login failed');
      setSubmitStatus('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getButtonText = () => {
    if (submitStatus === 'logging') return 'Logging In...';
    if (submitStatus === 'success') return 'Success!';
    return 'Log In';
  };

  return (
    <div className="min-h-screen flex md:flex-row flex-col md:gap-0 gap-10 pb-10 md:pb-0 relative">

      <button
        onClick={() => navigate('/')}
        className="absolute z-50 top-6 left-6 flex items-center gap-2 transition-colors duration-300"
      >
        <FontAwesomeIcon icon={faArrowLeft} className="text-xl text-white" />
        <span className="text-lg font-medium text-white">Back</span>
      </button>

      <div className="w-full md:w-[50%] flex items-center justify-center relative bg-gradient-to-b from-[#48AFE3] via-[#0A4E92] to-[#EE3238] p-3 h-screen">
        <img
          src="/assets/images/LoginBG.svg"
          className="w-full h-screen object-cover"
          alt="Background"
        />
      </div>

      <div className="flex-1 flex items-center justify-center bg-white bg-opacity-95 backdrop-blur-sm text-black">
        <div className="w-full max-w-md px-6 sm:px-12">
          <p className="text-2xl font-medium mb-10 text-center md:text-left">Log In</p>

          <form className="space-y-6 mt-3" onSubmit={handleSubmit}>

            <div className="group relative">
              <input
                type="email"
                id="email"
                name="email"
                 autoComplete="username" 
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full py-2 border-b focus:outline-none transition-all duration-200 placeholder:text-black/70 ${errors.email ? 'border-red-500' : 'border-black/50'}`}
                placeholder="Enter your email"
                required
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div className="group relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                autoComplete="current-password" 
                value={formData.password}
                onChange={handleInputChange}
                className={`w-full py-2 border-b focus:outline-none transition-all duration-200 placeholder:text-black/70 ${errors.password ? 'border-red-500' : 'border-black/50'}`}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-2 text-gray-500"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div className='bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white rounded-full w-full max-w-sm mx-auto'>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2 px-8 font-semibold transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg text-center"
              >
                {getButtonText()}
              </button>
            </div>

            <div className="my-1 text-black">
              <div className="flex items-center justify-center gap-2 w-[50%] mx-auto">
                <div className="flex-1 border-t border-black"></div>
                <span className="text-xs font-medium px-2 text-black">or</span>
                <div className="flex-1 border-t border-black"></div>
              </div>
            </div>

            <div className='mt-3 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white rounded-full w-full max-w-sm mx-auto'>
              <p
                onClick={() => navigate('/Register')}
                className="py-2 cursor-pointer px-8 font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg text-center"
              >
                Create new account
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
