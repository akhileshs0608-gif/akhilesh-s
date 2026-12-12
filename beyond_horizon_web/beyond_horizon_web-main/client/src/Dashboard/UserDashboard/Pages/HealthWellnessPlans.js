import React, { useState, useEffect } from 'react';
import DashboardLayout from '../DashboardLayout';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../../../config/config';
import { Lock, FileText, MessageSquare, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function HealthWellnessPlans() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  // State for reports and status
  const [hasDNAReport, setHasDNAReport] = useState(false);
  const [hasGeneticistReport, setHasGeneticistReport] = useState(false);
  const [hasNutritionistReport, setHasNutritionistReport] = useState(false);
  
  // State for appointments
  const [hasGeneticistAppointment, setHasGeneticistAppointment] = useState(false);
  const [hasNutritionistAppointment, setHasNutritionistAppointment] = useState(false);
  const [isGeneticistCompleted, setIsGeneticistCompleted] = useState(false);
  const [isNutritionistCompleted, setIsNutritionistCompleted] = useState(false);
  
  // State for chat availability
  const [geneticistChatEnabled, setGeneticistChatEnabled] = useState(false);
  const [nutritionistChatEnabled, setNutritionistChatEnabled] = useState(false);

  const token = localStorage.getItem("token");

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Check if DNA report exists (uploaded by admin)
      const filesRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let dnaReportExists = false;
      let geneticistReportExists = false;
      let nutritionistReportExists = false;
      
      if (filesRes.data.success) {
        const files = filesRes.data.data || [];
        dnaReportExists = files.some(f => 
          f.category === 'dna' || 
          f.source === 'dna_report' ||
          f.file_name?.toLowerCase().includes('dna') ||
          f.file_name?.toLowerCase().includes('genetic') ||
          f.file_name?.toLowerCase().includes('report')
        );
        setHasDNAReport(dnaReportExists);
        
        // Check for specialist reports from files table
        geneticistReportExists = files.some(f => 
          (f.category === 'consultation_report' && f.report_type === 'geneticist') ||
          (f.description?.toLowerCase().includes('geneticist'))
        );
        setHasGeneticistReport(geneticistReportExists);
        
        nutritionistReportExists = files.some(f => 
          (f.category === 'consultation_report' && f.report_type === 'nutritionist') ||
          (f.description?.toLowerCase().includes('nutritionist'))
        );
        setHasNutritionistReport(nutritionistReportExists);
      }
      
      // 2. Check consultation reports from the new table
      const consultationReportsRes = await axios.get(`${SERVER_URL}/api/user/get-consultation-reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (consultationReportsRes.data.success) {
        const consultationReports = consultationReportsRes.data.data || [];
        
        // Check for geneticist reports from consultation_reports table
        const geneticistConsultationReport = consultationReports.some(report => 
          report.type === 'geneticist' || 
          report.report_type === 'geneticist'
        );
        if (geneticistConsultationReport) {
          setHasGeneticistReport(true);
        }
        
        // Check for nutritionist reports from consultation_reports table
        const nutritionistConsultationReport = consultationReports.some(report => 
          report.type === 'nutritionist' || 
          report.report_type === 'nutritionist'
        );
        if (nutritionistConsultationReport) {
          setHasNutritionistReport(true);
        }
      }
      
      // 3. Check appointments
      const appointmentsRes = await axios.get(`${SERVER_URL}/api/user/getMyAppointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      let geneticistAppointmentExists = false;
      let nutritionistAppointmentExists = false;
      let geneticistCompleted = false;
      let nutritionistCompleted = false;
      
      if (appointmentsRes.data.success) {
        const appointments = appointmentsRes.data.data || [];
        
        // Check geneticist appointments
        const geneticistAppointments = appointments.filter(app => 
          app.category === 'Geneticist' || 
          app.consultant_category === 'Geneticist' ||
          app.consultant_type === 'Geneticist'
        );
        
        geneticistAppointmentExists = geneticistAppointments.length > 0;
        setHasGeneticistAppointment(geneticistAppointmentExists);
        
        // If there's any geneticist appointment (booked, completed, etc.), chat should be enabled
        geneticistCompleted = geneticistAppointments.some(app => 
          app.status === 'completed'
        );
        setIsGeneticistCompleted(geneticistCompleted);
        
        // Nutritionist appointments
        const nutritionistAppointments = appointments.filter(app => 
          app.category === 'Nutritionist' || 
          app.consultant_category === 'Nutritionist' ||
          app.consultant_type === 'Nutritionist'
        );
        
        nutritionistAppointmentExists = nutritionistAppointments.length > 0;
        setHasNutritionistAppointment(nutritionistAppointmentExists);
        
        nutritionistCompleted = nutritionistAppointments.some(app => 
          app.status === 'completed'
        );
        setIsNutritionistCompleted(nutritionistCompleted);
      }
      
      // 4. Determine chat availability
      // Geneticist chat enabled if: DNA report exists AND has at least one geneticist appointment
      setGeneticistChatEnabled(dnaReportExists && geneticistAppointmentExists);
      
      // Nutritionist chat enabled if: has at least one nutritionist appointment
      setNutritionistChatEnabled(nutritionistAppointmentExists);
      
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGeneticistChat = () => {
    if (!geneticistChatEnabled) {
      if (!hasDNAReport) {
        toast.error("DNA report not available yet. Please wait for admin to upload the report.");
      } else if (!hasGeneticistAppointment) {
        toast.error("Please book a geneticist consultation first.");
      }
      return;
    }
    // Navigate to geneticist chat
    navigate('/user/chat/geneticist');
  };

  const handleNutritionistChat = () => {
    if (!nutritionistChatEnabled) {
      if (!isGeneticistCompleted && hasDNAReport) {
        toast.error("Complete geneticist consultation first.");
      } else if (!hasNutritionistAppointment) {
        toast.error("Please book a nutritionist consultation first.");
      }
      return;
    }
    // Navigate to nutritionist chat
    navigate('/user/messages');
  };

  const handleDownloadReport = (reportType) => {
    // Navigate to MyReports with filter
    navigate(`/user/MyReports?type=${reportType}`);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="px-[20px] pt-[45px] lg:pt-[20px] text-black">
          <div className="flex justify-center items-center h-64">
            <div className="text-gray-500">Loading health plans...</div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="px-[20px] pt-[45px] lg:pt-[20px] text-black">
        <div className="">
          <p className="text-xl font-bold mb-5">
            Personalized Health & Wellness plans
          </p>

          {/* DNA Report Status Banner */}
          {!hasDNAReport && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                  <FileText className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-yellow-800">DNA Report Pending</p>
                  <p className="text-sm text-yellow-600">
                    Your DNA report is being processed. Once uploaded by admin, you'll be able to access your genetic reports.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] mb-[16px]">
            {/* Personalized Genetic Report Summary */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-lg font-semibold">
                  Personalized Genetic Report Summary
                </p>
                {hasDNAReport ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </div>
              
              {hasDNAReport && hasGeneticistReport ? (
                <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-white font-medium mb-1">
                    Summarized interpretation of your core genetic pathways and wellness strategies.
                  </p>
                  <p className="text-white/50 italic text-sm mb-4">
                    Download your Personalized Genetic Report Summary
                  </p>
                  <button 
                    onClick={() => handleDownloadReport('geneticist')}
                    className="mx-auto mb-2 flex justify-center items-center gap-2 bg-[#011632] text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-[#022244]"
                  >
                    <span className='text-sm'>View Report</span>
                    <i className="fa-solid fa-download"></i>
                  </button>
                </div>
              ) : hasDNAReport && !hasGeneticistReport && hasGeneticistAppointment ? (
                <div className="bg-gradient-to-b from-blue-50 to-blue-100 border border-blue-200 rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-blue-800 font-medium mb-1">
                    Geneticist consultation {isGeneticistCompleted ? 'completed' : 'in progress'}
                  </p>
                  <p className="text-blue-600/70 italic text-sm mb-4">
                    {isGeneticistCompleted 
                      ? 'Awaiting report generation...' 
                      : 'Complete your scheduled consultation first'}
                  </p>
                  {isGeneticistCompleted ? (
                    <div className="text-xs text-blue-700 bg-blue-50 px-3 py-1 rounded inline-block">
                      <i className="fa-solid fa-clock mr-1"></i>
                      Report being prepared by geneticist
                    </div>
                  ) : (
                    <button 
                      onClick={() => navigate('/user/ConsultationDashboard')}
                      className="mx-auto mb-2 flex justify-center items-center gap-2 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-blue-700"
                    >
                      <span className='text-sm'>Go to Consultation</span>
                      <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  )}
                </div>
              ) : hasDNAReport && !hasGeneticistAppointment ? (
                <div className="bg-gradient-to-b from-blue-50 to-blue-100 border border-blue-200 rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-blue-800 font-medium mb-1">
                    DNA Report Available
                  </p>
                  <p className="text-blue-600/70 italic text-sm mb-4">
                    Book a geneticist consultation to get your personalized summary
                  </p>
                  <button 
                    onClick={() => navigate('/user/consultant-finder?specialty=Geneticist')}
                    className="mx-auto mb-2 flex justify-center items-center gap-2 bg-blue-600 text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-blue-700"
                  >
                    <span className='text-sm'>Book Consultation</span>
                    <i className="fa-solid fa-calendar-plus"></i>
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-md px-[22px] py-[14px] shadow-lg h-32 flex justify-center items-center">
                  <p className="text-black/50 font-medium mb-1">
                    No Genetic Report available yet
                  </p>
                </div>
              )}
            </div>

            {/* Personalized Nutrigenomics Diet plan */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-lg font-semibold">
                  Personalized Nutrigenomics Diet plan
                </p>
                {hasNutritionistReport ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : isGeneticistCompleted ? (
                  <div className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                    Unlocked
                  </div>
                ) : (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </div>
              
              {hasNutritionistReport ? (
                <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-white font-medium mb-1">
                    A simplified view of your gene-guided dietary and lifestyle adjustments.
                  </p>
                  <p className="text-white/50 italic text-sm mb-4">
                    Download your personalized nutrition chart
                  </p>
                  <button 
                    onClick={() => handleDownloadReport('nutritionist')}
                    className="mx-auto mb-2 flex justify-center items-center gap-2 bg-[#011632] text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-[#022244]"
                  >
                    <span className='text-sm'>Download PDF</span>
                    <i className="fa-solid fa-download"></i>
                  </button>
                </div>
              ) : isGeneticistCompleted && hasNutritionistAppointment ? (
                <div className="bg-gradient-to-b from-green-50 to-green-100 border border-green-200 rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-green-800 font-medium mb-1">
                    Nutritionist consultation {isNutritionistCompleted ? 'completed' : 'in progress'}
                  </p>
                  <p className="text-green-600/70 italic text-sm mb-4">
                    {isNutritionistCompleted 
                      ? 'Awaiting diet plan generation...' 
                      : 'Complete your scheduled consultation first'}
                  </p>
                  {isNutritionistCompleted ? (
                    <div className="text-xs text-green-700 bg-green-50 px-3 py-1 rounded inline-block">
                      <i className="fa-solid fa-clock mr-1"></i>
                      Diet plan being prepared by nutritionist
                    </div>
                  ) : (
                    <button 
                      onClick={() => navigate('/user/ConsultationDashboard')}
                      className="mx-auto mb-2 flex justify-center items-center gap-2 bg-green-600 text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-green-700"
                    >
                      <span className='text-sm'>Go to Consultation</span>
                      <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  )}
                </div>
              ) : isGeneticistCompleted && !hasNutritionistAppointment ? (
                <div className="bg-gradient-to-b from-green-50 to-green-100 border border-green-200 rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-green-800 font-medium mb-1">
                    Available for booking
                  </p>
                  <p className="text-green-600/70 italic text-sm mb-4">
                    Book a nutritionist consultation to get your personalized diet plan
                  </p>
                  <button 
                    onClick={() => navigate('/user/consultant-finder?specialty=Nutritionist')}
                    className="mx-auto mb-2 flex justify-center items-center gap-2 bg-green-600 text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-green-700"
                  >
                    <span className='text-sm'>Book Nutritionist</span>
                    <i className="fa-solid fa-utensils"></i>
                  </button>
                </div>
              ) : !isGeneticistCompleted && hasDNAReport ? (
                <div className="bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 rounded-md px-[22px] py-[14px] shadow-lg">
                  <p className="text-gray-800 font-medium mb-1">
                    Complete Geneticist First
                  </p>
                  <p className="text-gray-600/70 italic text-sm mb-4">
                    Unlocks after geneticist consultation and report
                  </p>
                  <button 
                    onClick={() => navigate('/user/consultant-finder?specialty=Geneticist')}
                    className="mx-auto mb-2 flex justify-center items-center gap-2 bg-gray-600 text-white text-sm px-3 py-1.5 rounded-2 transition-colors hover:bg-gray-700"
                  >
                    <span className='text-sm'>Book Geneticist</span>
                    <i className="fa-solid fa-dna"></i>
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-md px-[22px] py-[14px] shadow-lg h-32 flex justify-center items-center">
                  <p className="text-black/50 font-medium mb-1">
                    Complete DNA test and geneticist consultation first
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className='pt-[35px]'>
            <p className="text-lg font-medium mb-3">
              Consult Your Experts
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Geneticist Chat Button */}
              <button 
                onClick={handleGeneticistChat}
                className={`rounded-4 p-[10px] shadow-lg transition-all text-left flex items-center gap-4 group border ${
                  geneticistChatEnabled 
                    ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] border-blue-600 hover:from-[#003088] hover:to-[#4A9CDD]' 
                    : 'bg-gradient-to-tr from-gray-300 to-gray-400 border-gray-400 opacity-75 cursor-not-allowed'
                }`}
                disabled={!geneticistChatEnabled}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  geneticistChatEnabled 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className={`font-medium text-xl mb-1 ${
                    geneticistChatEnabled ? 'text-white' : 'text-gray-500'
                  }`}>
                    Chat with Geneticist
                  </p>
                  <p className={`text-sm mb-0 font-medium ${
                    geneticistChatEnabled ? 'text-blue-100' : 'text-gray-400'
                  }`}>
                    {geneticistChatEnabled 
                      ? 'Questions or Tweaks? Message your Expert' 
                      : !hasDNAReport 
                        ? 'Available after DNA report upload' 
                        : !hasGeneticistAppointment 
                          ? 'Book consultation first to chat' 
                          : 'Complete consultation to unlock chat'}
                  </p>
                </div>
                {!geneticistChatEnabled && (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {/* Nutritionist Chat Button */}
              <button 
                onClick={handleNutritionistChat}
                className={`rounded-4 p-[10px] shadow-lg transition-all text-left flex items-center gap-4 group border ${
                  nutritionistChatEnabled 
                    ? 'bg-gradient-to-tr from-green-500 to-green-600 border-green-600 hover:from-green-600 hover:to-green-700' 
                    : 'bg-gradient-to-tr from-gray-300 to-gray-400 border-gray-400 opacity-75 cursor-not-allowed'
                }`}
                disabled={!nutritionistChatEnabled}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  nutritionistChatEnabled 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className={`font-medium text-xl mb-1 ${
                    nutritionistChatEnabled ? 'text-white' : 'text-gray-500'
                  }`}>
                    Chat with Nutritionist
                  </p>
                  <p className={`text-sm mb-0 font-medium ${
                    nutritionistChatEnabled ? 'text-green-100' : 'text-gray-400'
                  }`}>
                    {nutritionistChatEnabled 
                      ? 'Questions or Tweaks? Message your Expert' 
                      : !hasNutritionistAppointment 
                        ? 'Book nutritionist consultation first' 
                        : 'Complete consultation to unlock chat'}
                  </p>
                </div>
                {!nutritionistChatEnabled && (
                  <Lock className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}