import React, { useState, useRef } from "react";
import SetNewPassword from "./SetNewPassword";

export default function OtpPage({ onClose }) {
  const [isSetPassword, setIsSetPassword] = useState(false);
  const [code, setCode] = useState(["", "", "", "", ""]);
  const inputRefs = useRef([]);

  const handleChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(0, 1);
    }

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleContinue = () => {
    const enteredCode = code.join("");
    if (enteredCode.length === 5) {
      console.log("Code entered:", enteredCode);
    }
    setIsSetPassword(true);
  };

  return (
    <>
      {isSetPassword ? (
        <SetNewPassword onClose={() => setIsSetPassword(false)} />
      ) : (
        <div className="flex justify-center items-center">
          <div className="w-full max-w-2xl">
            <div className="bg-white rounded-3xl shadow-xl border-4 border-[#4a9fd8] p-8 md:p-12">
              <p className="text-xl text-center font-semibold text-black mb-2">
                Password reset
              </p>

              <p className="text-center text-sm mb-3">
                we sent a code to{" "}
                <span className="font-semibold">asbvc@gmail.com</span>, Enter
                the code
              </p>

              <div className="flex justify-center gap-3 md:gap-4 mb-4 mt-3">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 md:w-14 md:h-14 text-center text-2xl font-semibold border border-black rounded-xl focus:border-[#4a9fd8] focus:outline-none focus:ring-2 focus:ring-[#4a9fd8]/20 transition-all"
                  />
                ))}
              </div>

              <p className="text-center text-[#9C9C9C] mb-3">
                Didn't receive the code?{" "}
                <button className="text-black font-semibold ">
                  Click here
                </button>
              </p>

              <div className=" flex justify-center items-center ">
                <button
                  onClick={handleContinue}
                  style={{
                    background:
                      "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                  }}
                  className=" text-white font-semibold px-4 py-2 rounded-4 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Continue
                </button>
              </div>

              <button
                onClick={() => onClose()}
                className="w-full text-[#9C9C9C] mt-3 flex items-center justify-center gap-2 transition-colors focus:outline-none"
              >
                <i
                  class="fa-solid fa-arrow-left-long"
                  style={{ color: "#9C9C9C" }}
                ></i>
                <p className=" text-[#9C9C9C] mb-0 ">Back to login</p>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
