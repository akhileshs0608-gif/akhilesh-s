import React, { useState } from "react";
import GeneticistLogin from "./GeneticistLogin";

export default function SignInPage() {
  const [selectedRole, setSelectedRole] = useState(null);

  return (
    <div>
      {!selectedRole ? (
        <div className="min-h-screen bg-[#EEF4FF] text-black flex items-center justify-center p-4">
          <div className="w-full max-w-4xl">
            <div className="text-center">
              <div className="flex justify-center">
                <img
                  src="/assets/images/icons/bhlogo.svg"
                  style={{ width: "14rem" }}
                />
              </div>
            </div>

            <p
              className="text-center fw-semibold "
              style={{ marginBottom: "30px" }}
            >
              Sign in as
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-lg mx-auto">
              <div
                className="p-[3px] group transform duration-300 hover:scale-110 rounded overflow-hidden shadow-md hover:shadow-xl"
                style={{
                  background:
                    "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                }}
              >
                <button
                  onClick={() => setSelectedRole("geneticist")}
                  className="w-100 bg-white rounded "
                >
                  <div className="p-[35px] flex items-center justify-center bg-white">
                    <img src="/assets/images/icons/dna2.svg" className="w-50" />
                  </div>
                  <div
                    className=" py-3 px-5 "
                    style={{
                      backgroundImage:
                        "linear-gradient(to bottom, #041536,#112D63,#1A4392)",
                    }}
                  >
                    <p className="text-white fw-medium text-center mb-0">
                      Geneticist
                    </p>
                  </div>
                </button>
              </div>

              <div
                className="p-[3px] rounded overflow-hidden shadow-md hover:shadow-xl group transform duration-300 hover:scale-110 "
                style={{
                  background:
                    "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9  74.14%)",
                }}
              >
                <button
                  onClick={() => setSelectedRole("nutrigenomist")}
                  className="w-100 bg-white rounded transition-all duration-300 transform "
                >
                  <div className="p-[35px] flex items-center justify-center bg-white">
                    <img
                      src="/assets/images/icons/Tasklist.svg"
                      className="w-50"
                    />
                  </div>
                  <div
                    className=" py-3 px-5 "
                    style={{
                      backgroundImage:
                        "linear-gradient(to bottom, #041536,#112D63,#1A4392)",
                    }}
                  >
                    <p className="text-white fw-medium mb-0 text-center">
                      Nutrigenomist
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <GeneticistLogin
          selectedRole={selectedRole}
          onClose={() => setSelectedRole(null)}
        />
      )}
    </div>
  );
}
