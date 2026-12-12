import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes, faCheck } from "@fortawesome/free-solid-svg-icons";
import { SERVER_URL } from "../../config/config";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [showPopup, setShowPopup] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [steps, setSteps] = useState([]);
  const token = localStorage.getItem("token");

  const [menuItems, setMenuItems] = useState([]);
  const [userProgress, setUserProgress] = useState({
    hasPaidQuote: false,
    hasConsent: false,
    hasDNAFile: false,
    hasCompletedConsultation: false,
    isStage2Completed: false,
  });

  // All possible menu items
  const allMenuItems = [
    { name: "Dashboard", path: "/user/dashboard", stage: 1 },
    { name: "Book DNA Test", path: "/user/BookDnaTest", stage: 1 },
    { name: "Cart", path: "/user/cart-page", stage: 1 },
    { name: "Consent Form", path: "/user/ConsentForm/:id", stage: 2 },
    { name: "Notifications", path: "/user/notifications", stage: 3 },
    { name: "Payment History", path: "/user/PaymentHistory", stage: 3 },
    { name: "My Orders", path: "/user/MyOrders", stage: 3 },
    { name: "My Reports", path: "/user/MyReports", stage: 3 },
    { name: "Consultation", path: "/user/ConsultationDashboard", stage: 4 },
    { name: "Messages", path: "/consultation-chat", stage: 4 },
    { name: "Wellness Plan", path: "/wellness-plan", stage: 4 },

    // { name: "Supplements", path: "/user/Supplements", stage: 5 },
  ];

  const checkUserProgress = async () => {
    try {
      // 1. Check quotes for DNA kit booking
      const quoteRes = await axios.get(`${SERVER_URL}/api/user/get-all-quotes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const quotes = quoteRes.data?.quotes || [];
      const hasPaidQuote = quotes.some(
        (quote) => !["pending", "quoted", "cancelled"].includes(quote.status)
      );

      // 2. Check all uploaded files (consent, medical, blood)
      let files = [];
      try {
        const filesRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        files = filesRes.data?.data || [];
      } catch {
        files = [];
      }

      const hasConsent = files.some((file) => file.category === "consent");
      const hasMedical = files.some((file) => file.category === "medical");
      const hasBlood = files.some((file) => file.category === "blood");

      // 3. DNA report availability
      const hasDNAFile = quotes.some((quote) => quote.file_id !== null);

      // 4. Consultation completion
      let hasCompletedConsultation = false;
      try {
        const consultationRes = await axios.get(`${SERVER_URL}/api/user/check-consultation-status`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        hasCompletedConsultation = consultationRes.data?.hasCompletedConsultation || false;
      } catch {
        hasCompletedConsultation = false;
      }

      // 5. Questionnaire completion
      let answers = [];
      try {
        const ansRes = await axios.get(`${SERVER_URL}/api/user/getUserAnswers`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        answers = ansRes.data?.answers || [];
      } catch {
        answers = [];
      }

      const hasQuestionnaire = answers.length >= 60;
console.log("Questionnaire Answers Count:", answers.length, hasConsent, hasMedical, hasBlood);
      // ⭐ Stage 2 completion only when all four conditions are satisfied
      const isStage2Completed =
        hasConsent && hasQuestionnaire && hasMedical && hasBlood;

      setUserProgress({
  hasPaidQuote,
  hasConsent,
  hasDNAFile,
  hasCompletedConsultation,
  isStage2Completed,
});


      // Determine current stage
      let currentStage = 1;

      if (hasCompletedConsultation) {
        currentStage = 5;
      } else if (hasDNAFile) {
        currentStage = 4;
      } else if (isStage2Completed) {
        currentStage = 3;
      } else if (hasPaidQuote) {
        currentStage = 2;
      }

      // Update menu items
      const filteredMenu = allMenuItems.filter((item) => item.stage <= currentStage);
      setMenuItems(filteredMenu);

      console.log("User Progress:", {
        stage: currentStage,
        hasPaidQuote,
        hasConsent,
        hasMedical,
        hasBlood,
        hasQuestionnaire,
        hasDNAFile,
        hasCompletedConsultation,
      });

    } catch (error) {
      console.error("Error checking user progress:", error);
      setMenuItems(allMenuItems.filter((item) => item.stage === 1));
    }
  };

const isStage2 = userProgress.hasPaidQuote && !userProgress.isStage2Completed;



  // Keep your existing post-purchase requirements check
  const checkPostPurchaseRequirements = async () => {
    try {
      const quoteRes = await axios.get(`${SERVER_URL}/api/user/get-all-quotes`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const quotes = quoteRes.data?.quotes || [];
      const hasPaidQuote = quotes.some((quote) => quote.status === "paid");

      if (!hasPaidQuote) {
        setShowPopup(false);
        return;
      }

      let files = [];
      try {
        const filesRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        files = filesRes.data?.data || [];
      } catch {
        files = [];
      }

      const hasConsent = files.some((file) => file.category === "consent");
      const hasMedical = files.some((file) => file.category === "medical");
      const hasBlood = files.some((file) => file.category === "blood");

      const answersRes = await axios.get(`${SERVER_URL}/api/user/getUserAnswers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const answers = answersRes.data?.answers || [];
      const answerCount = answers.length;

      const stepsData = [
        {
          id: 1,
          title: "Consent Form",
          completed: hasConsent,
          path: "/user/ConsentForm/1",
        },
        {
          id: 2,
          title: "Health Questionnaire",
          completed: answerCount >= 60,
          path: "/user/ConsentForm/2",
        },
        {
          id: 3,
          title: "Medical Report",
          completed: hasMedical,
          path: "/user/ConsentForm/3",
        },
        {
          id: 4,
          title: "Blood Report",
          completed: hasBlood,
          path: "/user/ConsentForm/3",
        },
      ];

      setSteps(stepsData);

      // ✅ Find first incomplete step
      const firstIncomplete = stepsData.findIndex((step) => !step.completed);
      setActiveStep(firstIncomplete === -1 ? stepsData.length : firstIncomplete + 1);

      // ✅ Show popup only if any step is incomplete
      const allCompleted = stepsData.every((step) => step.completed);
      setShowPopup(!allCompleted);
    } catch (error) {
      console.error("Error checking post-purchase requirements:", error);
    }
  };

  useEffect(() => {
    checkUserProgress();
    checkPostPurchaseRequirements();
  }, [location.pathname]);

  const handleItemClick = (path) => {
    console.log("Clicked path:", path, isStage2);

    if (isStage2) {
      const allowedPaths = ["/user/ConsentForm", "/user/dashboard"];
      const isAllowed = allowedPaths.some(allowedPath => path.startsWith(allowedPath));
      
      if (!isAllowed) {
        navigate("/user/ConsentForm/1");
        setIsOpen(false);
        return;
      }
    }

    navigate(path);
    setIsOpen(false);
  };

const activeItem = menuItems.find((item) => {
  const startsWithPaths = ["/user/ConsentForm", "/user/dashboard"];
  
  const isStartsWithPath = startsWithPaths.some(path => 
    item.path.startsWith(path)
  );
  
  if (isStartsWithPath) {
    return location.pathname.startsWith(item.path.split('/').slice(0, 3).join('/'));
  }
  
  return item.path === location.pathname;
})?.name;

  return (
    <div className="relative flex-grow">
      {/* Stepper Progress Popup - Keep your existing popup code */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full mx-4 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <p className="text-lg font-semibold text-gray-900">Profile Completion</p>
              <button onClick={() => setShowPopup(false)}>
                <FontAwesomeIcon icon={faTimes} className="text-gray-600 text-xl" />
              </button>
            </div>

            {/* Horizontal Stepper */}
            <div className="relative flex items-center justify-between mb-8">
              <div className="absolute top-5 left-0 right-0 h-1 bg-gray-300"></div>
              <div
                className="absolute top-5 left-0 h-1 bg-[#0C4E91] transition-all duration-500"
                style={{ width: `${((activeStep - 1) / (steps.length - 1)) * 100}%` }}
              ></div>

              {steps.map((step, index) => (
                <div
                  key={index}
                  onClick={() => {
                    navigate(step.path);
                    setShowPopup(false);
                  }}
                  className={`relative z-10 flex flex-col items-center cursor-pointer`}
                >
                  <div
                    className={`w-10 h-10 flex items-center justify-center rounded-full text-white font-bold transition-all duration-300 ${step.completed
                      ? "bg-green-500"
                      : index + 1 === activeStep
                        ? "bg-[#0C4E91]"
                        : "bg-gray-300"
                      }`}
                  >
                    {step.completed ? <FontAwesomeIcon icon={faCheck} /> : index + 1}
                  </div>
                  <p className="mt-2 text-xs text-center w-20">{step.title}</p>
                </div>
              ))}
            </div>

            <div className="text-right">
              <button
                onClick={() => setShowPopup(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-3xl text-sm font-medium hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar Content - Keep your existing sidebar structure */}
      <button
        className={`lg:hidden absolute left-5 top-5 z-10 text-gray-600 transition-opacity duration-300 ${isOpen ? "opacity-0" : "opacity-100"
          }`}
        onClick={() => setIsOpen(true)}
      >
        <i className="fas fa-bars text-xl"></i>
      </button>

      <div className="lg:hidden block">
        <div
          className={`z-50 absolute left-0 bg-white shadow-sm min-h-screen flex flex-col py-3 transition-transform duration-300 ${isOpen ? "translate-x-0 w-56" : "-translate-x-[200px] lg:translate-x-0"
            }`}
        >
          <button
            className="lg:hidden mb-3 self-end pr-4"
            onClick={() => setIsOpen(false)}
          >
            <i className="fas fa-times text-xl text-gray-600"></i>
          </button>
          <nav className="w-full flex flex-col">
            {menuItems.map((item) => (
              <div
                key={item.name}
                onClick={() => handleItemClick(item.path)}
                className={`
    px-7 py-2.5 cursor-pointer transition-all duration-200 flex items-center space-x-3
    ${activeItem === item.name
                    ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white"
                    : "text-black hover:bg-gray-50 hover:text-blue-500"
                  }
    ${isStage2 && !item.path.startsWith("/user/ConsentForm")
                    ? "opacity-50 cursor-not-allowed"
                    : ""}
  `}
              >
                <span>{item.name}</span>
              </div>

            ))}
          </nav>
        </div>
      </div>

      <div className="lg:block hidden h-full w-full">
        <div className="w-full z-50 bg-white shadow-sm h-full flex flex-col py-6">
          <nav className="w-full flex flex-col space-y-2">
            {menuItems.map((item) => (
              <div
                key={item.name}
                onClick={() => handleItemClick(item.path)}
                className={`
    px-7 py-2 cursor-pointer transition-all duration-200 flex items-center space-x-3
    ${activeItem === item.name
                    ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white font-semibold"
                    : "text-black hover:bg-gray-50 hover:text-blue-500"
                  }
    ${isStage2 && !item.path.startsWith("/user/ConsentForm")
                    ? "opacity-50 cursor-not-allowed"
                    : ""}
  `}
              >
                <span>{item.name}</span>
              </div>

            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;