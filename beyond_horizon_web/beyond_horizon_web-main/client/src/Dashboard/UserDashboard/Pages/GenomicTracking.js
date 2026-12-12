import React, { useState } from "react";
import {
  Activity,
  Clock,
  FileText,
} from "lucide-react";
import DashboardLayout from "../DashboardLayout";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

export default function GenomicTracking() {
  const [isLocked, setIsLocked] = useState(true);
  const steps = [
    { label: "Panel Purchase", date: "Completed Oct 12", completed: true },
    { label: "Dispatched", date: "Completed Oct 12", completed: true },
    { label: "Delivered", date: "Completed Oct 12", completed: true },
    { label: "Collected", date: "Completed Oct 12", completed: true },
    { label: "At Lab", date: "Completed Oct 12", completed: true },
    { label: "Sequencing", date: "Completed Oct 12", completed: true },
    { label: "Processing", date: "", completed: false, current: true },
  ];

  function NextArrow(props) {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          width: "35px",
          height: "35px",
          borderRadius: "50%",
          border: "2px solid #000000",
          cursor: "pointer",
          zIndex: 1,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
        onClick={onClick}
      >
        <i
          className="fa-solid fa-chevron-right"
          style={{
            color: "#112c63",
            fontSize: "16px",
            translate: "-10px",
          }}
        ></i>
      </div>
    );
  }

  function PrevArrow(props) {
    const { className, style, onClick } = props;
    return (
      <div
        className={className}
        style={{
          ...style,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          width: "35px",
          height: "35px",
          borderRadius: "50%",
          border: "2px solid #000000",
          cursor: "pointer",
          zIndex: 1,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
        onClick={onClick}
      >
        <div>
          <i
            className="fa-solid fa-chevron-left"
            style={{
              color: "#112c63",
              fontSize: "16px",
              translate: "-10px",
            }}
          ></i>
        </div>
      </div>
    );
  }

  var settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#e8ebf5] p-[20px] font-sans text-black">
        <div className="max-w-5xl mx-auto">
          <div className="w-100 flex justify-between items-start">
            <div
              style={{
                background:
                  "radial-gradient(23.75% 352.5% at 65.28% 270%, #0D4F8F 0%, rgba(115, 115, 115, 0) 100%)",
              }}
            >
              <p className="text-xl font-semibold mb-1">
                {isLocked
                  ? "Genomic Journey Tracking"
                  : "Welcome back, BH-1239018"}
              </p>
              <p className="text-gray-600 text-sm">
                {isLocked
                  ? "Track your sample status and complete mandatory steps to unlock your dashboard."
                  : "Track your genetic analysis and consultation progress."}
              </p>
            </div>
            <div className="relative">
              <i class="fa-solid fa-bell fa-xl"></i>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                3
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm  mb-3 ">
            <div
              className="flex md:flex-row flex-col gap-3 md:gap-0 justify-between items-start mb-2 p-[20px]"
              style={{ borderBottom: "2px solid #00000050" }}
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] rounded-full"></div>
                  <p className="text-xl font-semibold mb-0">
                    Status: DNA Sequencing & Processing
                  </p>
                </div>
                <p className="text-gray-600 text-sm mb-0">
                  Your sample is currently at the lab being analyzed.
                </p>
              </div>
              <div className="md:text-right">
                <p className="text-xs text-gray-500 mb-1">
                  EST. REPORT DELIVERY
                </p>
                <p className="text-xl font-semibold text-gray-900 mb-0">
                  October 24, 2023
                </p>
                <p className="text-xs text-gray-500">
                  Within 4 weeks from lab dispatch
                </p>
              </div>
            </div>

            <div
              className="relative mb-2 p-[20px] overflow-x-auto shrink-0"
              style={{ borderBottom: "2px solid #00000050" }}
            >
              <div className="flex justify-between items-start overflow-x-auto">
                {steps.map((step, index) => (
                  <div
                    key={index}
                    className="w-100 px-[15px] md:px-[0px] flex flex-col whitespace-nowrap items-center relative"
                    style={{ width: "14%" }}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center z-10 ${
                        step.completed
                          ? "bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] text-white"
                          : step.current
                          ? "bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white"
                          : "bg-gray-200 text-gray-400"
                      }`}
                    >
                      {step.completed ? (
                        <i class="fa-solid fa-check"></i>
                      ) : step.current ? (
                        <i class="fa-solid fa-arrows-rotate"></i>
                      ) : (
                        <i class="fa-solid fa-arrows-rotate"></i>
                      )}
                    </div>

                    {index < steps.length - 1 && (
                      <div
                        className={`absolute top-6 left-[50%] w-full h-0.5 ${
                          step.completed
                            ? "bg-[#1e3a8a]"
                            : "border-t-2 border-dashed border-gray-300"
                        }`}
                        style={{ transform: "translateY(-50%)" }}
                      ></div>
                    )}
                    <p className="text-sm font-medium mt-2 text-center mb-1">
                      {step.label}
                    </p>
                    <p className="text-sm text-gray-500 text-center mb-0">
                      {step.date}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-4 py-[20px] px-[30px] ">
              <p className="text-sm mb-2">
                Week 3 of 4 - Approaching completion
              </p>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4 ">
                <div
                  className="bg-gray-800 h-2 rounded-full"
                  style={{ width: "85%" }}
                ></div>
              </div>
              <div className="flex items-start gap-2 text-sm text-gray-500">
                <i class="fa-solid fa-circle-exclamation"></i>
                <p className="mb-0">
                  Your genetic report is almost ready. We expect to deliver it
                  by October 24.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-[20px]">
            <p className="text-2xl font-semibold text-gray-900 mb-4">
              Action Required
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-[#A2A2A2] rounded-xl p-[15px] shadow-md relative">
                <div className="absolute top-5 right-5">
                  <div className="w-[35px] h-[35px] bg-[#13C82863] rounded-full flex items-center justify-center">
                    <i class="fa-solid fa-check"></i>
                  </div>
                </div>
                <p className="text-xl font-semibold mb-2">Consent Form</p>
                <p className=" text-gray-600 mb-4">
                  Legal authorization for DNA processing.
                </p>
                <p className="text-sm text-green-600 font-medium">Completed</p>
              </div>

              <div className="border border-[#A2A2A2] rounded-xl p-[15px] shadow-md relative">
                <div className="absolute top-5 right-5">
                  <div className="w-[35px] h-[35px] bg-[#13C82863] rounded-full flex items-center justify-center">
                    <i class="fa-solid fa-check"></i>
                  </div>
                </div>
                <p className="text-xl font-semibold mb-2">
                  Health Questionnaire
                </p>
                <p className=" text-gray-600 mb-4">
                  Lifestyle and medical history data.
                </p>
                <p className="text-sm text-green-600 font-medium">Completed</p>
              </div>

              <div className=" bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] p-[3px] rounded-xl ">
                <div className="bg-white rounded-xl p-[20px] relative">
                  <div className="absolute top-5 right-5">
                    <div className="w-3 h-3 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] rounded-full"></div>
                  </div>
                  <p className="text-xl font-semibold mb-2">
                    Blood Biomarker Report
                  </p>
                  <p className=" text-gray-600 mb-4">
                    Upload a recent report (last 12 months) to correlate with
                    genomic data.
                  </p>
                  <button className="w-full bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white font-medium py-2 rounded-4 transition-colors">
                    Upload Report
                  </button>
                </div>
              </div>

              <div className="border border-[#A2A2A2] rounded-xl p-[15px] shadow-md relative flex flex-col justify-between">
                <div>
                  <p className="text-xl font-semibold mb-2">
                    Geneticist Consultation
                  </p>
                  <p className="text-gray-600 mb-4">
                    Book your onboarding session.
                  </p>
                </div>
                <div>
                  <button
                    className="w-full bg-[#DFDFDF] py-2 rounded-4 flex items-center justify-center gap-2 cursor-not-allowed"
                    disabled
                  >
                    <i
                      class="fa-solid fa-lock"
                      style={{ color: "#707070" }}
                    ></i>
                    <p className=" text-[#707070] mb-0 ">
                      Available after DNA Report
                    </p>
                  </button>
                </div>
              </div>
            </div>
            <p className="text-sm mb-0 text-gray-500 mt-3">
              Required to unlock nutrition plan.
            </p>

            {isLocked && (
              <div className="relative">
                <div className="filter blur-sm pointer-events-none select-none opacity-50 ">
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div className="bg-white rounded-xl shadow-sm p-[20px] h-[70px]"></div>
                    <div className="bg-white rounded-xl shadow-sm p-[20px] h-[70px]"></div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div className="bg-white rounded-xl shadow-sm p-[20px] h-[30px]"></div>
                    <div className="bg-white rounded-xl shadow-sm p-[20px] h-[30px]"></div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm mb-3 h-[90px]"></div>
                  <div className="bg-white rounded-xl shadow-sm mb-3 h-[100px]"></div>
                </div>

                <div className="absolute inset-0 flex items-center justify-center bg-opacity-30">
                  <div className="text-center rounded-xl max-w-md mx-4">
                    <div className="flex justify-center items-center">
                      <img src="/assets/images/icons/Lock.svg" />
                    </div>
                    <p className="text-2xl font-medium mb-2">
                      Dashboard Locked
                    </p>
                    <p className="text-gray-600 mb-2">
                      Your personalized dashboard is generating. It will unlock
                      automatically once your DNA Report is ready and your Blood
                      Report is uploaded.
                    </p>
                    <button
                      onClick={() => setIsLocked(false)}
                      className="font-semibold underline"
                    >
                      View Action Required
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          {!isLocked && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-2 mt-5">
                <div className="bg-white rounded-xl p-[20px] border border-[#A2A2A2]">
                  <div className="flex justify-between items-start mb-2">
                    <span className=" text-gray-700 mb-0">Active Panel</span>
                    <Activity className="w-6 h-6 text-green-500" />
                  </div>
                  <p className="text-xl font-semibold mb-1">Basic plan</p>
                  <p className=" text-[#00000099] mb-3">
                    Kit Number: PNL-2023-88A
                  </p>
                  <span className="inline-block border-2 border-[#0DBC21] bg-[#E2FFE5] text-[#0DBC21] px-2 py-2 text-sm rounded-full">
                    Active
                  </span>
                </div>

                <div className="bg-white rounded-xl p-[20px] border border-[#A2A2A2]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-gray-700 mb-0">Current Stage</span>
                    <Clock className="w-5 h-5 text-blue-500" />
                  </div>
                  <p className="text-xl font-semibold mb-1">
                    Genetic Consultation
                  </p>
                  <p className="text-sm text-gray-600 mb-3">Phase</p>
                  <p className="text-[#00000099] mb-3">Awaiting booking</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: "50%" }}
                    ></div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-[20px] border border-[#A2A2A2]">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-gray-700 mb-0">Reports Ready</span>
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <p className="text-xl font-semibold mb-1">4/6</p>
                  <p className="text-[#00000099] mb-3">
                    Updated automatically 2 hours ago
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="bg-white flex flex-col justify-between rounded-xl p-[30px] border border-[#A2A2A2]">
                  <div>
                    <p className="text-2xl font-semibold mb-1">My DNA Report</p>
                    <p className="text-lg text-[#00000099] mb-4">
                      Comprehensive genetic analysis & biomarkers.
                    </p>
                  </div>
                  <a href="#" className=" flex items-center gap-1 mb-0">
                    <p className="font-medium mb-0 text-[#041536] hover:text-[#112D63]">
                      View Report
                    </p>
                    <div>
                      {" "}
                      <i
                        class="fa-solid fa-arrow-right"
                        style={{ width: "2px", color: "#041536" }}
                      ></i>
                    </div>
                  </a>
                </div>

                <div className="bg-white flex flex-col justify-between rounded-xl p-[30px] flex flex-col justify-between border border-[#112D63]">
                  <div>
                    <p className="text-2xl font-semibold mb-1">
                      Genomic Wellness Plan
                    </p>
                    <p className="text-lg text-[#00000099] mb-4">
                      Actionable health insights based on your DNA.
                    </p>
                  </div>
                  <a href="#" className=" flex items-center gap-1 mb-0">
                    <p className="font-medium mb-0 text-[#041536] hover:text-[#112D63]">
                      View Wellness plan
                    </p>{" "}
                    <i
                      class="fa-solid fa-arrow-right fa-sm"
                      style={{ width: "2px", color: "#041536" }}
                    ></i>
                  </a>
                </div>
              </div>

              <div className="bg-white border border-[#A2A2A2] rounded-xl shadow-sm mb-4">
                <div className="bg-[#DFDFDF] border-b border-[#A2A2A2] px-5 py-3 rounded-t-xl">
                  <p className="text-2xl font-semibold mb-0">
                    Specialist Consultations
                  </p>
                </div>
                <div className="py-[25px] px-[20px] md:px-[40px]">
                  <div className="flex items-center justify-between mb-4 pb-4 ">
                    <div className="flex items-center gap-3">
                      <div className="">
                        <img src="/assets/images/icons/user.svg" />
                      </div>
                      <div>
                        <p className="font-semibold mb-0 text-2xl">
                          Geneticist Consultation
                        </p>
                        <p className="text-sm text-gray-600">
                          Step 1: Review your DNA findings.
                        </p>
                      </div>
                    </div>
                    <button className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE]  text-white px-3 py-2 rounded-4 font-medium">
                      Book Session
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 opacity-50">
                      <div className="">
                        <img src="/assets/images/icons/Lock.svg" />
                      </div>
                      <div>
                        <p className="mb-0 text-2xl font-semibold text-[#0000004D]">
                          Nutrigenomist Consultation
                        </p>
                        <p className="text-sm text-[#0000005E] mb-0">
                          Step 2: Unlocks after Geneticist session.
                        </p>
                      </div>
                    </div>
                    <button
                      className="bg-gray-300 text-gray-600 px-3 py-2 rounded-4 font-medium cursor-not-allowed"
                      disabled
                    >
                      Locked
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#A2A2A2] shadow-sm p-[20px] mb-4">
                <p className="text-xl font-semibold mb-3">
                  Your Genetic Journey
                </p>
                <Slider {...settings} className="h-100">
                  {/* <div className="flex gap-4 overflow-x-auto pb-2"> */}
                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <p className="mb-0 text-[#0DBC21]">COMPLETED</p>
                        <span className="text-xs font-semibold w-5 h-5 text-green-600 bg-[#13C82863] rounded-pill flex justify-center items-center">
                          <i class="fa-solid fa-check"></i>
                        </span>
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        DNA Report Generated
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Generated on Oct 25, 2023
                      </p>
                      <button className="mx-auto px-4 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2">
                        Download Report
                      </button>
                    </div>
                  </div>
                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className=" text-[#FF5858] ">PENDING</span>
                        <img
                          src="/assets/images/icons/Livevideo.svg"
                          className="w-5"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        1st Geneticist Consultation
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Due in 7 days
                      </p>
                      <button className="mx-auto px-4 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2">
                        Book Now
                      </button>
                    </div>
                  </div>
                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600 ">UPCOMING</span>
                        <i class="fa-solid fa-clipboard-list"></i>
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        Genetic Wellness Plan
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Last Updated:--
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600">UPCOMING</span>
                        <img
                          src="/assets/images/icons/Livevideo2.svg"
                          className="w-5"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        1st Nutrigenomist Consultation
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Last Updated:--
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600">UPCOMING</span>
                        <img
                          src="/assets/images/icons/Tasklist2.svg"
                          className="w-[25px]"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        Nutrigenetics Diet Chart
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Personalized health nudges
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600">UPCOMING</span>
                        <img
                          src="/assets/images/icons/AddReminder.svg"
                          className="w-[25px]"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        Follow-up Reminders
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Unlocks after Nutrigenomist Consult
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600">UPCOMING</span>
                        <img
                          src="/assets/images/icons/Timesheet.svg"
                          className="w-[25px]"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        3 Months Check-in
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Unlocks after Wellness plan
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  <div className="px-[10px] h-100">
                    <div className=" border border-[#A2A2A2] shadow-md h-100 rounded-lg p-[20px]">
                      <div className="flex justify-between items-center gap-2 mb-3">
                        <span className="text-gray-600">UPCOMING</span>
                        <img
                          src="/assets/images/icons/Tear-Off Calendar.svg"
                          className="w-[25px]"
                        />
                      </div>
                      <p className="font-semibold text-xl mb-1">
                        Quarterly Geneticist Consultation
                      </p>
                      <p className="text-sm text-gray-500 mb-3">
                        Unlocks after Wellness plan
                      </p>
                      <button
                        className="mx-auto px-4 bg-[#DFDFDF] text-white py-2 rounded-pill text-sm flex items-center justify-center gap-2"
                        disabled
                      >
                        <p className=" text-black mb-0 ">Wait for Consult</p>
                      </button>
                    </div>
                  </div>

                  {/* <div className="flex items-center justify-center min-w-[50px]">
                      <button className="w-10 h-10 border-2 border-gray-300 rounded-full flex items-center justify-center hover:bg-gray-50">
                        <ChevronRight className="w-5 h-5 text-gray-600" />
                      </button>
                    </div> */}
                  {/* </div> */}
                </Slider>
              </div>

              <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-2xl py-[10px] px-[20px] mb-4 flex justify-between items-center">
                <div className="text-white">
                  <p className="text-2xl text-white font-semibold mb-0">
                    Premium Supplements
                  </p>
                  <p className="text-white mb-0 text-lg">
                    Personalized based your biomarkers.
                  </p>
                </div>
                <button className="bg-white text-gray-900 px-5 py-2 rounded-pill font-medium ">
                  Visit Store
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#A2A2A2] shadow-sm p-[25px]">
                <p className="text-2xl font-semibold mb-4">Daily Insights</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-[#1E1E21] text-white rounded-xl p-[25px]">
                    <p className="text-[#FFFFFF80] font-medium mb-2 text-lg">
                      Did you know?
                    </p>
                    <p className="text-sm text-white mb-0 leading-relaxed">
                      Your ACTN3 genotype suggests you recover faster from
                      explosive exercises than endurance training.
                    </p>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-[25px]">
                    <div className="flex items-start gap-2 mb-2">
                      <img
                        src="/assets/images/icons/Coffeecup.svg"
                        className="w-[25px]"
                      />
                      <div>
                        <p className="text-sm font-semibold mb-2 text-xl">
                          Caffeine Sensitivity
                        </p>
                        <p className="text-sm text-gray-600 mb-0">
                          Based on CYP1A2, aim to stop caffeine intake by 2 PM
                          to avoid sleep disruption.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-200 rounded-xl p-[25px]">
                    <div className="flex items-start gap-2 mb-2">
                      <img
                        src="/assets/images/icons/Sun.svg"
                        className="w-[25px]"
                      />
                      <div>
                        <p className="text-sm font-semibold mb-2 text-xl">
                          Vitamin D Absorption
                        </p>
                        <p className="text-sm text-gray-600 mb-0">
                          Your VDR gene Indicates lower absorption. Include
                          fatty fish in today's lunch.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
