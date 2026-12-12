import React, { useEffect, useState } from "react";
import DashboardLayout from "../../DashboardLayout";
import { useLocation, useNavigate } from "react-router-dom";

export default function OnlineMeetingtype() {
  const navigate = useNavigate();
  const location = useLocation();

  // 🧩 Load meeting data either from navigation state or sessionStorage
  const savedData = JSON.parse(sessionStorage.getItem("meetingData") || "{}");
  const { consultantId, selectedDate, selectedTime } =
    location.state || savedData;

  // 🧠 Persist to sessionStorage (so even if user refreshes or comes back, it's safe)
  useEffect(() => {
    if (consultantId && selectedDate && selectedTime) {
      sessionStorage.setItem(
        "meetingData",
        JSON.stringify({ consultantId, selectedDate, selectedTime })
      );
    }
  }, [consultantId, selectedDate, selectedTime]);

  // 🧩 Local states for selections
  const [meetingType, setMeetingType] = useState("online");
  const [meetingTool, setMeetingTool] = useState("google_meet");

  // 🧭 Handle Continue button
  const handleContinue = () => {
    const dataToPass = {
      consultantId,
      selectedDate,
      selectedTime,
      meetingType,
      meetingTool,
    };
    sessionStorage.setItem("meetingData", JSON.stringify(dataToPass));
    navigate("/consultation-booking", { state: dataToPass });
  };

  return (
    <DashboardLayout>
      <div className="p-[20px]">
        <button
          onClick={() =>
            navigate(`/user/appointment-booking/${consultantId}`)
          }
          className="text-black fw-medium"
        >
          <i className="fa-solid fa-arrow-left-long"></i> Back to Time Selection
        </button>

        <div className="mt-3 bg-white rounded-xl">
          <div className="flex flex-col-reverse md:flex-row justify-between items-center">
            <div className="ps-4 py-2">
              <p className="mb-0 text-xl text-black font-medium">
                Select Meeting Preference
              </p>
              <p className="mb-0 font-medium text-sm">
                Choose how you’d like to meet with your consultant
              </p>
            </div>
            <div
              className="flex text-white rounded-tr-xl rounded-bl-xl w-[100%] md:w-auto"
              style={{
                background:
                  "linear-gradient(229.38deg, #5CB2FE 15.42%, #0040AB 83.74%)",
              }}
            >
              <div className="w-28 rounded-tr-xl rounded-bl-xl overflow-hidden">
                <img
                  src="https://img.freepik.com/free-photo/young-bearded-man-with-striped-shirt_273609-5677.jpg?w=740&q=80"
                  className="w-full h-full object-cover"
                  alt="Consultant"
                />
              </div>
              <div className="px-4 py-3 font-semibold">
                <p className="mb-0 text-2xl">Dr. Wells</p>
                <p className="mb-0">Wellness & Lifestyle</p>
              </div>
            </div>
          </div>

          <div className="p-4">
            {/* Meeting Type Selection */}
            <p className="text-xl text-black font-semibold">Meeting Type</p>
            <div className="w-[100%] lg:w-[70%]">
              {/* Online Meeting */}
              <div
                className="py-2 px-6 rounded-xl flex items-center gap-3 cursor-pointer"
                style={{
                  border:
                    meetingType === "online" ? "2px solid #0040AB" : "1px solid black",
                }}
                onClick={() => setMeetingType("online")}
              >
                <input
                  type="radio"
                  checked={meetingType === "online"}
                  onChange={() => setMeetingType("online")}
                  className="scale-[1.5] lg:scale-[2]"
                />
                <div className="lg:px-4">
                  <i className="fa-solid fa-video text-xl md:text-3xl text-blue-800"></i>
                </div>
                <div>
                  <p className="text-xl font-medium mb-0 text-black">
                    Online Meeting
                  </p>
                  <p className="font-medium mb-0">
                    Video call via your preferred platform
                  </p>
                </div>
              </div>

              {/* In-person Meeting */}
              {/* <div
                className="mt-3 py-2 px-6 rounded-xl flex items-center gap-3 cursor-pointer"
                style={{
                  border:
                    meetingType === "inperson"
                      ? "2px solid #0040AB"
                      : "1px solid black",
                }}
                onClick={() => setMeetingType("inperson")}
              >
                <input
                  type="radio"
                  checked={meetingType === "inperson"}
                  onChange={() => setMeetingType("inperson")}
                  className="scale-[1.5] lg:scale-[2]"
                />
                <div className="lg:px-4">
                  <i className="fa-solid fa-location-dot text-xl md:text-3xl text-blue-800"></i>
                </div>
                <div>
                  <p className="text-xl font-medium mb-0 text-black">
                    In-person Meeting
                  </p>
                  <p className="font-medium mb-0">
                    Meet at consultant’s office
                  </p>
                </div>
              </div> */}
            </div>

            {/* Meeting Tool Selection */}
            <p className="mt-4 text-xl text-black font-semibold">
              Select Online Meeting Tool
            </p>
            <div className="w-[100%] md:w-[35%]">
              {["google_meet","teams"].map((tool) => (
                <div
                  key={tool}
                  className="mt-2 py-2 px-6 rounded-xl flex items-center gap-3 cursor-pointer"
                  style={{
                    border:
                      meetingTool === tool
                        ? "2px solid #0040AB"
                        : "1px solid black",
                    opacity: meetingType === "inperson" ? 0.5 : 1,
                  }}
                  onClick={() =>
                    meetingType === "online" && setMeetingTool(tool)
                  }
                >
                  <input
                    type="radio"
                    checked={meetingTool === tool}
                    onChange={() =>
                      meetingType === "online" && setMeetingTool(tool)
                    }
                    disabled={meetingType === "inperson"}
                    className="scale-[1.5] lg:scale-[2]"
                  />
                  <div>
                    <p className="text-xl font-medium mb-0 text-black capitalize">
                      {tool.replace("_", " ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Button */}
            <div className="flex justify-end">
              <button
                onClick={handleContinue}
                className="mt-3 px-4 py-2 rounded-4 text-white font-medium"
                style={{
                  background:
                    "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                }}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
