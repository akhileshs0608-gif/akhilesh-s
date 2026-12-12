// import React, { useState, useEffect,useRef } from "react";
// import axios from "axios";
// import { SERVER_URL } from "../../../config/config";
// import toast from "react-hot-toast";
// import { useNavigate } from "react-router-dom";

// const QuestionnaireForm = ({onComplete}) => {

//   const [sections, setSections] = useState([]);
//   const [answers, setAnswers] = useState({});
//   const [currentSection, setCurrentSection] = useState(1);
//   const [tempAnswers, setTempAnswers] = useState({});
//   const [loading, setLoading] = useState(false);
//   const navigate = useNavigate();
//   const topRef = useRef(null);

//   // Scroll to top when currentSection changes
//   useEffect(() => {
//     if (topRef.current) {
//       topRef.current.scrollIntoView({ behavior: 'smooth' });
//     }
//   }, [currentSection]);
//   const token = localStorage.getItem("token");

//   useEffect(() => {
//     fetchQuestionnaire();
//     fetchSavedAnswers(currentSection);
//   }, [currentSection]);

//   const fetchQuestionnaire = async () => {
//     try {
//       const res = await axios.get(`${SERVER_URL}/api/user/get-user-questionnaire`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       if (res.data.success) {
//         setSections(res.data.data);
//       }
//     } catch (error) {
//       console.error("Error fetching questionnaire:", error);
//     }
//   };

//   const fetchSavedAnswers = async (sectionId) => {
//     try {
//       const res = await axios.get(`${SERVER_URL}/api/user/get-user-answers/${sectionId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (res.data.success) {
//         const saved = {};
//         res.data.data.forEach((r) => {
//           saved[r.question_id] = r.answer_text;
//         });
//         setAnswers((prev) => ({ ...prev, ...saved }));
//       }
//     } catch (error) {
//       console.error("Error fetching saved responses:", error);
//     }
//   };

// const handleChange = (questionId, value, questionType) => {
//   if (questionType === 'radio' || value === 'Yes' || value === 'No') {
//     setAnswers((prev) => {
//       const currentValue = prev[questionId];
//       let existingArray = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];      
//       if (value === 'Yes') {
//         existingArray = existingArray.filter(v => v !== 'No');
//       } else if (value === 'No') {
//         existingArray = existingArray.filter(v => v !== 'Yes');
//       }
      
//       if (existingArray.includes(value)) {
//         existingArray = existingArray.filter(v => v !== value);
//       } else {
//         existingArray.push(value);
//       }
//       return { ...prev, [questionId]: existingArray };
//     });
//   } else {
//     setAnswers((prev) => {
//       const existing = prev[questionId] || [];
//       const updated = existing.includes(value)
//         ? existing.filter((v) => v !== value)
//         : [...existing, value];
//       return { ...prev, [questionId]: updated };
//     });
//   }
// };
//   const handleTempChange = (questionId, value) => {
//     setTempAnswers((prev) => ({ ...prev, [questionId]: value }));
//   };
//   const handleBlur = (questionId) => {
//     if (tempAnswers[questionId]) {
//       setAnswers((prev) => ({ ...prev, [questionId]: tempAnswers[questionId] }));
//     }
//   };
// const handleSave = async (redirectAfterSave = false) => {
//   try {
//     setLoading(true);
//     const section = sections.find((s) => s.id === currentSection);

//     const unanswered = section.questions.filter((q) => !answers[q.id]);
//     if (unanswered.length > 0) {
//       toast.error("Please answer all questions before submitting!");
//       return false;
//     }

//     const responses = section.questions.map((q) => ({
//       question_id: q.id,
//       answer_text: Array.isArray(answers[q.id])
//         ? answers[q.id].join(", ")
//         : answers[q.id] || "",
//     }));

//     await axios.post(
//       `${SERVER_URL}/api/user/save-user-questionnaire`,
//       { section_id: currentSection, responses },
//       { headers: { Authorization: `Bearer ${token}` } }
//     );

//     if (redirectAfterSave) {
//       if(onComplete) onComplete()
//       navigate("/user/ConsentForm/3");
//     }
    
//     return true; 
//   } catch (error) {
//     console.error("Error saving section:", error);
//     toast.error("Failed to save section!");
//     return false; 
//   } finally {
//     setLoading(false);
//   }
// };

//   const handleNext = async () => {
//   const saved = await handleSave();
//   if (saved) {
//     setCurrentSection((prev) => prev + 1);
//   }
// };

//   const handlePrevious = () => {
//     if (currentSection > 1) setCurrentSection((prev) => prev - 1);
//   };

//   return (
//     <div className="min-h-screen pb-[20px] px-[20px] text-black">
//       <div ref={topRef}></div>

//       <div className="">
//         {sections
//           .filter((s) => s.id === currentSection)
//           .map((section) => (
//             <div
//               key={section.id}
//               className="bg-white rounded-xl shadow-sm border px-8 py-3 mb-6"
//             >
//               <p className="text-xl font-medium mb-8">{section.title}</p>

//               {section.questions.map((q) => (
//                 <div key={q.id} className="mb-8">
//                   <p className="font-medium mb-4">
//                     {q.id}. {q.question_text}{" "}
//                     <span className="text-red-500">*</span>
//                   </p>

//                   {q.type !== "text" && !Array.isArray(answers[q.id]) && answers[q.id] ? (
//   <p className="text-green-700 font-semibold bg-green-50 p-2 rounded-md">
//     Your Answer: {answers[q.id]}
//   </p>
// ) : q.type === "text" ? (
//   <input
//     type="text"
//     value={tempAnswers[q.id] ?? answers[q.id] ?? ""}
//     onChange={(e) => handleTempChange(q.id, e.target.value)}
//     onBlur={() => handleBlur(q.id)}
//     className="w-full border rounded-md p-2"
//     placeholder="Enter your answer"
//   />
// ) : (
//   <div className="space-y-3 flex flex-col">
//     {q.options.map((opt) => {
//       const currentAnswers = answers[q.id];
//       const isArray = Array.isArray(currentAnswers);
//       const isSelected = isArray 
//         ? currentAnswers.includes(opt.option_text)
//         : currentAnswers === opt.option_text;
      
//       let isDisabled = false;
//       if (opt.option_text === 'Yes' && isArray && currentAnswers.includes('No')) {
//         isDisabled = true;
//       } else if (opt.option_text === 'No' && isArray && currentAnswers.includes('Yes')) {
//         isDisabled = true;
//       }
      
//       return (
//         <label
//           key={opt.id}
//           className={`flex items-center ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
//         >
//           <input
//             type="checkbox"
//             value={opt.option_text}
//             checked={isSelected}
//             onChange={(e) => handleChange(q.id, e.target.value, 'mixed')}
//             disabled={isDisabled}
//             className={`w-4 h-4 text-black/80 border-gray-300 ${isDisabled ? 'cursor-not-allowed' : ''}`}
//           />
//           <span className={`text-black/80 ml-3 text-sm ${isDisabled ? 'text-gray-400' : ''}`}>
//             {opt.option_text}
//           </span>
//         </label>
//       );
//     })}
//   </div>
// )}
//                 </div>
//               ))}

//               <div className="flex justify-between mt-6">
//                 {currentSection > 1 && (
//   <div
//     onClick={!loading ? handlePrevious : undefined}
//     className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm p-[1px] ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
//   >
//     <div className="bg-white text-sm rounded-2xl capitalize">
//       <button 
//         className="text-black py-2 px-4"
//         disabled={loading}
//       >
//         Previous
//       </button>
//     </div>
//   </div>
// )}

//                {currentSection < sections.length ? (
//   <div
//     onClick={!loading ? handleNext : undefined}
//     className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
//   >
//     <button 
//       className="text-white font-semibold py-2 px-8"
//       disabled={loading}
//     >
//       {loading ? 'Saving...' : 'Save & Next'}
//     </button>
//   </div>
// ) : (
//   <div
//     onClick={!loading ? () => handleSave(true) : undefined}
//     className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
//   >
//     <button 
//       className="text-white font-semibold py-2 px-8"
//       disabled={loading}
//     >
//       {loading ? 'Submitting...' : 'Submit All'}
//     </button>
//   </div>
// )}
//               </div>
//             </div>
//           ))}
//       </div>
//     </div>
//   );
// };

// export default QuestionnaireForm;


import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const QuestionnaireForm = ({ onComplete }) => {
  const [sections, setSections] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentSection, setCurrentSection] = useState(1);
  const [tempAnswers, setTempAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const topRef = useRef(null);

  // Scroll to top when currentSection changes
  useEffect(() => {
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [currentSection]);
  
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchQuestionnaire();
    fetchSavedAnswers(currentSection);
  }, [currentSection]);

  const fetchQuestionnaire = async () => {
    try {
      const res = await axios.get(`${SERVER_URL}/api/user/get-user-questionnaire`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setSections(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching questionnaire:", error);
    }
  };

  const fetchSavedAnswers = async (sectionId) => {
    try {
      const res = await axios.get(`${SERVER_URL}/api/user/get-user-answers/${sectionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        const saved = {};
        res.data.data.forEach((r) => {
          saved[r.question_id] = r.answer_text;
        });
        setAnswers((prev) => ({ ...prev, ...saved }));
      }
    } catch (error) {
      console.error("Error fetching saved responses:", error);
    }
  };

const handleChange = (questionId, value, questionType) => {
  if (questionType === 'radio' || value === 'Yes' || value === 'No') {
    setAnswers((prev) => {
      const currentValue = prev[questionId];
      let existingArray = Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : [];
      
      // Check if we're toggling (unchecking) an already selected value
      const isUnchecking = existingArray.includes(value);
      
      if (value === 'Yes') {
        if (isUnchecking) {
          // If unchecking "Yes", just remove it
          existingArray = existingArray.filter(v => v !== 'Yes');
        } else {
          // If selecting "Yes", clear "No" and keep other options
          existingArray = ['Yes', ...existingArray.filter(v => v !== 'No')];
        }
      } else if (value === 'No') {
        if (isUnchecking) {
          // If unchecking "No", just remove it (allow other selections)
          existingArray = existingArray.filter(v => v !== 'No');
        } else {
          // If selecting "No", clear everything else
          existingArray = ['No'];
        }
      } else {
        // For other options
        if (existingArray.includes('No')) {
          // If "No" is already selected, don't allow selecting other options
          return prev;
        }
        
        if (isUnchecking) {
          // If unchecking an option, remove it
          existingArray = existingArray.filter(v => v !== value);
        } else {
          // If selecting an option, add it (but check if "Yes" is already selected)
          if (!existingArray.includes('Yes')) {
            existingArray.push(value);
          } else {
            // "Yes" is selected, we can still add other options
            existingArray.push(value);
          }
        }
      }
      
      return { ...prev, [questionId]: existingArray };
    });
  } else {
    setAnswers((prev) => {
      const existing = prev[questionId] || [];
      const updated = existing.includes(value)
        ? existing.filter((v) => v !== value)
        : [...existing, value];
      return { ...prev, [questionId]: updated };
    });
  }
};

  const handleTempChange = (questionId, value) => {
    setTempAnswers((prev) => ({ ...prev, [questionId]: value }));
  };
  
  const handleBlur = (questionId) => {
    if (tempAnswers[questionId]) {
      setAnswers((prev) => ({ ...prev, [questionId]: tempAnswers[questionId] }));
    }
  };

  const handleSave = async (redirectAfterSave = false) => {
    try {
      setLoading(true);
      const section = sections.find((s) => s.id === currentSection);

      const unanswered = section.questions.filter((q) => !answers[q.id]);
      if (unanswered.length > 0) {
        toast.error("Please answer all questions before submitting!");
        return false;
      }

      const responses = section.questions.map((q) => ({
        question_id: q.id,
        answer_text: Array.isArray(answers[q.id])
          ? answers[q.id].join(", ")
          : answers[q.id] || "",
      }));

      await axios.post(
        `${SERVER_URL}/api/user/save-user-questionnaire`,
        { section_id: currentSection, responses },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (redirectAfterSave) {
        if (onComplete) onComplete();
        navigate("/user/ConsentForm/3");
      }

      return true;
    } catch (error) {
      console.error("Error saving section:", error);
      toast.error("Failed to save section!");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    const saved = await handleSave();
    if (saved) {
      setCurrentSection((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSection > 1) setCurrentSection((prev) => prev - 1);
  };

  return (
    <div className="min-h-screen pb-[20px] px-[20px] text-black">
      <div ref={topRef}></div>

      <div className="">
        {sections
          .filter((s) => s.id === currentSection)
          .map((section) => (
            <div
              key={section.id}
              className="bg-white rounded-xl shadow-sm border px-8 py-3 mb-6"
            >
              <p className="text-xl font-medium mb-8">{section.title}</p>

              {section.questions.map((q) => {
                const currentAnswers = answers[q.id];
                const isArray = Array.isArray(currentAnswers);
                const hasNo = isArray && currentAnswers.includes('No');
                const hasYes = isArray && currentAnswers.includes('Yes');

                return (
                  <div key={q.id} className="mb-8">
                    <p className="font-medium mb-4">
                      {q.id}. {q.question_text}{" "}
                      <span className="text-red-500">*</span>
                    </p>

                    {q.type !== "text" && !Array.isArray(answers[q.id]) && answers[q.id] ? (
                      <p className="text-green-700 font-semibold bg-green-50 p-2 rounded-md">
                        Your Answer: {answers[q.id]}
                      </p>
                    ) : q.type === "text" ? (
                      <input
                        type="text"
                        value={tempAnswers[q.id] ?? answers[q.id] ?? ""}
                        onChange={(e) => handleTempChange(q.id, e.target.value)}
                        onBlur={() => handleBlur(q.id)}
                        className="w-full border rounded-md p-2"
                        placeholder="Enter your answer"
                      />
                    ) : (
                      <div className="space-y-3 flex flex-col">
  {q.options.map((opt) => {
    const isSelected = isArray
      ? currentAnswers.includes(opt.option_text)
      : currentAnswers === opt.option_text;

    // Determine if this option should be disabled
    let isDisabled = false;
    
    // If "No" is selected and this is not "No" itself, disable it
    if (hasNo && opt.option_text !== 'No') {
      isDisabled = true;
    }
    
    // If "Yes" is selected and this is "No", disable it
    if (hasYes && opt.option_text === 'No') {
      isDisabled = true;
    }

    return (
      <label
        key={opt.id}
        className={`flex items-center ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <input
          type="checkbox"
          value={opt.option_text}
          checked={isSelected}
          onChange={(e) => handleChange(q.id, e.target.value, 'mixed')}
          disabled={isDisabled}
          className={`w-4 h-4 text-black/80 border-gray-300 ${isDisabled ? 'cursor-not-allowed' : ''}`}
        />
        <span className={`text-black/80 ml-3 text-sm ${isDisabled ? 'text-gray-400' : ''}`}>
          {opt.option_text}
        </span>
      </label>
    );
  })}
</div>
                    )}
                  </div>
                );
              })}

              <div className="flex justify-between mt-6">
                {currentSection > 1 && (
                  <div
                    onClick={!loading ? handlePrevious : undefined}
                    className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm p-[1px] ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="bg-white text-sm rounded-2xl capitalize">
                      <button
                        className="text-black py-2 px-4"
                        disabled={loading}
                      >
                        Previous
                      </button>
                    </div>
                  </div>
                )}

                {currentSection < sections.length ? (
                  <div
                    onClick={!loading ? handleNext : undefined}
                    className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <button
                      className="text-white font-semibold py-2 px-8"
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save & Next'}
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={!loading ? () => handleSave(true) : undefined}
                    className={`my-5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-2xl hover:scale-105 text-center text-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <button
                      className="text-white font-semibold py-2 px-8"
                      disabled={loading}
                    >
                      {loading ? 'Submitting...' : 'Submit All'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default QuestionnaireForm;
