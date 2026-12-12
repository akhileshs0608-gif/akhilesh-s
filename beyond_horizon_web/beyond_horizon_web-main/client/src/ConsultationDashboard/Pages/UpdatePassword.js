import React, { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash, faCheck, faTimes } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import toast from "react-hot-toast";
import { SERVER_URL } from "../../config/config";

const ChangePassword = () => {
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const token = localStorage.getItem("consultantToken");
  const[hideOlPassword,setHideOldPassword]=useState(false);
useEffect(() => {
    document.title = "Consultation Dashboard - Beyond Horizon";
    const checkPasswordStatus = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/api/consultant/checkPasswordStatus`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        console.log(data,'password status');
        if (data && data.password_status == 'system') {
          setHideOldPassword(true);
        }else{
            setHideOldPassword(false);
        }
      } catch (err) {
        console.error("Error checking password status:", err);
      }
    };
    checkPasswordStatus();
  }, []);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    text: "Very Weak",
    color: "#ff4757"
  });

  const [requirements, setRequirements] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false,
  });

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData({ ...passwordData, [name]: value });

    // Check password strength and requirements when new password is typed
    if (name === "newPassword") {
      checkPasswordStrength(value);
      checkPasswordRequirements(value);
    }
  };

  // Check password strength
  const checkPasswordStrength = (password) => {
    let score = 0;
    
    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    
    // Character type checks
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    // Cap score at 4
    score = Math.min(score, 4);
    
    // Set strength text and color
    let text, color;
    switch(score) {
      case 0:
        text = "Very Weak";
        color = "#ff4757";
        break;
      case 1:
        text = "Weak";
        color = "#ff6b81";
        break;
      case 2:
        text = "Fair";
        color = "#ffa502";
        break;
      case 3:
        text = "Good";
        color = "#2ed573";
        break;
      case 4:
        text = "Strong";
        color = "#1e90ff";
        break;
      default:
        text = "Very Weak";
        color = "#ff4757";
    }
    
    setPasswordStrength({ score, text, color });
  };

  // Check password requirements
  const checkPasswordRequirements = (password) => {
    setRequirements({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password),
    });
  };

  // Handle password change submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords don't match!");
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long!");
      return;
    }
    
    if (passwordData.currentPassword === passwordData.newPassword && !hideOlPassword) {
      toast.error("New password must be different from current password!");
      return;
    }
    
    setLoading(true);
    
    try {
      const res = await axios.post(
        `${SERVER_URL}/api/consultant/change-password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
          type: hideOlPassword ? "set":"update"
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (res.data.status) {
        toast.success("Password changed successfully!");
        // Reset form
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setPasswordStrength({
          score: 0,
          text: "Very Weak",
          color: "#ff4757"
        });
        setRequirements({
          length: false,
          uppercase: false,
          lowercase: false,
          number: false,
          special: false,
        });
        window.location.reload();
      } else {
        toast.error(res.data.message || "Failed to change password");
      }
    } catch (error) {
      console.error("Password change error:", error);
      toast.error(
        error.response?.data?.message || 
        "Failed to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Get strength bar width based on score
  const getStrengthBarWidth = () => {
    return `${(passwordStrength.score / 4) * 100}%`;
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen p-6 text-black bg-gradient-to-br from-[#f7f8fa] to-[#e7ecf5]">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Update Password
            </h1>
            <p className="text-gray-600">
              Update your password to keep your account secure
            </p>
          </div>

          {/* Password Change Form */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Current Password */}
             {!hideOlPassword &&  (
              <div>
                
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handleInputChange}
                    placeholder="Enter your current password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] focus:border-transparent transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <FontAwesomeIcon icon={showCurrentPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
              </div>
             )}

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>
                <div className="relative mb-3">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handleInputChange}
                    placeholder="Enter your new password"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] focus:border-transparent transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <FontAwesomeIcon icon={showNewPassword ? faEyeSlash : faEye} />
                  </button>
                </div>

                {/* Password Strength Indicator */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      Password Strength
                    </span>
                    <span 
                      className="text-sm font-semibold"
                      style={{ color: passwordStrength.color }}
                    >
                      {passwordStrength.text}
                    </span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: getStrengthBarWidth(),
                        backgroundColor: passwordStrength.color
                      }}
                    />
                  </div>
                </div>

                {/* Password Requirements */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">
                    Password must contain:
                  </h4>
                  <ul className="space-y-1">
                    <li className="flex items-center text-sm">
                      <FontAwesomeIcon 
                        icon={requirements.length ? faCheck : faTimes} 
                        className={`mr-2 ${requirements.length ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={requirements.length ? 'text-green-600' : 'text-gray-600'}>
                        At least 8 characters
                      </span>
                    </li>
                    <li className="flex items-center text-sm">
                      <FontAwesomeIcon 
                        icon={requirements.uppercase ? faCheck : faTimes} 
                        className={`mr-2 ${requirements.uppercase ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={requirements.uppercase ? 'text-green-600' : 'text-gray-600'}>
                        One uppercase letter (A-Z)
                      </span>
                    </li>
                    <li className="flex items-center text-sm">
                      <FontAwesomeIcon 
                        icon={requirements.lowercase ? faCheck : faTimes} 
                        className={`mr-2 ${requirements.lowercase ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={requirements.lowercase ? 'text-green-600' : 'text-gray-600'}>
                        One lowercase letter (a-z)
                      </span>
                    </li>
                    <li className="flex items-center text-sm">
                      <FontAwesomeIcon 
                        icon={requirements.number ? faCheck : faTimes} 
                        className={`mr-2 ${requirements.number ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={requirements.number ? 'text-green-600' : 'text-gray-600'}>
                        One number (0-9)
                      </span>
                    </li>
                    <li className="flex items-center text-sm">
                      <FontAwesomeIcon 
                        icon={requirements.special ? faCheck : faTimes} 
                        className={`mr-2 ${requirements.special ? 'text-green-500' : 'text-red-500'}`}
                      />
                      <span className={requirements.special ? 'text-green-600' : 'text-gray-600'}>
                        One special character (!@#$%^&*)
                      </span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm your new password"
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0062B9] focus:border-transparent transition-all ${
                      passwordData.newPassword && passwordData.confirmPassword && 
                      passwordData.newPassword !== passwordData.confirmPassword
                        ? 'border-red-500' 
                        : 'border-gray-300'
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                  </button>
                </div>
                {passwordData.newPassword && passwordData.confirmPassword && 
                 passwordData.newPassword !== passwordData.confirmPassword && (
                  <p className="text-red-500 text-sm mt-2">
                    Passwords don't match!
                  </p>
                )}
                {passwordData.newPassword && passwordData.confirmPassword && 
                 passwordData.newPassword === passwordData.confirmPassword && (
                  <p className="text-green-500 text-sm mt-2">
                    Passwords match!
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 text-white rounded-xl font-semibold text-lg transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
                  style={{
                    background:
                      "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                  }}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Changing Password...
                    </span>
                  ) : (
                    "Change Password"
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Security Tips */}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ChangePassword;