import React, { useState, useEffect } from 'react';
import DashboardLayout from '../DashboardLayout';
import QuestionnaireForm from './QuestionnaireForm';
import BloodReport from './BloodReport';
import Consentformreport from './Consentformreport';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../../../config/config';
import toast from 'react-hot-toast';

const ConsentForm = () => {
  const navigate = useNavigate();
  const { step } = useParams();
  const token = localStorage.getItem("token");
  const location = useLocation();
  
  // Define the steps in order with validation functions
  const steps = [
    { 
      id: 1, 
      key: "consent", 
      label: "Consent Form",
      validate: validateConsentStep
    },
    { 
      id: 2, 
      key: "questionnaire", 
      label: "Questionnaire",
      validate: validateQuestionnaireStep
    },
    { 
      id: 3, 
      key: "bloodreport", 
      label: "Blood Report",
      validate: validateBloodReportStep
    },
  ];

  // State to track completed steps
  const [completedSteps, setCompletedSteps] = useState({ 1: false, 2: false, 3: false });
  const [loading, setLoading] = useState(true);
  const [allCompleted, setAllCompleted] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);

  // Convert param to number & validate
  const currentStep = parseInt(step, 10);
  const activeIndex =
    isNaN(currentStep) || currentStep < 1 || currentStep > steps.length
      ? 0
      : currentStep - 1;

  // Fetch completion status on component mount
  useEffect(() => {
    checkAllStepsCompletion();
  }, []);

  // Redirect to step 1 if param is invalid
  useEffect(() => {
    if (isNaN(currentStep) || currentStep < 1 || currentStep > steps.length) {
      navigate(`/user/ConsentForm/1`, { replace: true });
    }
  }, [currentStep, steps.length, navigate]);

  // Check if all steps are completed
  const checkAllStepsCompletion = async () => {
    setLoading(true);
    try {
      const completionStatus = {};
      
      // Check consent form completion
      try {
        const consentRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const files = consentRes.data.data || [];
        const hasConsent = files.some(file => file.category === 'consent');
        completionStatus[1] = hasConsent;
      } catch (error) {
        completionStatus[1] = false;
      }

      // Check questionnaire completion
      try {
        const questionnaireRes = await axios.get(`${SERVER_URL}/api/user/get-user-questionnaire`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (questionnaireRes.data.success) {
          const sections = questionnaireRes.data.data || [];
          // Check if all sections have answers
          let allAnswered = true;
          for (const section of sections) {
            const answersRes = await axios.get(`${SERVER_URL}/api/user/get-user-answers/${section.id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (!answersRes.data.success || answersRes.data.data.length === 0) {
              allAnswered = false;
              break;
            }
          }
          completionStatus[2] = allAnswered;
        } else {
          completionStatus[2] = false;
        }
      } catch (error) {
        completionStatus[2] = false;
      }

      // Check blood report completion
      try {
        const bloodRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const files = bloodRes.data.data || [];
        const hasBlood = files.some(file => file.category === 'blood');
        const hasMedical = files.some(file => file.category === 'medical');
        completionStatus[3] = hasBlood && hasMedical;
      } catch (error) {
        completionStatus[3] = false;
      }

      setCompletedSteps(completionStatus);
      
      // Check if all steps are completed
      const allCompletedStatus = Object.values(completionStatus).every(status => status);
      setAllCompleted(allCompletedStatus);
      
      // Show completion modal if all steps are completed and user just completed them
      if (allCompletedStatus && location.state?.justCompleted) {
        setShowCompletionModal(true);
      }
    } catch (error) {
      console.error('Error checking completion:', error);
    } finally {
      setLoading(false);
    }
  };

  // Validation functions for each step (keep these same as before)
  async function validateConsentStep() {
    try {
      const response = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const files = response.data.data || [];
      const hasConsent = files.some(file => file.category === 'consent');
      
      if (!hasConsent) {
        toast.error('Please upload your signed consent form before proceeding.');
        return false;
      }
      return true;
    } catch (error) {
      toast.error('Error validating consent form.');
      return false;
    }
  }

  async function validateQuestionnaireStep() {
    try {
      const questionnaireRes = await axios.get(`${SERVER_URL}/api/user/get-user-questionnaire`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (questionnaireRes.data.success) {
        const sections = questionnaireRes.data.data || [];
        
        for (const section of sections) {
          const answersRes = await axios.get(`${SERVER_URL}/api/user/get-user-answers/${section.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          if (!answersRes.data.success || answersRes.data.data.length === 0) {
            toast.error(`Please complete all questions in section ${section.title} before proceeding.`);
            return false;
          }
          
          // Check if all questions in section are answered
          const answeredQuestionIds = answersRes.data.data.map(a => a.question_id);
          const allQuestionIds = section.questions.map(q => q.id);
          const unanswered = allQuestionIds.filter(id => !answeredQuestionIds.includes(id));
          
          if (unanswered.length > 0) {
            toast.error(`Please answer all questions in section ${section.title}.`);
            return false;
          }
        }
        return true;
      }
      return false;
    } catch (error) {
      toast.error('Error validating questionnaire.');
      return false;
    }
  }

  async function validateBloodReportStep() {
    try {
      const response = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const files = response.data.data || [];
      const hasBlood = files.some(file => file.category === 'blood');
      const hasMedical = files.some(file => file.category === 'medical');
      
      if (!hasBlood) {
        toast.error('Please upload blood report before completing.');
        return false;
      }
      if (!hasMedical) {
        toast.error('Please upload medical report before completing.');
        return false;
      }
      return true;
    } catch (error) {
      toast.error('Error validating reports.');
      return false;
    }
  }

  // Handle tab click → navigate to selected step
  const handleTabClick = async (index) => {
    // If all steps are completed, allow navigation without validation
    if (allCompleted) {
      navigate(`/user/ConsentForm/${steps[index].id}`);
      return;
    }
    
    // If clicking on a step that's not the current one, validate current step first
    if (index > activeIndex) {
      const currentStepKey = steps[activeIndex].key;
      let isValid = false;
      
      switch (currentStepKey) {
        case 'consent':
          isValid = await validateConsentStep();
          break;
        case 'questionnaire':
          isValid = await validateQuestionnaireStep();
          break;
        case 'bloodreport':
          isValid = await validateBloodReportStep();
          break;
      }
      
      if (!isValid) {
        toast.error(`Please complete the current step before moving to ${steps[index].label}`);
        return;
      }
    }
    
    navigate(`/user/ConsentForm/${steps[index].id}`);
  };

  // Handle Next button click with validation
  const handleNext = async () => {
    if (activeIndex < steps.length - 1) {
      const currentStepKey = steps[activeIndex].key;
      let isValid = false;
      
      switch (currentStepKey) {
        case 'consent':
          isValid = await validateConsentStep();
          break;
        case 'questionnaire':
          isValid = await validateQuestionnaireStep();
          break;
        case 'bloodreport':
          isValid = await validateBloodReportStep();
          break;
      }
      
      if (isValid) {
        // Mark current step as completed
        setCompletedSteps(prev => ({ ...prev, [steps[activeIndex].id]: true }));
        
        // Navigate to next step
        navigate(`/user/ConsentForm/${steps[activeIndex + 1].id}`);
        
        // Check if this completes all steps
        if (activeIndex === steps.length - 2) {
          const allCompleted = await validateAllSteps();
          if (allCompleted) {
            setAllCompleted(true);
            setShowCompletionModal(true);
          }
        }
      }
    }
  };

  // Handle Previous button click
  const handlePrevious = () => {
    if (activeIndex > 0) {
      navigate(`/user/ConsentForm/${steps[activeIndex - 1].id}`);
    }
  };

  // Validate all steps
  const validateAllSteps = async () => {
    const consentValid = await validateConsentStep();
    const questionnaireValid = await validateQuestionnaireStep();
    const bloodReportValid = await validateBloodReportStep();
    
    return consentValid && questionnaireValid && bloodReportValid;
  };

  // Handle final submission
  const handleFinalSubmit = async () => {
    const allValid = await validateAllSteps();
    
    if (allValid) {
      try {
        // Call API to mark all steps as completed
        await axios.post(
          `${SERVER_URL}/api/user/mark-consent-completed`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        setAllCompleted(true);
        setShowCompletionModal(true);
      } catch (error) {
        toast.error('Error completing process.');
      }
    } else {
      toast.error('Please complete all steps before final submission.');
    }
  };

  // Handle view dashboard
  const handleViewDashboard = () => {
    navigate('/user/dashboard', { 
      state: { showSuccessMessage: true }
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Checking completion status...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen p-4 sm:p-5">
        <div className="w-full text-black">
          {/* Completion Banner */}
          {allCompleted && (
            <div className="max-w-4xl mx-auto mb-6">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-800">All Steps Completed!</h3>
                    <p className="text-sm text-green-600">You have successfully completed all requirements.</p>
                  </div>
                </div>
                <button
                  onClick={handleViewDashboard}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  View Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Professional Progress Bar */}
          <div className="max-w-4xl mx-auto mb-8">
            <div className="flex items-center justify-between relative">
              {/* Progress line */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10">
                <div 
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ 
                    width: `${(Object.values(completedSteps).filter(Boolean).length / steps.length) * 100}%` 
                  }}
                ></div>
              </div>
              
              {/* Steps */}
              {steps.map((stepItem, index) => {
                const isCompleted = completedSteps[stepItem.id];
                const isActive = index === activeIndex;
                
                return (
                  <div key={stepItem.id} className="flex flex-col items-center">
                    {/* Step circle */}
                    <div
                      onClick={() => handleTabClick(index)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 relative ${
                        isActive
                          ? 'bg-blue-500 border-2 border-blue-500 text-white'
                          : isCompleted
                          ? 'bg-green-500 border-2 border-green-500 text-white'
                          : 'bg-white border-2 border-gray-300 text-gray-500'
                      }`}
                    >
                      {isCompleted ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="text-sm font-medium">{stepItem.id}</span>
                      )}
                      
                      {/* Red dot for incomplete required step */}
                      {!isCompleted && index <= activeIndex && !allCompleted && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                      )}
                    </div>
                    
                    {/* Step label */}
                    <div className="flex flex-col items-center">
                      <span
                        onClick={() => handleTabClick(index)}
                        className={`mt-2 text-sm font-medium cursor-pointer transition-colors duration-300 ${
                          isActive
                            ? 'text-blue-600'
                            : isCompleted
                            ? 'text-green-600'
                            : 'text-gray-500'
                        }`}
                      >
                        {stepItem.label}
                      </span>
                      <span className={`text-xs mt-1 ${isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                        {isCompleted ? '✓ Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <div className="max-w-4xl mx-auto">
            {steps[activeIndex].key === "consent" ? (
              <Consentformreport 
                onComplete={() => {
                  setCompletedSteps(prev => ({ ...prev, 1: true }));
                  checkAllStepsCompletion();
                }} 
                isCompleted={completedSteps[1]}
                allCompleted={allCompleted}
              />
            ) : steps[activeIndex].key === "questionnaire" ? (
              <QuestionnaireForm 
                onComplete={() => {
                  setCompletedSteps(prev => ({ ...prev, 2: true }));
                  checkAllStepsCompletion();
                }} 
                isCompleted={completedSteps[2]}
                allCompleted={allCompleted}
              />
            ) : (
              <BloodReport 
                onComplete={() => {
                  setCompletedSteps(prev => ({ ...prev, 3: true }));
                  checkAllStepsCompletion();
                }} 
                isCompleted={completedSteps[3]}
                allCompleted={allCompleted}
              />
            )}
          </div>

          {/* Navigation Buttons */}
          {!allCompleted && (
            <div className="max-w-4xl mx-auto mt-8 flex justify-between items-center">
              <button
                onClick={handlePrevious}
                disabled={activeIndex === 0}
                className={`px-6 py-2 rounded-lg font-medium transition-colors duration-300 ${
                  activeIndex === 0
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Previous
              </button>

              {/* Show different button based on step */}
              {activeIndex < steps.length - 1 ? (
                <button
                  onClick={handleNext}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-300 ${
                    completedSteps[steps[activeIndex].id]
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {completedSteps[steps[activeIndex].id] ? 'Continue' : 'Next'}
                </button>
              ) : (
                <button
                  onClick={handleFinalSubmit}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors duration-300 ${
                    Object.values(completedSteps).every(Boolean)
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                  }`}
                >
                  {Object.values(completedSteps).every(Boolean) ? 'Complete All Steps' : 'Submit Final Step'}
                </button>
              )}
            </div>
          )}

          {/* Completion Status */}
          <div className="max-w-4xl mx-auto mt-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium">Completion Status:</p>
                {allCompleted && (
                  <button
                    onClick={handleViewDashboard}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                  >
                    Go to Dashboard
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between">
                {steps.map(stepItem => (
                  <div key={stepItem.id} className="text-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-1 ${
                      completedSteps[stepItem.id] ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {completedSteps[stepItem.id] ? '✓' : stepItem.id}
                    </div>
                    <span className="text-xs">{stepItem.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Congratulations!</h3>
              <p className="text-gray-600 mb-6">
                You have successfully completed all the required steps. You can now view your dashboard or continue to review your submissions.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCompletionModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Review Submissions
                </button>
                <button
                  onClick={handleViewDashboard}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                >
                  View Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ConsentForm;