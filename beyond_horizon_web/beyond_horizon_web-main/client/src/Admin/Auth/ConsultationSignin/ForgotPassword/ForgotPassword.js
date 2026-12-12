import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import OtpPage from "./OtpPage";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const [isOtpPage, setIsOtpPage] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsOtpPage(true);
  };

  return (
    <div className="w-100 vh-100 flex text-black">
      <div className=" bg-[#EEF4FF] w-100 flex items-center justify-center px-[20px] py-[15px] md:px-[50px] md:py-[20px]">
        <div className="w-100 ">
          <div className="text-center">
            <div className="flex justify-center">
              <img
                src="/assets/images/icons/bhlogo.svg"
                style={{ width: "13rem" }}
              />
            </div>
          </div>
          {!isOtpPage ? (
            <div className="flex justify-center items-center">
              <div
                className="p-[3px] rounded-3 w-100 max-w-xl"
                style={{
                  background: "linear-gradient(to right, #0062B9, #DA0000)",
                }}
              >
                <div className="bg-white rounded-3 shadow-lg p-[15px] md:p-[25px]">
                  <div className="flex items-center mb-2">
                    <div className="flex flex-col justify-center items-center flex-1 gap-2">
                      <p className="text-lg font-semibold text-black mb-0">
                        Forgot Password?
                      </p>
                      <p className="text-sm">
                        No worries we will send you rest instructions
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSubmit}
                    className="w-100 space-y-4 px-[50px] pt-[20px]"
                  >
                    <div>
                      <input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-100 px-4 py-2 border border-black rounded-3 focus:outline-none text-black placeholder-[#9ca3af] transition-colors"
                        required
                      />
                    </div>

                    <div className="flex justify-center pt-2">
                      <button
                        type="submit"
                        style={{
                          background:
                            "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                        }}
                        className="px-5 py-1.5 font-medium bg-gradient-to-r from-[#3b9fd8] to-[#d63447] text-white rounded-4 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                      >
                        Reset password
                      </button>
                    </div>

                    <div className=" flex justify-center ">
                      <button
                        onClick={() => navigate("/admin-signin")}
                        className="flex justify-center text-[#9C9C9C] items-center gap-2 transition-colors"
                      >
                        <i class="fa-solid fa-arrow-left-long"></i>
                        <p className="text-[#9C9C9C] mb-0">Back to login</p>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          ) : (
            <OtpPage onClose={() => setIsOtpPage(false)} />
          )}
        </div>
      </div>
    </div>
  );
}
