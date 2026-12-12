import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import OtpPage from "./OtpPage";

export default function SetNewPassword({ onClose }) {
  const [newpassword, setNewPassword] = useState("");
  const [confirmpassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div className="text-black">
      <div className=" bg-[#EEF4FF] w-100 flex items-center justify-center px-[20px] py-[15px] md:px-[50px] md:py-[20px]">
        <div className="w-100 ">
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
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="NewPassword"
                      value={newpassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-100 px-4 py-2 border border-black rounded-3 focus:outline-none text-black placeholder-[#9ca3af] transition-colors"
                      required
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                      }}
                    >
                      {showPassword ? (
                        <i class="fa-solid fa-eye-slash"></i>
                      ) : (
                        <i class="fa-solid fa-eye"></i>
                      )}
                    </span>
                  </div>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword2 ? "text" : "password"}
                      placeholder="ConfirmPassword"
                      value={confirmpassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-100 px-4 py-2 border border-black rounded-3 focus:outline-none text-black placeholder-[#9ca3af] transition-colors"
                      required
                    />
                    <span
                      onClick={() => setShowPassword2(!showPassword2)}
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                      }}
                    >
                      {showPassword2 ? (
                        <i class="fa-solid fa-eye-slash"></i>
                      ) : (
                        <i class="fa-solid fa-eye"></i>
                      )}
                    </span>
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
                      onClick={() => onClose()}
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
        </div>
      </div>
    </div>
  );
}
