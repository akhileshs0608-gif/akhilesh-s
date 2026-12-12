import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function GeneticistLogin({ selectedRole, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login submitted:", { email, password });
  };

  const handleBack = () => {
    onClose();
  };

  return (
    <div className="w-100 vh-100 flex">
      <div className=" bg-[#EEF4FF] w-75 flex items-center justify-center px-[20px] py-[15px] md:px-[50px] md:py-[20px]">
        <div className="w-100 ">
          <div className="text-center">
            <div className="flex justify-center">
              <img
                src="/assets/images/icons/bhlogo.svg"
                style={{ width: "13rem" }}
              />
            </div>
          </div>
          <p className="text-center text-xl font-semibold text-[#2c3e50] mb-6">
            Sign in as
          </p>
          <div className="flex justify-center items-center">
            <div
              className="p-[3px] rounded-3 w-100 max-w-xl"
              style={{
                background: "linear-gradient(to right, #0062B9, #DA0000)",
              }}
            >
              <div className="bg-white rounded-3 shadow-lg p-[15px] md:p-[25px]">
                <div className="flex items-center mb-6">
                  <button onClick={handleBack} className="mr-4 text-black">
                    <i class="fa-solid fa-arrow-left-long"></i>
                  </button>
                  <div className="flex justify-center items-center flex-1 gap-2">
                    <img
                      src="/assets/images/icons/dna2.svg"
                      style={{ width: "45px" }}
                    />
                    <p className="text-xl font-semibold text-black mb-0">
                      {selectedRole === "geneticist"
                        ? "Geneticist"
                        : "Nutrigenomist"}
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

                  <div style={{ position: "relative", width: "250px" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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

                  <div className="flex justify-center pt-2">
                    <button
                      type="submit"
                      style={{
                        background:
                          "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                      }}
                      className="px-5 py-2 bg-gradient-to-r from-[#3b9fd8] to-[#d63447] text-white rounded-pill hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                    >
                      Sign in
                    </button>
                  </div>

                  <div className="text-center">
                    <button
                      onClick={() => navigate("/admin-forgotpassword")}
                      className="text-[#9C9C9C] text-sm transition-colors"
                    >
                      Forgot your password?
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="hidden lg:block relative overflow-hidden"
        style={{ width: "30%" }}
      >
        <img
          src={`/assets/images/${
            selectedRole === "nutrigenomist" ? "nutrilogin.svg" : "dnalogin.svg"
          }`}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </div>
  );
}
