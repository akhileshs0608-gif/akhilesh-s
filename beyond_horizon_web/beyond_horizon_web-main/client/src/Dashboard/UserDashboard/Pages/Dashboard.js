import React, { useState, useEffect } from "react";
import { Activity, Clock, FileText, Bell, CheckCircle, Lock, ArrowRight, Utensils, UserCheck } from "lucide-react";
import DashboardLayout from "../DashboardLayout";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function GenomicTracking() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  // State from old dashboard
  const [consultations, setConsultations] = useState([]);
  const [testStatus, setTestStatus] = useState('pending');
  const [reports, setReports] = useState([]);
  
  // State for genomic tracking
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [completionStatus, setCompletionStatus] = useState({
    consent: false,
    questionnaire: false,
    bloodReport: false,
    allCompleted: false,
    dnaReport: false
  });
  
  const [genomicData, setGenomicData] = useState(null);
  const [consultant, setConsultant] = useState({ name: 'Jems Smith', category: 'Geneticist' });
  const [hasPurchasedKit, setHasPurchasedKit] = useState(false);
  const [kitInfo, setKitInfo] = useState(null);

  // New state for tracking sequential journey
  const [journeyStatus, setJourneyStatus] = useState({
    dnaTest: { completed: false, reportReady: false },
    geneticistConsultation: { 
      completed: false, 
      booked: false,
      reportAvailable: false 
    },
    nutritionistSetup: { 
      unlocked: false, 
      completed: false,
      booked: false,
      reportAvailable: false 
    }
  });

  const token = localStorage.getItem("token");
let kitStatusnow = null
  // Fetch all dashboard data
const fetchDashboardData = async () => {
  try {
    setLoading(true);
    const token = localStorage.getItem("token");

    // 1. Get test status
    const testStatusRes = await axios.get(`${SERVER_URL}/api/user/getTestStatus`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log("[MyOrders] Test status response:", testStatusRes.data);

    if (testStatusRes.data.success) {
      const currentTestStatus = testStatusRes.data.rawStatus || testStatusRes.data.status;
      kitStatusnow = testStatusRes.data.rawStatus || testStatusRes.data.status
      setTestStatus(currentTestStatus);
      

      setJourneyStatus(prev => ({
        ...prev,
        dnaTest: {
          ...prev.dnaTest,
          completed: currentTestStatus === 'report_ready',
          reportReady: currentTestStatus === 'report_ready'
        }
      }));
    }

    // 2. Check kit purchase
    const kitRes = await axios.get(`${SERVER_URL}/api/user/check-kit-purchase`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (kitRes.data.success) {
      setHasPurchasedKit(kitRes.data.hasPurchased);
      setKitInfo(kitRes.data.kitInfo);
    }

    // 3. Get appointments FIRST
   const appointmentsRes = await axios.get(`${SERVER_URL}/api/user/getMyAppointments`, {
  headers: { Authorization: `Bearer ${token}` },
});

if (appointmentsRes.data.success) {
  const appointments = appointmentsRes.data.data || [];
  console.log('Raw appointments data:', appointments);
  
  const normalizedAppointments = appointments.map(app => ({
    ...app,
    status: app.status?.toLowerCase() || '',
    consultant_type: app.consultant_category || '',
    category: app.consultant_category || app.consultant_type || ''
  }));
  
  console.log('Normalized appointments:', normalizedAppointments);
  console.log('All consultations for debugging:', {
  total: normalizedAppointments.length,
  appointments: normalizedAppointments.map(a => ({
    name: a.consultant_name,
    status: a.status,
    category: a.category,
    consultant_type: a.consultant_type
  })),
  hasGeneticistCompleted: normalizedAppointments.some(a => 
    a.status === 'completed' && a.category === 'Geneticist'
  ),
  hasNutritionistCompleted: normalizedAppointments.some(a => 
    a.status === 'completed' && a.category === 'Nutritionist'
  ),
  hasGeneticistBooked: normalizedAppointments.some(a => 
    a.status === 'booked' && a.category === 'Geneticist'
  ),
  hasNutritionistBooked: normalizedAppointments.some(a => 
    a.status === 'booked' && a.category === 'Nutritionist'
  )
});
  setConsultations(normalizedAppointments);
  
  // Run analyzeAppointments with normalized data
  analyzeAppointments(normalizedAppointments);
}

    // 4. Get uploaded files
    const filesRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (filesRes.data.success) {
      const files = filesRes.data.data || [];
      setUploadedFiles(files);
      
      // Calculate completion status
      const consentCompleted = files.some(f => f.category === 'consent');
      const bloodReportCompleted = files.some(f => 
        f.category === 'blood' || 
        f.category === 'medical'
      );
      
      // Fix: Check DNA report from multiple sources
      const dnaReportFromFiles = files.some(f => 
        f.category === 'dna' || 
        f.source === 'dna_report' ||
        f.file_name?.toLowerCase().includes('dna') ||
        f.file_name?.toLowerCase().includes('genetic') ||
        f.file_name?.toLowerCase().includes('report')
      );
      
      const dnaReportUploaded = dnaReportFromFiles || filesRes.data.hasDnaReport || kitStatusnow === 'report_ready';
      
      // Check questionnaire completion
      let questionnaireCompleted = false;
      try {
        const questionnaireRes = await axios.get(`${SERVER_URL}/api/user/get-user-answers/1`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        questionnaireCompleted = questionnaireRes.data.success && 
                                questionnaireRes.data.data.length > 0;
      } catch (error) {
        console.error("Error checking questionnaire:", error);
      }
      
      const allCompleted = consentCompleted && questionnaireCompleted && bloodReportCompleted;
      
      setCompletionStatus({
        consent: consentCompleted,
        questionnaire: questionnaireCompleted,
        bloodReport: bloodReportCompleted,
        dnaReport: dnaReportUploaded,
        allCompleted: allCompleted
      });

      // Check for geneticist and nutritionist reports
      checkSpecialistReports(files);

      // Generate genomic data AFTER journeyStatus is updated
      setTimeout(() => {
        if (kitRes.data.hasPurchased || files.length > 0) {
          generateGenomicData(files, dnaReportUploaded, allCompleted);
        }
      }, 100);
    }

    // 5. Get consultant info
    const consultantRes = await axios.get(`${SERVER_URL}/api/user/get-consultant`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    
    if (consultantRes.data.success) {
      setConsultant(consultantRes.data.data);
    }

    // 6. Get consultation reports
    try {
      const reportsRes = await axios.get(`${SERVER_URL}/api/user/get-consultation-reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (reportsRes.data.success) {
        setReports(reportsRes.data.reports || []);
      }
    } catch (error) {
      console.error("Error fetching consultation reports:", error);
    }

    // 7. Force a refresh of genomic data after all data is loaded
    setTimeout(() => {
      if (uploadedFiles.length > 0 && (hasPurchasedKit || kitInfo)) {
        const dnaReportUploaded = completionStatus.dnaReport;
        const allCompleted = completionStatus.allCompleted;
        generateGenomicData(uploadedFiles, dnaReportUploaded, allCompleted);
      }
    }, 300);

    
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    // toast.error("Failed to load dashboard data");
  } finally {
    setTimeout(() => {
      setLoading(false);
    }, 200);
  }
};
useEffect(() => {
  console.log('Current journeyStatus:', journeyStatus);
  console.log('Current consultations:', consultations.map(c => ({
    name: c.name,
    status: c.status,
    category: c.category,

  })));
}, [journeyStatus, consultations]);
  // Analyze appointments to determine journey status
  // Analyze appointments to determine journey status
// Analyze appointments to determine journey status
// Analyze appointments to determine journey status
const analyzeAppointments = (appointments) => {
  console.log('Analyzing appointments with statuses:', appointments.map(a => ({
    name: a.name,
    status: a.status,
    category: a.category,
    date: a.appointment_date
  })));
  
  // Check for completed appointments by category
  const hasCompletedGeneticist = appointments.some(app => 
    app.status === 'completed' && app.category === 'Geneticist'
  );
  
  const hasCompletedNutritionist = appointments.some(app => 
    app.status === 'completed' && app.category === 'Nutritionist'
  );
  
  const hasBookedGeneticist = appointments.some(app => 
    app.status === 'booked' && app.category === 'Geneticist'
  );
  
  const hasBookedNutritionist = appointments.some(app => 
    app.status === 'booked' && app.category === 'Nutritionist'
  );
  
  console.log('Appointment analysis results:', {
    hasCompletedGeneticist,
    hasCompletedNutritionist,
    hasBookedGeneticist,
    hasBookedNutritionist
  });
  
  // Update journey status based on appointment analysis
  setJourneyStatus(prev => ({
    ...prev,
    geneticistConsultation: {
      ...prev.geneticistConsultation,
      booked: hasBookedGeneticist || prev.geneticistConsultation.booked,
      completed: hasCompletedGeneticist,
      reportAvailable: hasCompletedGeneticist || prev.geneticistConsultation.reportAvailable
    },
    nutritionistSetup: {
      ...prev.nutritionistSetup,
      booked: hasBookedNutritionist || prev.nutritionistSetup.booked,
      completed: hasCompletedNutritionist,
      unlocked: hasCompletedGeneticist || hasCompletedNutritionist || prev.nutritionistSetup.unlocked,
      reportAvailable: hasCompletedNutritionist || prev.nutritionistSetup.reportAvailable
    }
  }));
};
// Helper function to check if appointment is completed
const isAppointmentCompleted = (appointment) => {
  // Check explicit status first
  const status = appointment.status?.toLowerCase() || '';
  const explicitCompleted = status.includes('complete') || 
                           status.includes('attended') || 
                           status.includes('done') ||
                           status === 'completed';
  
  if (explicitCompleted) {
    console.log('Appointment marked as completed by status:', appointment);
    return true;
  }
  
  // Check if appointment date has passed
  if (appointment.appointment_date) {
    try {
      const appointmentDate = new Date(appointment.appointment_date);
      const now = new Date();
      const datePassed = appointmentDate < now;
      
      if (datePassed) {
        console.log('Appointment date has passed:', appointment.appointment_date);
        return true;
      }
    } catch (error) {
      console.error('Error checking appointment date:', error);
    }
  }
  
  return false;
};
  // Check for specialist reports
// Check for specialist reports - Updated logic
// Check for specialist reports - Updated logic
const checkSpecialistReports = (files) => {
  console.log('Checking specialist reports in files:', files);
  // Find geneticist report
  const geneticistReport = files.some(f => 
    f.category === 'consultation_report' && f.report_type === 'geneticist'
  );
  
  // Find nutritionist report
  const nutritionistReport = files.some(f => 
    f.category === 'consultation_report' && f.report_type === 'nutritionist'
  );
  
  console.log('Geneticist report exists:', geneticistReport);
  console.log('Nutritionist report exists:', nutritionistReport);
  
  setJourneyStatus(prev => ({
    ...prev,
    geneticistConsultation: {
      ...prev.geneticistConsultation,
      reportAvailable: geneticistReport || prev.geneticistConsultation.completed
    },
    nutritionistSetup: {
      ...prev.nutritionistSetup,
      completed: nutritionistReport || prev.nutritionistSetup.completed,
      unlocked: prev.geneticistConsultation.completed || geneticistReport || prev.nutritionistSetup.unlocked,
      reportAvailable: nutritionistReport || prev.nutritionistSetup.completed
    }
  }));
};

  // Generate dynamic genomic tracking data
  const generateGenomicData = (files, dnaReportUploaded, allCompleted) => {
    const hasKitFiles = files.length > 0;
    const hasKitPurchase = hasPurchasedKit || kitInfo;
    
    if (!hasKitFiles && !hasKitPurchase) {
      setGenomicData(null);
      return;
    }
    
    // Get actual dates from kit purchase or file uploads
    let startDate = null;
    
    // Try to get actual purchase/start date
    if (kitInfo?.created_at || kitInfo?.purchased_at) {
      startDate = new Date(kitInfo.created_at || kitInfo.purchased_at);
    } else if (files.length > 0) {
      // Use the earliest file upload date
      const fileDates = files.map(f => new Date(f.created_at));
      startDate = new Date(Math.min(...fileDates));
    } else {
      // Fallback to today minus some days based on status
      startDate = new Date();
      if (kitStatusnow === 'report_ready') {
        startDate.setDate(startDate.getDate() - 30);
      } else if (kitStatusnow === 'dna_sequencing') {
        startDate.setDate(startDate.getDate() - 20);
      } else {
        startDate.setDate(startDate.getDate() - 10);
      }
    }
    
    const now = new Date();
    
    // Calculate dynamic dates
    const calculateDate = (daysAfterStart) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + daysAfterStart);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };
    
    const calculateFutureDate = (daysFromNow) => {
      const date = new Date(now);
      date.setDate(date.getDate() + daysFromNow);
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    };
    
    // Determine current progress
     const getCompletedSteps = () => {
    if (!kitStatusnow) return 0;
    
    console.log(kitStatusnow,'test status')
    switch(kitStatusnow.toLowerCase()) {
      case 'report_ready':
        return 8;
      case 'dna_sequencing':
        return 7;
      case 'kit_received':
        return 5;
      case 'kit_registered':
        return 4;
      case 'kit_ordered':
        return 3;
      case 'delivered':
        return 3;
      case 'shipped':
        return 2;
      case 'processing':
        return 1;
      case 'paid':
        return 1;
      case 'cancelled':
        return 0;
      default:
        return 0;
    }
  };
    
    const completedStepsCount = getCompletedSteps();
    const totalSteps = 8;
    
    // Define steps with dynamic dates
    const steps = [
      { 
        label: "Panel Purchase", 
        date: calculateDate(0), 
        completed: completedStepsCount >= 1,
        current: completedStepsCount === 1
      },
      { 
        label: "Dispatched", 
        date: calculateDate(2), 
        completed: completedStepsCount >= 2,
        current: completedStepsCount === 2
      },
      { 
        label: "Delivered", 
        date: calculateDate(5), 
        completed: completedStepsCount >= 3,
        current: completedStepsCount === 3
      },
      { 
        label: "Collected", 
        date: calculateDate(7), 
        completed: completedStepsCount >= 4,
        current: completedStepsCount === 4
      },
      { 
        label: "At Lab", 
        date: calculateDate(10), 
        completed: completedStepsCount >= 5,
        current: completedStepsCount === 5
      },
      { 
        label: "Sequencing", 
        date: calculateDate(15), 
        completed: completedStepsCount >= 6,
        current: completedStepsCount === 6
      },
      { 
        label: "Processing", 
        date: calculateDate(20), 
        completed: completedStepsCount >= 7,
        current: completedStepsCount === 7
      },
      { 
        label: "Report Ready", 
        date: calculateDate(25), 
        completed: completedStepsCount >= 8,
        current: completedStepsCount === 8
      },
    ];
    
    const currentStep = steps.find(step => step.current) || steps[completedStepsCount] || steps[0];
    
    // Determine status description
    let statusDescription = '';
    let estimatedDelivery = '';
    let deliveryNote = '';
    
    if (dnaReportUploaded || kitStatusnow === 'report_ready') {
      statusDescription = 'Your DNA report is ready for review.';
      estimatedDelivery = 'Ready Now';
      deliveryNote = 'Report is available for download';
    } else if (kitStatusnow === 'dna_sequencing') {
      statusDescription = 'Your DNA sample is being analyzed at the lab.';
      estimatedDelivery = calculateFutureDate(7);
      deliveryNote = 'Results typically take 5-7 business days';
    } else if (kitStatusnow === 'kit_received') {
      statusDescription = 'Your sample has been received at the lab.';
      estimatedDelivery = calculateFutureDate(14);
      deliveryNote = 'Sequencing will begin shortly';
    } else if (kitStatusnow === 'kit_registered' || kitStatusnow === 'kit_ordered') {
      statusDescription = 'Your DNA kit is being processed.';
      estimatedDelivery = calculateFutureDate(21);
      deliveryNote = 'Processing time: 2-3 weeks';
    } else if (hasKitPurchase) {
      statusDescription = 'Your DNA test kit has been ordered.';
      estimatedDelivery = calculateFutureDate(28);
      deliveryNote = 'Kit will be dispatched soon';
    } else {
      statusDescription = 'No DNA test kit purchased yet.';
      estimatedDelivery = 'N/A';
      deliveryNote = 'Purchase a kit to get started';
    }
    
    // Get dynamic kit info
    const kitNumber = kitInfo?.kit_number || `PNL-${now.getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
    const activePanel = kitInfo?.panel_type || 'Comprehensive Panel';
    
    // Updated journey timeline with Nutritionist
   // Updated journey timeline with proper logic
// Updated journey timeline with proper logic
// Updated journey timeline with exact status matching
const journeyTimeline = [
  {
    title: 'DNA Report Generated',
    description: dnaReportUploaded || kitStatusnow === 'report_ready'
      ? `Generated on ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` 
      : (kitStatusnow === 'dna_sequencing' ? 'Processing at the lab' : 'Pending DNA analysis'),
    status: (dnaReportUploaded || kitStatusnow === 'report_ready') ? 'completed' : 
           kitStatusnow === 'dna_sequencing' ? 'processing' : 'upcoming',
    icon: (dnaReportUploaded || kitStatusnow === 'report_ready') ? 'fa-solid fa-check' :
          kitStatusnow === 'dna_sequencing' ? 'fa-solid fa-arrows-rotate' : 'fa-solid fa-file',
    buttonText: (dnaReportUploaded || kitStatusnow === 'report_ready') ? 'Download Report' : 
               kitStatusnow === 'dna_sequencing' ? 'Processing' : 'Pending'
  },
  {
    title: '1st Geneticist Consultation',
    description: journeyStatus.geneticistConsultation.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Geneticist')
      ? 'Consultation completed. Report available.'
      : consultations.some(c => c.status === 'booked' && c.category === 'Geneticist')
      ? `Booked for ${(() => {
          const bookedConsultation = consultations.find(c => 
            c.status === 'booked' && c.category === 'Geneticist'
          );
          return bookedConsultation?.appointment_date ? 
            new Date(bookedConsultation.appointment_date).toLocaleDateString() : 
            'Scheduled date';
        })()}`
      : (dnaReportUploaded || kitStatusnow === 'report_ready') 
        ? 'Available for booking'
        : 'Available after DNA report',
    status: journeyStatus.geneticistConsultation.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Geneticist') ? 'completed' : 
           consultations.some(c => c.status === 'booked' && c.category === 'Geneticist') ? 'booked' :
           (dnaReportUploaded || kitStatusnow === 'report_ready') ? 'pending' : 'upcoming',
    icon: journeyStatus.geneticistConsultation.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Geneticist') ? 'fa-solid fa-check' : 
          consultations.some(c => c.status === 'booked' && c.category === 'Geneticist') ? 'fa-solid fa-video' : 'fa-solid fa-user-md',
    buttonText: journeyStatus.geneticistConsultation.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Geneticist') ? 'View Report' : 
               consultations.some(c => c.status === 'booked' && c.category === 'Geneticist') ? 'View Appointment' : 
               (dnaReportUploaded || kitStatusnow === 'report_ready') ? 'Book Now' : 'Locked'
  },
  {
    title: 'Nutritionist Setup',
    description: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist')
      ? 'Nutrition plan completed'
      : journeyStatus.nutritionistSetup.booked || consultations.some(c => 
        c.status === 'booked' && c.category === 'Nutritionist')
      ? 'Appointment scheduled'
      : journeyStatus.geneticistConsultation.completed || consultations.some(c => 
        c.status === 'completed' && c.category === 'Geneticist')
      ? 'Available for booking'
      : 'Unlocks after Geneticist consultation',
    status: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist') ? 'completed' : 
           journeyStatus.nutritionistSetup.booked || consultations.some(c => 
             c.status === 'booked' && c.category === 'Nutritionist') ? 'booked' :
           journeyStatus.geneticistConsultation.completed || consultations.some(c => 
             c.status === 'completed' && c.category === 'Geneticist') ? 'pending' : 'upcoming',
    icon: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist') ? 'fa-solid fa-check' : 
          journeyStatus.nutritionistSetup.booked || consultations.some(c => 
            c.status === 'booked' && c.category === 'Nutritionist') ? 'fa-solid fa-utensils' : 'fa-solid fa-apple-alt',
    buttonText: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist') ? 'View Nutrition Plan' : 
               journeyStatus.nutritionistSetup.booked || consultations.some(c => 
                 c.status === 'booked' && c.category === 'Nutritionist') ? 'View Appointment' : 
               journeyStatus.geneticistConsultation.completed || consultations.some(c => 
                 c.status === 'completed' && c.category === 'Geneticist') ? 'Book Now' : 'Locked'
  },
  {
    title: 'Genetic Wellness Plan',
    description: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist')
      ? 'Available after Nutritionist consultation'
      : 'Complete all consultations first',
    status: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist') ? 'pending' : 'upcoming',
    icon: 'fa-solid fa-clipboard-list',
    buttonText: journeyStatus.nutritionistSetup.completed || consultations.some(c => 
      c.status === 'completed' && c.category === 'Nutritionist') ? 'Generate Plan' : 'Locked'
  }
];
    
    const data = {
      hasPurchasedKit: hasKitPurchase || hasKitFiles,
      kitNumber,
      activePanel,
      currentStage: currentStep?.label || 'Not Started',
      statusDescription,
      estimatedDelivery,
      deliveryNote,
      steps: steps,
      progress: Math.round((completedStepsCount / totalSteps) * 100),
      progressText: dnaReportUploaded || kitStatusnow === 'report_ready' 
        ? 'Complete' 
        : `Step ${completedStepsCount} of ${totalSteps}`,
      note: dnaReportUploaded || kitStatusnow === 'report_ready'
        ? 'Your genetic report is ready. Book a consultation to discuss findings.'
        : kitStatusnow === 'dna_sequencing'
        ? 'Your genetic report is being processed.'
        : 'Complete all required steps to proceed with DNA analysis.',
      reportsReady: reports.length + (dnaReportUploaded ? 1 : 0),
      totalReports: 6,
      lastUpdated: now.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      journeyTimeline: journeyTimeline,
      dailyInsights: getDailyInsights(completionStatus, dnaReportUploaded, consultations.length, kitStatusnow)
    };
    
    console.log('Generated genomic tracking data:', data);
    setGenomicData(data);
  };

  const getDailyInsights = (completionStatus, dnaReportUploaded, consultationCount, testStatus) => {
    const insights = [];
    
    if (dnaReportUploaded || kitStatusnow === 'report_ready') {
      insights.push({
        title: 'DNA Report Ready',
        description: 'Your genetic analysis is complete. Review your findings and book a consultation.'
      });
    } else if (kitStatusnow === 'dna_sequencing') {
      insights.push({
        title: 'Analysis in Progress',
        description: 'Your DNA sample is being analyzed. Results typically take 2-3 weeks.'
      });
    } else if (kitStatusnow === 'kit_received') {
      insights.push({
        title: 'Sample Received',
        description: 'Your DNA sample has arrived at the lab and will be processed soon.'
      });
    } else if (kitStatusnow === 'kit_ordered' || kitStatusnow === 'kit_registered') {
      insights.push({
        title: 'Kit Processing',
        description: 'Your DNA test kit is being prepared for shipping.'
      });
    } else {
      insights.push({
        title: 'Complete Your Setup',
        description: 'Finish all required steps to proceed with DNA analysis.'
      });
    }
    
    if (consultationCount > 0) {
      insights.push({
        title: 'Upcoming Consultation',
        description: `You have ${consultationCount} consultation${consultationCount !== 1 ? 's' : ''} scheduled.`
      });
    } else if (dnaReportUploaded || kitStatusnow === 'report_ready') {
      insights.push({
        title: 'Book Your Consultation',
        description: 'Schedule a geneticist consultation to discuss your DNA report findings.'
      });
    } else {
      insights.push({
        title: 'Next Steps',
        description: kitStatusnow === 'dna_sequencing' 
          ? 'Waiting for DNA report from the lab.'
          : 'Complete all required steps to proceed.'
      });
    }
    
    // Add nutrition tip if nutritionist is unlocked
    if (journeyStatus.nutritionistSetup.unlocked) {
      insights.push({
        title: 'Nutrition Tip',
        description: 'Based on your genetics, focus on balanced macronutrients for optimal health.'
      });
    } else {
      insights.push({
        title: 'Health Tip',
        description: 'Maintain a balanced diet while waiting for your personalized genetic recommendations.'
      });
    }
    
    return insights;
  };

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    } else {
      navigate('/login');
    }
  }, [token]);


useEffect(() => {
  // When journey status changes, regenerate genomic data
  if (uploadedFiles.length > 0) {
    console.log('Journey status updated, regenerating genomic data');
    const dnaReportUploaded = completionStatus.dnaReport;
    const allCompleted = completionStatus.allCompleted;
    generateGenomicData(uploadedFiles, dnaReportUploaded, allCompleted);
  }
}, [journeyStatus, uploadedFiles, completionStatus]);

useEffect(() => {
  // When consultations update, re-check the journey status
  if (consultations.length > 0) {
    console.log('Consultations updated, re-analyzing journey status');
    analyzeAppointments(consultations);
  }
}, [consultations]);


  // Calculate if dashboard is locked
  const isDashboardLocked = (hasPurchasedKit || uploadedFiles.length > 0) && 
                           kitStatusnow !== 'report_ready' && 
                           !completionStatus.dnaReport;

  // Handle navigation
  const handleConsentStep = (stepNumber) => {
    navigate(`/user/ConsentForm/${stepNumber}`);
  };

  const handleBookGeneticist = () => {
    if (kitStatusnow === 'report_ready' || completionStatus.dnaReport) {
      navigate('/user/consultant-finder?specialty=Geneticist');
    } else {
      toast.error("Please complete your DNA test first");
    }
  };

  const handleBookNutritionist = () => {
    if (journeyStatus.geneticistConsultation.reportAvailable) {
      navigate('/user/consultant-finder?specialty=Nutritionist');
    } else {
      toast.error("Complete Geneticist consultation and wait for their report first");
    }
  };

  const handleViewGeneticistReport = () => {
    navigate('/user/MyReports?type=geneticist');
  };

  const handleViewNutritionistReport = () => {
    navigate('/user/MyReports?type=nutritionist');
  };

  const handleViewReport = () => {
    navigate('/user/MyReports');
  };

  const handleBookDnaTest = () => {
    navigate('/user/BookDnaTest');
  };

  // Handle geneticist consultation booking/viewing
  const handleGeneticistAction = () => {
    if (journeyStatus.geneticistConsultation.booked || consultations.some(c => 
      c.consultant_type === 'Geneticist' || c.category === 'Geneticist')) {
      navigate('/user/ConsultationDashboard');
    } else if (kitStatusnow === 'report_ready' || completionStatus.dnaReport) {
      navigate('/user/consultant-finder?specialty=Geneticist');
    } else {
      toast.error("Please complete your DNA test first");
    }
  };

  // Handle nutritionist consultation booking/viewing
const handleNutritionistAction = () => {
  if (journeyStatus.nutritionistSetup.completed || consultations.some(c => 
    c.status === 'completed' && c.category === 'Nutritionist')) {
    navigate('/user/MyReports?type=nutritionist');
  } else if (journeyStatus.nutritionistSetup.booked || consultations.some(c => 
    c.status === 'booked' && c.category === 'Nutritionist')) {
    navigate('/user/ConsultationDashboard');
  } else if (journeyStatus.geneticistConsultation.completed || consultations.some(c => 
    c.status === 'completed' && c.category === 'Geneticist')) {
    navigate('/user/consultant-finder?specialty=Nutritionist');
  } else {
    toast.error("Complete Geneticist consultation first");
  }
};

  // Arrow components for slider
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
        <i className="fa-solid fa-chevron-right" style={{ color: "#112c63", fontSize: "16px" }}></i>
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
        <i className="fa-solid fa-chevron-left" style={{ color: "#112c63", fontSize: "16px" }}></i>
      </div>
    );
  }

  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      { breakpoint: 768, settings: { slidesToShow: 2, slidesToScroll: 1 } },
      { breakpoint: 600, settings: { slidesToShow: 1, slidesToScroll: 1 } },
    ],
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-[#e8ebf5] p-[20px]">
          <div className="max-w-5xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
              <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="h-6 bg-gray-300 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#e8ebf5] p-[20px] font-sans text-black">
        <div className="max-w-5xl mx-auto">
          {/* Header - Dynamic based on kit purchase */}
          <div className="w-100 flex justify-between items-start mb-6">
            <div className="bg-gradient-to-r from-[#0D4F8F] to-transparent p-4 rounded-lg">
              <p className="text-xl font-semibold mb-1">
                {(hasPurchasedKit || uploadedFiles.length > 0)
                  ? "Genomic Journey Tracking"
                  : "Overview of user's journey"}
              </p>
              <p className="text-gray-600 text-sm">
                {(hasPurchasedKit || uploadedFiles.length > 0)
                  ? completionStatus.dnaReport 
                    ? "Your DNA report is ready. Explore your genetic insights."
                    : completionStatus.allCompleted
                    ? "Your sample is being analyzed. Estimated completion soon."
                    : "Complete required steps to unlock your genomic dashboard."
                  : "Start your genetic journey by purchasing a DNA test kit."}
              </p>
            </div>
            {/* <div className="relative">
              <Bell className="w-6 h-6 text-gray-700" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {((hasPurchasedKit || uploadedFiles.length > 0) && !completionStatus.allCompleted) ? 
                  (3 - Object.values(completionStatus).filter(v => v === true).length + 1) : 
                  (completionStatus.dnaReport ? 1 : 0)}
              </span>
            </div> */}
          </div>

          {/* DNA Kit Tracking Section - Only show if kit purchased */}
          {(hasPurchasedKit || uploadedFiles.length > 0) && genomicData ? (
            <div className="bg-white rounded-xl shadow-sm mb-6 p-6">
              <div className="flex md:flex-row flex-col gap-3 md:gap-0 justify-between items-start mb-4 pb-4 border-b">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-3 h-3 rounded-full ${
                      completionStatus.dnaReport ? 'bg-green-500' :
                      completionStatus.allCompleted ? 'bg-yellow-500' :
                      'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE]'
                    }`}></div>
                    <p className="text-xl font-semibold">
                      Status: {genomicData.currentStage}
                    </p>
                  </div>
                  <p className="text-gray-600 text-sm">
                    {genomicData.statusDescription}
                  </p>
                </div>
                <div className="md:text-right">
                  <p className="text-xs text-gray-500 mb-1">
                    {completionStatus.dnaReport ? 'REPORT READY' : 'EST. REPORT DELIVERY'}
                  </p>
                  <p className="text-xl font-semibold text-gray-900">
                    {completionStatus.dnaReport ? 'Ready Now' : genomicData.estimatedDelivery}
                  </p>
                  <p className="text-xs text-gray-500">
                    {genomicData.deliveryNote}
                  </p>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="relative mb-4 pb-4 border-b">
                <div className="flex justify-between items-start overflow-x-auto">
                  {genomicData.steps.map((step, index) => (
                    <div key={index} className="flex flex-col items-center relative px-2" style={{ minWidth: '100px' }}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 ${
                        step.completed
                          ? "bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] text-white"
                          : step.current
                          ? "bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white"
                          : "bg-gray-200 text-gray-400"
                      }`}>
                        {step.completed ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : step.current ? (
                          <i className="fa-solid fa-arrows-rotate text-sm"></i>
                        ) : (
                          <span className="text-sm font-medium">{index + 1}</span>
                        )}
                      </div>

                      {index < genomicData.steps.length - 1 && (
                        <div className={`absolute top-5 left-[60%] w-full h-0.5 ${
                          step.completed
                            ? "bg-[#1e3a8a]"
                            : "border-t-2 border-dashed border-gray-300"
                        }`}></div>
                      )}
                      
                      <p className="text-xs font-medium mt-2 text-center whitespace-nowrap">
                        {step.label}
                      </p>
                      <p className="text-xs text-gray-500 text-center">
                        {step.date}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="py-4">
                <p className="text-sm mb-2">
                  {genomicData.progressText}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div className="h-2 rounded-full transition-all duration-500" 
                    style={{ 
                      width: `${genomicData.progress}%`,
                      backgroundColor: completionStatus.dnaReport ? '#10b981' : 
                                     completionStatus.allCompleted ? '#f59e0b' : '#3b82f6'
                    }}></div>
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-500">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  <p>{genomicData.note}</p>
                </div>
              </div>
            </div>
          ) : (
            /* No Kit Purchased - Show CTA */
            <div className="bg-white rounded-xl shadow-sm mb-6 p-6 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] rounded-full flex items-center justify-center">
                <i className="fa-solid fa-dna text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Start Your Genetic Journey
              </h3>
              <p className="text-gray-600 mb-4">
                Purchase a DNA test kit to unlock personalized genetic insights and health recommendations.
              </p>
              <button
                onClick={handleBookDnaTest}
                className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white px-6 py-3 rounded-lg font-medium hover:opacity-90"
              >
                Book DNA Test
              </button>
            </div>
          )}

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[20px] mb-[20px]">
            {/* DNA report summary card */}
            <div className="bg-white rounded-2xl p-[20px] shadow-md">
              <div className="flex items-center justify-between mb-4">
                <p className="mb-0 text-lg font-medium text-gray-900">
                  DNA report summary
                </p>
                <div>
                  <img
                    src="/assets/images/reporticon.svg"
                    alt="Test Status"
                    className="w-12 h-12"
                  />
                </div>
              </div>
              <p className="mb-0 text-gray-500 text-sm">
                {kitStatusnow === 'report_ready' || completionStatus.dnaReport
                  ? 'Your DNA analysis is complete'
                  : (hasPurchasedKit || uploadedFiles.length > 0)
                  ? 'DNA report pending analysis'
                  : 'No DNA report available'}
              </p>
              {(kitStatusnow === 'report_ready' || completionStatus.dnaReport) ? (
                <button
                  onClick={handleViewReport}
                  className="mt-3 text-blue-600 text-sm font-medium hover:underline"
                >
                  View Report →
                </button>
              ) : (hasPurchasedKit || uploadedFiles.length > 0) && completionStatus.allCompleted ? (
                <p className="mt-3 text-yellow-600 text-sm">
                  Report in progress
                </p>
              ) : null}
            </div>

            {/* Journey Progress Card */}
            <div className="bg-white rounded-2xl p-[20px] shadow-md">
              <div className="flex items-center justify-between mb-4">
                <p className="mb-0 text-lg font-semibold text-gray-900">
                  Journey Progress
                </p>
                <div>
                  <i className="fa-solid fa-route text-2xl text-blue-500"></i>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">DNA Test</span>
                  <CheckCircle className={`w-4 h-4 ${journeyStatus.dnaTest.completed ? 'text-green-500' : 'text-gray-400'}`} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Geneticist</span>
                  <UserCheck className={`w-4 h-4 ${
                    journeyStatus.geneticistConsultation.completed ? 'text-green-500' :
                    journeyStatus.geneticistConsultation.booked ? 'text-blue-500' :
                    'text-gray-400'
                  }`} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Nutritionist</span>
                  <Utensils className={`w-4 h-4 ${
                    journeyStatus.nutritionistSetup.completed ? 'text-green-500' :
                    journeyStatus.nutritionistSetup.booked ? 'text-blue-500' :
                    journeyStatus.nutritionistSetup.unlocked ? 'text-yellow-500' :
                    'text-gray-400'
                  }`} />
                </div>
              </div>
            </div>

            {/* Required steps card */}
            <div className="bg-white rounded-2xl p-[20px] shadow-md">
              <div className="flex items-center justify-between gap-3 mb-4">
                <p className="mb-0 text-lg font-semibold text-gray-900">
                  {(hasPurchasedKit || uploadedFiles.length > 0) ? 'Required Steps' : 'Any pending items'}
                </p>
                <div>
                  <img
                    src="/assets/images/listicon.svg"
                    alt="Test Status"
                    className="w-10 h-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                {(hasPurchasedKit || uploadedFiles.length > 0) ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Consent Form</span>
                      <CheckCircle className={`w-4 h-4 ${completionStatus.consent ? 'text-green-500' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Questionnaire</span>
                      <CheckCircle className={`w-4 h-4 ${completionStatus.questionnaire ? 'text-green-500' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">Blood Report</span>
                      <CheckCircle className={`w-4 h-4 ${completionStatus.bloodReport ? 'text-green-500' : 'text-gray-400'}`} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">DNA Report</span>
                      <CheckCircle className={`w-4 h-4 ${completionStatus.dnaReport ? 'text-green-500' : 'text-gray-400'}`} />
                    </div>
                  </>
                ) : (
                  <p className="mb-0 text-sm">No pending items. Purchase a DNA test to get started.</p>
                )}
              </div>
            </div>
          </div>

          {/* Action Required Section - Only show if kit purchased */}
          {(hasPurchasedKit || uploadedFiles.length > 0) && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-2xl font-semibold text-gray-900">
                  Action Required
                </p>
                {!completionStatus.allCompleted && (
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {3 - [completionStatus.consent, completionStatus.questionnaire, completionStatus.bloodReport]
                      .filter(v => v).length} steps remaining
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                {/* Consent Form */}
                <div className={`border rounded-xl p-4 shadow-md relative ${
                  completionStatus.consent ? 'border-green-500' : 'border-[#A2A2A2]'
                }`}>
                  <div className="absolute top-4 right-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      completionStatus.consent ? 'bg-[#13C82863]' : 'bg-gray-200'
                    }`}>
                      {completionStatus.consent ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <i className="fa-solid fa-file-alt text-gray-500"></i>
                      )}
                    </div>
                  </div>
                  <p className="text-xl font-semibold mb-2">Consent Form</p>
                  <p className="text-gray-600 mb-4">
                    Legal authorization for DNA processing.
                  </p>
                  <button
                    onClick={() => handleConsentStep(1)}
                    className={`w-full py-2 rounded-lg font-medium transition-all ${
                      completionStatus.consent 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gradient-to-r from-[#0A4E92] to-[#48AFE3] text-white hover:opacity-90'
                    }`}
                  >
                    {completionStatus.consent ? 'Completed ✓' : 'Complete Now'}
                  </button>
                </div>

                {/* Questionnaire */}
                <div className={`border rounded-xl p-4 shadow-md relative ${
                  completionStatus.questionnaire ? 'border-green-500' : 'border-[#A2A2A2]'
                }`}>
                  <div className="absolute top-4 right-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      completionStatus.questionnaire ? 'bg-[#13C82863]' : 'bg-gray-200'
                    }`}>
                      {completionStatus.questionnaire ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <i className="fa-solid fa-clipboard-list text-gray-500"></i>
                      )}
                    </div>
                  </div>
                  <p className="text-xl font-semibold mb-2">Health Questionnaire</p>
                  <p className="text-gray-600 mb-4">
                    Lifestyle and medical history data.
                  </p>
                  <button
                    onClick={() => handleConsentStep(2)}
                    className={`w-full py-2 rounded-lg font-medium transition-all ${
                      completionStatus.questionnaire 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gradient-to-r from-[#0A4E92] to-[#48AFE3] text-white hover:opacity-90'
                    }`}
                  >
                    {completionStatus.questionnaire ? 'Completed ✓' : 'Complete Now'}
                  </button>
                </div>

                {/* Blood Report */}
                <div className={`rounded-xl p-[3px] ${
                  !completionStatus.bloodReport 
                    ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE]' 
                    : 'border border-green-500'
                }`}>
                  <div className="bg-white rounded-xl p-4 relative">
                    <div className="absolute top-4 right-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        completionStatus.bloodReport ? 'bg-[#13C82863]' : 'bg-blue-100'
                      }`}>
                        {completionStatus.bloodReport ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <div className="w-3 h-3 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] rounded-full"></div>
                        )}
                      </div>
                    </div>
                    <p className="text-xl font-semibold mb-2">Blood Biomarker Report</p>
                    <p className="text-gray-600 mb-4">
                      Upload a recent report (last 12 months) to correlate with genomic data.
                    </p>
                    <button
                      onClick={() => handleConsentStep(3)}
                      className={`w-full font-medium py-2 rounded-lg transition-all ${
                        completionStatus.bloodReport 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white hover:opacity-90'
                      }`}
                    >
                      {completionStatus.bloodReport ? 'Completed ✓' : 'Upload Report'}
                    </button>
                  </div>
                </div>

                {/* Geneticist Consultation */}
               {/* Geneticist Consultation */}
{/* Geneticist Consultation */}
{/* Geneticist Consultation */}
<div className={`border rounded-xl p-4 shadow-md relative ${
  consultations.some(c => c.status === 'completed') ? 'border-green-500' :
  consultations.some(c => c.status === 'booked') ? 'border-blue-500' :
  (kitStatusnow === 'report_ready' || completionStatus.dnaReport) ? 'border-blue-500' :
  'border-[#A2A2A2]'
}`}>
  <div className="absolute top-4 right-4">
    {consultations.some(c => c.status === 'completed') ? (
      <CheckCircle className="w-6 h-6 text-green-500" />
    ) : consultations.some(c => c.status === 'booked') ? (
      <i className="fa-solid fa-video text-blue-500 text-xl"></i>
    ) : (kitStatusnow === 'report_ready' || completionStatus.dnaReport) ? (
      <UserCheck className="w-6 h-6 text-blue-500" />
    ) : (
      <Lock className="w-6 h-6 text-gray-400" />
    )}
  </div>
  <p className="text-xl font-semibold mb-2">Geneticist Consultation</p>
  <p className="text-gray-600 mb-4">
    {consultations.some(c => c.status === 'completed') 
      ? 'Consultation completed. Report available.'
      : consultations.some(c => c.status === 'booked') 
      ? 'Appointment scheduled.'
      : 'Review your DNA findings with a specialist.'}
  </p>
  <button
    onClick={() => {
      if (consultations.some(c => c.status === 'completed')) {
        navigate('/user/MyReports?type=geneticist');
      } else if (consultations.some(c => c.status === 'booked')) {
        navigate('/user/ConsultationDashboard');
      } else if (kitStatusnow === 'report_ready' || completionStatus.dnaReport) {
        navigate('/user/consultant-finder?specialty=Geneticist');
      }
    }}
    disabled={!(kitStatusnow === 'report_ready' || completionStatus.dnaReport || 
                consultations.some(c => c.status === 'booked') || 
                consultations.some(c => c.status === 'completed'))}
    className={`w-full py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
      consultations.some(c => c.status === 'completed')
        ? 'bg-green-100 text-green-700 hover:bg-green-200'
        : (kitStatusnow === 'report_ready' || completionStatus.dnaReport || consultations.some(c => c.status === 'booked'))
        ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white hover:opacity-90'
        : 'bg-[#DFDFDF] text-gray-500 cursor-not-allowed'
    }`}
  >
    {consultations.some(c => c.status === 'completed') ? (
      <>
        View Consultation Report
        <ArrowRight className="w-4 h-4" />
      </>
    ) : consultations.some(c => c.status === 'booked') ? (
      <>
        View Appointment
        <ArrowRight className="w-4 h-4" />
      </>
    ) : (kitStatusnow === 'report_ready' || completionStatus.dnaReport) ? (
      <>
        Book Session
        <ArrowRight className="w-4 h-4" />
      </>
    ) : (
      <>
        <Lock className="w-4 h-4" />
        Complete DNA Test
      </>
    )}
  </button>
</div>

                {/* Nutritionist Setup - Only shown if geneticist report is available */}
               {(journeyStatus.nutritionistSetup.unlocked || 
  journeyStatus.nutritionistSetup.completed || 
  journeyStatus.nutritionistSetup.booked) && (
  <div className={`border rounded-xl p-4 shadow-md relative ${
    journeyStatus.nutritionistSetup.completed ? 'border-green-500' :
    journeyStatus.nutritionistSetup.booked ? 'border-blue-500' :
    'border-yellow-500'
  }`}>
    <div className="absolute top-4 right-4">
      {journeyStatus.nutritionistSetup.completed ? (
        <CheckCircle className="w-6 h-6 text-green-500" />
      ) : journeyStatus.nutritionistSetup.booked ? (
        <i className="fa-solid fa-utensils text-blue-500 text-xl"></i>
      ) : (
        <Utensils className="w-6 h-6 text-yellow-500" />
      )}
    </div>
    <p className="text-xl font-semibold mb-2">Nutritionist Setup</p>
    <p className="text-gray-600 mb-4">
      {journeyStatus.nutritionistSetup.completed 
        ? 'Nutrition plan completed.'
        : journeyStatus.nutritionistSetup.booked 
        ? 'Appointment scheduled.'
        : 'Get personalized nutrition recommendations based on genetics.'}
    </p>
    <button
      onClick={handleNutritionistAction}
      className={`w-full py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${
        journeyStatus.nutritionistSetup.completed
          ? 'bg-green-100 text-green-700'
          : journeyStatus.nutritionistSetup.booked
          ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white hover:opacity-90'
          : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:opacity-90'
      }`}
    >
      {journeyStatus.nutritionistSetup.completed ? (
        <>
          View Nutrition Plan
          <ArrowRight className="w-4 h-4" />
        </>
      ) : journeyStatus.nutritionistSetup.booked ? (
        <>
          View Appointment
          <ArrowRight className="w-4 h-4" />
        </>
      ) : (
        <>
          Book Nutritionist
          <ArrowRight className="w-4 h-4" />
        </>
      )}
    </button>
  </div>
)}
              </div>

              <p className="text-sm text-gray-500 mt-3">
                Required to unlock full dashboard features.
              </p>
            </div>
          )}

          {isDashboardLocked && (
            <div className="relative">
              <div className="filter blur-sm pointer-events-none select-none opacity-50">
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div className="bg-white rounded-xl shadow-sm p-5 h-20"></div>
                  <div className="bg-white rounded-xl shadow-sm p-5 h-20"></div>
                  <div className="bg-white rounded-xl shadow-sm p-5 h-20"></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm mb-6 h-40"></div>
              </div>

              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 rounded-xl">
                <div className="text-center rounded-xl max-w-md mx-4 p-8">
                  <div className="flex justify-center items-center mb-4">
                    <Lock className="w-16 h-16 text-gray-400" />
                  </div>
                  <p className="text-2xl font-medium mb-2">
                    Dashboard Locked
                  </p>
                  <p className="text-gray-600 mb-4">
                    Complete all required steps and wait for DNA report to unlock full dashboard.
                  </p>
                  <div className="flex flex-col gap-2">
                    {!completionStatus.allCompleted && (
                      <p className="text-sm text-red-600">
                        Complete all required steps above
                      </p>
                    )}
                    {completionStatus.allCompleted && !completionStatus.dnaReport && (
                      <p className="text-sm text-blue-600">
                        Waiting for DNA report from our lab
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Dashboard (Unlocked) */}
          {!isDashboardLocked && uploadedFiles.length > 0 && genomicData && (
            <>
              {/* My DNA Report & Wellness Plan */}
              {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="bg-white flex flex-col justify-between rounded-xl p-6 border border-[#A2A2A2]">
                  <div>
                    <p className="text-2xl font-semibold mb-1">My DNA Report</p>
                    <p className="text-lg text-gray-600 mb-4">
                      Comprehensive genetic analysis & biomarkers.
                    </p>
                  </div>
                  <button 
                    onClick={handleViewReport}
                    className="flex items-center gap-2 text-blue-700 hover:text-blue-900 font-medium"
                  >
                    View Report
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-white flex flex-col justify-between rounded-xl p-6 border border-blue-600">
                  <div>
                    <p className="text-2xl font-semibold mb-1">
                      Genomic Wellness Plan
                    </p>
                    <p className="text-lg text-gray-600 mb-4">
                      Actionable health insights based on your DNA.
                    </p>
                  </div>
                  <a href="#" className="flex items-center gap-2 text-blue-700 hover:text-blue-900 font-medium">
                    View Wellness plan
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div> */}

              {/* Specialist Consultations */}
             {/* Specialist Consultations */}
{/* Specialist Consultations */}
<div className="bg-white border border-[#A2A2A2] rounded-xl shadow-sm mb-6">
  <div className="bg-gray-100 border-b border-[#A2A2A2] px-5 py-3 rounded-t-xl">
    <p className="text-2xl font-semibold">
      Specialist Consultations
    </p>
    {consultations.length > 0 && (
      <p className="text-sm text-gray-600 mt-1">
        {consultations.length} appointment{consultations.length !== 1 ? 's' : ''} scheduled
      </p>
    )}
  </div>
  <div className="py-6 px-5 md:px-8">
    {/* Geneticist Section */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <i className="fa-solid fa-dna text-blue-600 text-xl"></i>
        </div>
        <div>
          <p className="font-semibold text-xl">
            Geneticist Consultation
          </p>
          <p className="text-sm text-gray-600">
            {consultations.some(c => c.status === 'completed' && 
              (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) 
              ? 'Review completed. Report available.'
              : consultations.some(c => c.status === 'booked' && 
                (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) 
              ? 'Appointment scheduled.'
              : 'Step 1: Review your DNA findings.'}
          </p>
        </div>
      </div>
      <button 
        onClick={() => {
          const hasCompletedGeneticist = consultations.some(c => c.status === 'completed' && 
            (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist'));
          const hasBookedGeneticist = consultations.some(c => c.status === 'booked' && 
            (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist'));
          
          if (hasCompletedGeneticist) {
            navigate('/user/MyReports?type=geneticist');
          } else if (hasBookedGeneticist) {
            navigate('/user/ConsultationDashboard');
          } else {
            navigate('/user/consultant-finder?specialty=Geneticist');
          }
        }}
        className={`px-6 py-2 rounded-lg font-medium ${
          consultations.some(c => c.status === 'completed' && 
            (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist'))
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : consultations.some(c => c.status === 'booked' && 
              (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) || 
              (kitStatusnow === 'report_ready' || completionStatus.dnaReport)
            ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white hover:opacity-90'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
        disabled={!(consultations.some(c => c.status === 'completed' && 
                     (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) || 
                   consultations.some(c => c.status === 'booked' && 
                     (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) || 
                   (kitStatusnow === 'report_ready' || completionStatus.dnaReport))}
      >
        {consultations.some(c => c.status === 'completed' && 
          (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) 
          ? 'View Report' 
          : consultations.some(c => c.status === 'booked' && 
            (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')) 
          ? 'View Appointment' 
          : 'Book Session'}
      </button>
    </div>
    
    {/* Nutritionist Section */}
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
          <i className="fa-solid fa-apple-alt text-yellow-600 text-xl"></i>
        </div>
        <div>
          <p className="font-semibold text-xl">
            Nutritionist Consultation
          </p>
          <p className="text-sm text-gray-600">
            {consultations.some(c => c.status === 'completed' && 
              (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) 
              ? 'Nutrition plan completed. Report available.'
              : consultations.some(c => c.status === 'booked' && 
                (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) 
              ? 'Appointment scheduled.'
              : 'Step 2: Get personalized nutrition recommendations.'}
          </p>
        </div>
      </div>
      <button 
        onClick={() => {
          const hasCompletedNutritionist = consultations.some(c => c.status === 'completed' && 
            (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist'));
          const hasBookedNutritionist = consultations.some(c => c.status === 'booked' && 
            (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist'));
          const hasCompletedGeneticist = consultations.some(c => c.status === 'completed' && 
            (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist'));
          
          if (hasCompletedNutritionist) {
            navigate('/user/MyReports?type=nutritionist');
          } else if (hasBookedNutritionist) {
            navigate('/user/ConsultationDashboard');
          } else if (hasCompletedGeneticist || journeyStatus.geneticistConsultation.completed) {
            navigate('/user/consultant-finder?specialty=Nutritionist');
          } else {
            toast.error("Complete Geneticist consultation first");
          }
        }}
        className={`px-6 py-2 rounded-lg font-medium ${
          consultations.some(c => c.status === 'completed' && 
            (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist'))
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : consultations.some(c => c.status === 'booked' && 
              (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist'))
            ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white hover:opacity-90'
            : (journeyStatus.geneticistConsultation.completed || 
               consultations.some(c => c.status === 'completed' && 
                 (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')))
            ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:opacity-90'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
        disabled={!(consultations.some(c => c.status === 'completed' && 
                     (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) || 
                   consultations.some(c => c.status === 'booked' && 
                     (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) || 
                   journeyStatus.geneticistConsultation.completed || 
                   consultations.some(c => c.status === 'completed' && 
                     (c.category === 'Geneticist' || c.consultant_category === 'Geneticist' || c.consultant_type === 'Geneticist')))}
      >
        {consultations.some(c => c.status === 'completed' && 
          (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) 
          ? 'View Report' 
          : consultations.some(c => c.status === 'booked' && 
            (c.category === 'Nutritionist' || c.consultant_category === 'Nutritionist' || c.consultant_type === 'Nutritionist')) 
          ? 'View Appointment' 
          : 'Book Session'}
      </button>
    </div>
  </div>
</div>

              {/* Your Genetic Journey Slider */}
              {/* {genomicData.journeyTimeline && genomicData.journeyTimeline.length > 0 && (
                <div className="bg-white rounded-xl border border-[#A2A2A2] shadow-sm p-6 mb-6">
                  <p className="text-xl font-semibold mb-4">
                    Your Genetic Journey
                  </p>
                  <Slider {...sliderSettings}>
                    {genomicData.journeyTimeline.map((item, index) => (
                      <div key={index} className="px-2">
                        <div className="border border-[#A2A2A2] shadow-md rounded-lg p-4 h-full">
                          <div className="flex justify-between items-center gap-2 mb-3">
                            <span className={`text-sm font-medium ${
                              item.status === 'completed' ? 'text-green-600' :
                              item.status === 'processing' ? 'text-yellow-600' :
                              item.status === 'pending' ? 'text-blue-600' :
                              item.status === 'booked' ? 'text-purple-600' :
                              'text-gray-600'
                            }`}>
                              {item.status.toUpperCase()}
                            </span>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              item.status === 'completed' ? 'bg-green-100' :
                              item.status === 'pending' ? 'bg-blue-100' :
                              item.status === 'booked' ? 'bg-purple-100' :
                              'bg-gray-100'
                            }`}>
                              <i className={item.icon}></i>
                            </div>
                          </div>
                          <p className="font-semibold text-lg mb-1">{item.title}</p>
                          <p className="text-sm text-gray-500 mb-3">{item.description}</p>
                          <button 
                            onClick={() => {
                              if (item.title === '1st Geneticist Consultation') {
                                handleGeneticistAction();
                              } else if (item.title === 'Nutritionist Setup') {
                                handleNutritionistAction();
                              } else if (item.title === 'DNA Report Generated') {
                                handleViewReport();
                              }
                            }}
                            className={`w-full py-2 rounded-lg text-sm font-medium ${
                              item.status === 'completed' 
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'pending' || item.status === 'booked'
                                ? 'bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white'
                                : 'bg-gray-200 text-gray-600 cursor-not-allowed'
                            }`}
                            disabled={item.status === 'upcoming'}
                          >
                            {item.buttonText}
                          </button>
                        </div>
                      </div>
                    ))}
                  </Slider>
                </div>
              )} */}
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}