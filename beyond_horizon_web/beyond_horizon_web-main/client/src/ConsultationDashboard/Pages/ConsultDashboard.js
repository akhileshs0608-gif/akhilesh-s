// import React, { useState, useEffect } from "react";
// import DashboardLayout from "./DashboardLayout";
// import CalendarPopup from "./CalendarPopup";
// import moment from "moment";
// import { SERVER_URL } from "../../config/config";
// import toast from "react-hot-toast";
// import { useNavigate } from 'react-router-dom';

// const ConsultDashboard = () => {
//   const [openCalendar, setOpenCalendar] = useState(false); 
//   const [openUpcomingCalendar, setOpenUpcomingCalendar] = useState(false); 
//   const [openPreviousCalendar, setOpenPreviousCalendar] = useState(false); 
//   const [stats, setStats] = useState({
//     todaysAppointments: 0,
//     unreadMessages: 0,
//     pendingReports: 0,
//   });
//   const [upcomingAppointments, setUpcomingAppointments] = useState([]);
//   const [previousAppointments, setPreviousAppointments] = useState([]);
//   const [loading, setLoading] = useState(true);

// const [pageUpcoming, setPageUpcoming] = useState(1);
// const [pagePrevious, setPagePrevious] = useState(1);
// const [limit, setLimit] = useState(3);
// const [totalUpcoming, setTotalUpcoming] = useState(0);
// const [totalPrevious, setTotalPrevious] = useState(0);
// const [selectedUpcomingDate, setSelectedUpcomingDate] = useState("");
// const [selectedPreviousDate, setSelectedPreviousDate] = useState("");

// const [openModal, setOpenModal] = useState(false);
// const [selectedAppointment, setSelectedAppointment] = useState(null);
// const [statusUpdating, setStatusUpdating] = useState(false);
//   const token = localStorage.getItem("consultantToken");

// const navigate = useNavigate();
//   useEffect(() => {
//     document.title = "Consultation Dashboard - Beyond Horizon";
//     const checkPasswordStatus = async () => {
//       try {
//         const res = await fetch(`${SERVER_URL}/api/consultant/checkPasswordStatus`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         const data = await res.json();
//         console.log(data,'password status');
//         if (data && data.password_status === 'system') {
//           navigate('/consultant-update-password');
//         }
//       } catch (err) {
//         console.error("Error checking password status:", err);
//       }
//     };
//     checkPasswordStatus();
//   }, []);
//   // ✅ Fetch dashboard stats
//   const fetchDashboardStats = async () => {
//     try {
//       const res = await fetch(`${SERVER_URL}/api/consultant/dashboard/stats`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       if (data.success) setStats(data.data);
//     } catch (err) {
//       console.error("Error fetching stats:", err);
//     }
//   };

// const fetchAppointments = async (type, pageNum = 1, date = "") => {
//   try {
//     const url = new URL(`${SERVER_URL}/api/consultant/dashboard/appointments`);
//     url.searchParams.append("type", type);
//     url.searchParams.append("page", pageNum);
//     url.searchParams.append("limit", limit);
//     if (date) url.searchParams.append("date", date);

//     const res = await fetch(url, {
//       headers: { Authorization: `Bearer ${token}` },
//     });
//     const data = await res.json();

//     if (data.success) {
//       if (type === "upcoming") {
//         setUpcomingAppointments(data.data || []);
//         setTotalUpcoming(data.pagination?.total || 0);
//       } else {
//         setPreviousAppointments(data.data || []);
//         setTotalPrevious(data.pagination?.total || 0);
//       }
//     }
//   } catch (err) {
//     console.error(`Error fetching ${type} appointments:`, err);
//   } finally {
//     setLoading(false);
//   }
// };
// const handleUpdateStatus = async (newStatus) => {
//   if (!selectedAppointment) return;
//   setStatusUpdating(true);

//   try {
//     const res = await fetch(`${SERVER_URL}/api/consultant/appointments/${selectedAppointment.id}/status`, {
//       method: "PUT",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify({ status: newStatus }),
//     });

//     const data = await res.json();

//     if (res.ok) {
//       toast.success("Status updated successfully!");
//       setOpenModal(false);
//         fetchAppointments("upcoming", pageUpcoming, selectedUpcomingDate);
//   fetchAppointments("past", pagePrevious, selectedPreviousDate);
//     } else {
//       toast.error(data.message || "Failed to update status");
//     }
//   } catch (err) {
//     console.error(err);
//     toast.error("Something went wrong!");
//   } finally {
//     setStatusUpdating(false);
//   }
// };

// const handleOpenModal = (appointment) => {
//   setSelectedAppointment(appointment);
//   setOpenModal(true);
// };


// useEffect(() => {
//   fetchDashboardStats();
//   fetchAppointments("upcoming", pageUpcoming, selectedUpcomingDate);
//   fetchAppointments("past", pagePrevious, selectedPreviousDate);
// }, [pageUpcoming, pagePrevious, selectedUpcomingDate, selectedPreviousDate]);


//   return (
//     <DashboardLayout>
//       <div className="min-h-screen p-[20px] text-black">
//         <div className="max-w-6xl mx-auto">
//           <div className="mb-8">
//             <p className="text-xl font-semibold mb-1">Good Morning, Dr. Mark</p>
//             <p className="text-black/50 font-medium">
//               Here's your day at a glance
//             </p>
//           </div>

//           {/* ======== Stats Section ======== */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
//             {/* Today's Appointments */}
//             <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[4px] rounded-2xl">
//               <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-2xl text-white">
//                 <div className="text-7xl font-semibold mb-4 text-center px-5 pt-4">
//                   {stats.todaysAppointments}
//                 </div>
//                 <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[3px] rounded-2xl">
//                   <div
//                     style={{
//                       background:
//                         "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
//                     }}
//                     className="rounded-2xl px-4 py-3 flex justify-center items-center gap-2"
//                   >
//                     <i className="fa-regular fa-calendar"></i>
//                     <span className="font-semibold">Today's Appointments</span>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Unread Messages */}
//             <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[4px] rounded-2xl">
//               <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-2xl text-white">
//                 <div className="text-7xl font-semibold mb-4 text-center px-5 pt-4">
//                   {stats.unreadMessages}
//                 </div>
//                 <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[3px] rounded-2xl">
//                   <div
//                     style={{
//                       background:
//                         "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
//                     }}
//                     className="rounded-2xl px-4 py-3 flex justify-center items-center gap-2"
//                   >
//                     <span className="font-semibold">Unread Messages</span>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Reports Pending */}
//             <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[4px] rounded-2xl">
//               <div className="bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] rounded-2xl text-white">
//                 <div className="text-7xl font-semibold mb-4 text-center px-5 pt-4">
//                   {stats.pendingReports}
//                 </div>
//                 <div className="bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] pt-[3px] rounded-2xl">
//                   <div
//                     style={{
//                       background:
//                         "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
//                     }}
//                     className="rounded-2xl px-4 py-3 flex justify-center items-center gap-2"
//                   >
//                     <span className="font-semibold">Reports Pending</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* ======== Upcoming Appointments ======== */}
//          <div className="bg-white rounded-2xl border border-black mb-6">
//       {/* Header */}
//       <div className="flex sm:flex-row flex-col gap-3 sm:gap-0 justify-between items-center border-b border-black/50 p-2">
//         <p className="text-lg md:text-xl font-semibold mb-0">
//           Upcoming Appointments
//         </p>

//         <div className="relative">
//           <div
//             onClick={() => setOpenUpcomingCalendar(true)}
//             className="cursor-pointer flex items-center gap-2 px-2 py-1 border-2 border-black rounded-full sm:text-base text-sm"
//           >
//             <span className="font-semibold">
//               {selectedUpcomingDate
//                 ? moment(selectedUpcomingDate).format("DD MMM YYYY")
//                 : "Time/Date"}
//             </span>
//             <i className="fa-solid fa-caret-down"></i>
//           </div>

          
//         </div>
//       </div>

//       {/* Table */}
//       <div className="w-full overflow-hidden overflow-x-auto whitespace-nowrap">
//         <table className="w-full overflow-hidden">
//           <thead>
//             <tr className="border-b border-gray-200 bg-[#E5E5E5]">
//               <th className="text-center py-2 px-2 text-gray-500 font-medium">
//                 Time/Date
//               </th>
//               <th className="text-center py-2 px-2 text-black/50 font-medium">
//                 User
//               </th>
//               <th className="text-center py-2 px-2 text-black/50 font-medium">
//                 Service
//               </th>
//               <th className="text-center py-2 px-2 text-black/50 font-medium">
//                 Status
//               </th>
//               <th className="text-center py-2 px-2 text-black/50 font-medium">
//                 Action
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {loading ? (
//               <tr>
//                 <td colSpan="5" className="text-center py-3 text-gray-500">
//                   Loading...
//                 </td>
//               </tr>
//             ) : upcomingAppointments.length === 0 ? (
//               <tr>
//                 <td colSpan="5" className="text-center py-3 text-gray-500">
//                   No upcoming appointments
//                 </td>
//               </tr>
//             ) : (
//               upcomingAppointments.map((appointment, index) => (
//                 <tr
//                   key={index}
//                   className="border-b border-gray-200 font-medium text-center"
//                 >
//                   <td className="py-2 px-2">
//                     {appointment.time} <br />
//                     {appointment.appointment_date}
//                   </td>
//                   <td className="py-2 px-2">{appointment.user}</td>
//                   <td className="py-2 px-2">{appointment.service}</td>
//                   <td className="py-2 px-2">
//                     <span className="px-3 py-2 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white rounded-2xl font-medium inline-block">
//                       {appointment.status}
//                     </span>
//                   </td>
//                   <td className="py-2 px-2">
//                    <div
//   className="cursor-pointer text-[#195FC1] font-semibold"
//   onClick={() => handleOpenModal(appointment)}
// >
//   Open
// </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       <div className="flex justify-between items-center px-4 py-3 border-t border-gray-200">
//   <button
//     disabled={pageUpcoming === 1}
//     onClick={() => setPageUpcoming((p) => Math.max(p - 1, 1))}
//     className="px-4 py-1 border border-gray-400 rounded-lg disabled:opacity-50"
//   >
//     Prev
//   </button>

//   <span className="font-semibold text-gray-600">
//     Page {pageUpcoming}
//     {totalUpcoming > 0 ? ` / ${Math.ceil(totalUpcoming / limit)}` : ""}
//   </span>

//   <button
//     disabled={upcomingAppointments.length < limit}
//     onClick={() => setPageUpcoming((p) => p + 1)}
//     className="px-4 py-1 border border-gray-400 rounded-lg disabled:opacity-50"
//   >
//     Next
//   </button>
// </div>

//     </div>

//           {/* ======== Previous Appointments ======== */}
//           <div className="bg-white rounded-2xl border border-black mb-6">
//             <div className="flex sm:flex-row flex-col gap-3 sm:gap-0 justify-between items-center border-b border-black/50 p-2">
//               <p className=" text-lg sm:text-xl font-semibold mb-0 ">
//                 Previous Appointments
//               </p>
//               <div
//                 onClick={() => setOpenPreviousCalendar(true)}
//                 className="cursor-pointer flex items-center gap-2 px-2 py-1 border-2 border-black rounded-full sm:text-base text-sm "
//               >
//                 <span className="font-semibold">
//               {selectedPreviousDate
//                 ? moment(selectedPreviousDate).format("DD MMM YYYY")
//                 : "Time/Date"}
//             </span>
//                 <i className="fa-solid fa-caret-down"></i>
//               </div>
//             </div>

//             <div className="w-full overflow-hidden overflow-x-auto whitespace-nowrap">
//               <table className="w-full">
//                 <thead>
//                   <tr className="border-b border-gray-200 bg-[#E5E5E5] ">
//                     <th className="text-center py-2 px-2 font-medium">
//                       Time/Date
//                     </th>
//                     <th className="text-center py-2 px-2 font-medium">User</th>
//                     <th className="text-center py-2 px-2 font-medium">
//                       Service
//                     </th>
//                     <th className="text-center py-2 px-2 font-medium">
//                       Status
//                     </th>
//                     <th className="text-center py-2 px-2 font-medium">
//                       Action
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {loading ? (
//                     <tr>
//                       <td colSpan="5" className="text-center py-3 text-gray-500">
//                         Loading...
//                       </td>
//                     </tr>
//                   ) : previousAppointments.length === 0 ? (
//                     <tr>
//                       <td colSpan="5" className="text-center py-3 text-gray-500">
//                         No previous appointments
//                       </td>
//                     </tr>
//                   ) : (
//                     previousAppointments.map((appointment, index) => (
//                       <tr
//                         key={index}
//                         className="border-b border-gray-200 font-medium text-center"
//                       >
//                         <td className="py-2 px-2">
//                           {appointment.time} <br />
//                           {appointment.appointment_date}
//                         </td>
//                         <td className="py-2 px-2">{appointment.user}</td>
//                         <td className="py-2 px-2">{appointment.service}</td>
//                         <td className="py-2 px-2">
//                           <span className="px-4 py-2 bg-gradient-to-r from-[#0797BC] to-[#00C257] text-white rounded-2xl font-medium inline-block">
//                             {appointment.status}
//                           </span>
//                         </td>
//                         <td className="py-2 px-2">
//                           <div
//   className="cursor-pointer text-[#195FC1] font-semibold"
//   onClick={() => handleOpenModal(appointment)}
// >
//   Open
// </div>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//                     <div className="flex justify-between items-center px-4 py-3 border-t border-gray-200">
//   <button
//     disabled={pagePrevious === 1}
//     onClick={() => setPagePrevious((p) => Math.max(p - 1, 1))}
//     className="px-4 py-1 border border-gray-400 rounded-lg disabled:opacity-50"
//   >
//     Prev
//   </button>

//   <span className="font-semibold text-gray-600">
//     Page {pagePrevious}
//     {totalPrevious > 0 ? ` / ${Math.ceil(totalPrevious / limit)}` : ""}
//   </span>

//   <button
//     disabled={previousAppointments.length < limit}
//     onClick={() => setPagePrevious((p) => p + 1)}
//     className="px-4 py-1 border border-gray-400 rounded-lg disabled:opacity-50"
//   >
//     Next
//   </button>
// </div>
//           </div>
 

// {openUpcomingCalendar && (
//   <div className="fixed inset-0 z-50 backdrop-blur flex justify-center items-center">
//     <div className="w-full max-w-sm z-50">
//       <CalendarPopup
//         onClose={() => setOpenUpcomingCalendar(false)}
//         onSelectDate={(date) => {
//           setSelectedUpcomingDate(date);
//           setOpenUpcomingCalendar(false);
//         }}
//       />
//     </div>
//   </div>
// )}

// {openPreviousCalendar && (
//   <div className="fixed inset-0 z-50 backdrop-blur flex justify-center items-center">
//     <div className="w-full max-w-sm z-50">
//       <CalendarPopup
//         onClose={() => setOpenPreviousCalendar(false)}
//         onSelectDate={(date) => {
//           setSelectedPreviousDate(date);
//           setOpenPreviousCalendar(false);
//         }}
//       />
//     </div>
//   </div>
// )}


//           {openModal && selectedAppointment && (
//   <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//     <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-lg relative">
//       <button
//         className="absolute top-3 right-3 text-gray-500 hover:text-black"
//         onClick={() => setOpenModal(false)}
//       >
//         <i className="fa-solid fa-xmark text-xl"></i>
//       </button>

//       <h2 className="text-xl font-semibold mb-4 text-center">
//         Appointment Details
//       </h2>

//       <div className="space-y-3 text-gray-700">
//         <p><strong>User:</strong> {selectedAppointment.user}</p>
//         <p><strong>Service:</strong> {selectedAppointment.service}</p>
//         <p><strong>Date:</strong> {selectedAppointment.appointment_date}</p>
//         <p><strong>Time:</strong> {selectedAppointment.time}</p>
//         <p><strong>Status:</strong> 
//           <span className="ml-2 font-semibold text-blue-600">
//             {selectedAppointment.status}
//           </span>
//         </p>
//       </div>

//       <div className="mt-5 border-t pt-4">
//         <p className="font-semibold mb-2">Update Status:</p>
//         <div className="flex flex-wrap gap-2">
//           {['available', 'booked', 'completed', 'cancelled','expired'].map((status) => (
//             <button
//               key={status}
//               disabled={statusUpdating}
//               onClick={() => handleUpdateStatus(status)}
//               className={`px-3 py-1.5 rounded-lg border text-sm font-medium 
//                 ${selectedAppointment.status === status
//                   ? "bg-blue-600 text-white"
//                   : "border-gray-400 text-gray-700 hover:bg-gray-100"}
//               `}
//             >
//               {status}
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   </div>
// )}

//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default ConsultDashboard;
import React, { useState, useEffect } from "react";
import DashboardLayout from "./DashboardLayout";
import CalendarPopup from "./CalendarPopup";
import moment from "moment";
import { SERVER_URL } from "../../config/config";
import toast from "react-hot-toast";
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, FileText, CheckCircle, XCircle, MessageSquare, TrendingUp, ChevronLeft, ChevronRight, AlertCircle, X } from "lucide-react";

const ConsultDashboard = () => {
  const [openUpcomingCalendar, setOpenUpcomingCalendar] = useState(false); 
  const [openPreviousCalendar, setOpenPreviousCalendar] = useState(false); 
  const [stats, setStats] = useState({
    todaysAppointments: 0,
    unreadMessages: 0,
    pendingReports: 0,
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [previousAppointments, setPreviousAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageUpcoming, setPageUpcoming] = useState(1);
  const [pagePrevious, setPagePrevious] = useState(1);
  const [limit, setLimit] = useState(3);
  const [totalUpcoming, setTotalUpcoming] = useState(0);
  const [totalPrevious, setTotalPrevious] = useState(0);
  const [selectedUpcomingDate, setSelectedUpcomingDate] = useState("");
  const [selectedPreviousDate, setSelectedPreviousDate] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationError, setCancellationError] = useState("");
  
  const token = localStorage.getItem("consultantToken");
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Consultation Dashboard - Beyond Horizon";
    const checkPasswordStatus = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/api/consultant/checkPasswordStatus`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data && data.password_status === 'system') {
          navigate('/consultant-update-password');
        }
      } catch (err) {
        console.error("Error checking password status:", err);
      }
    };
    checkPasswordStatus();
  }, []);

  // Fetch dashboard stats
  const fetchDashboardStats = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/consultant/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchAppointments = async (type, pageNum = 1, date = "") => {
    try {
      const url = new URL(`${SERVER_URL}/api/consultant/dashboard/appointments`);
      url.searchParams.append("type", type);
      url.searchParams.append("page", pageNum);
      url.searchParams.append("limit", limit);
      if (date) url.searchParams.append("date", date);

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        if (type === "upcoming") {
          setUpcomingAppointments(data.data || []);
          setTotalUpcoming(data.pagination?.total || 0);
        } else {
          setPreviousAppointments(data.data || []);
          setTotalPrevious(data.pagination?.total || 0);
        }
      }
    } catch (err) {
      console.error(`Error fetching ${type} appointments:`, err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus, reason = null) => {
    if (!selectedAppointment) return;
    setStatusUpdating(true);

    try {
      const res = await fetch(`${SERVER_URL}/api/consultant/appointments/${selectedAppointment.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          status: newStatus,
          cancellation_reason: reason 
        }),
      });

      const data = await res.json();

      if (res.ok) {
        if (newStatus === "completed") {
          toast.success("Appointment marked as completed!");
        } else if (newStatus === "cancelled") {
          toast.success("Appointment cancelled successfully!");
        }
        
        // Close all modals
        setOpenModal(false);
        setShowConfirmDialog(false);
        setShowCancelDialog(false);
        setCancellationReason("");
        setCancellationError("");
        
        // Refresh appointments
        fetchAppointments("upcoming", pageUpcoming, selectedUpcomingDate);
        fetchAppointments("past", pagePrevious, selectedPreviousDate);
      } else {
        toast.error(data.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleOpenModal = (appointment) => {
    setSelectedAppointment(appointment);
    setOpenModal(true);
  };

  const handleCompleteClick = () => {
    setShowConfirmDialog(true);
  };

  const handleCancelClick = () => {
    setShowCancelDialog(true);
  };

  const confirmComplete = () => {
    handleUpdateStatus("completed");
  };

  const confirmCancel = () => {
    // Validate cancellation reason
    if (!cancellationReason.trim()) {
      setCancellationError("Please provide a reason for cancellation");
      return;
    }
    
    if (cancellationReason.trim().length < 10) {
      setCancellationError("Reason must be at least 10 characters");
      return;
    }
    
    handleUpdateStatus("cancelled", cancellationReason.trim());
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'booked':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'expired':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'booked':
        return <Clock className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  useEffect(() => {
    fetchDashboardStats();
    fetchAppointments("upcoming", pageUpcoming, selectedUpcomingDate);
    fetchAppointments("past", pagePrevious, selectedPreviousDate);
  }, [pageUpcoming, pagePrevious, selectedUpcomingDate, selectedPreviousDate]);

  return (
    <DashboardLayout>
      <div className="min-h-screen p-4 md:p-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              Good Morning, Dr. Mark
            </h1>
            <p className="text-gray-600 font-medium">
              Here's your day at a glance
            </p>
          </div>

          {/* Stats Cards - Elegant Design */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Today's Appointments Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {stats.todaysAppointments}
              </h3>
              <p className="text-gray-600 font-medium">Today's Appointments</p>
            </div>

            {/* Unread Messages Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {stats.unreadMessages}
              </h3>
              <p className="text-gray-600 font-medium">Unread Messages</p>
            </div>

            {/* Pending Reports Card */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <TrendingUp className="w-5 h-5 text-amber-500" />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">
                {stats.pendingReports}
              </h3>
              <p className="text-gray-600 font-medium">Reports Pending</p>
            </div>
          </div>

          {/* Upcoming Appointments Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 mb-6 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Upcoming Appointments</h2>
                  <p className="text-gray-600 text-sm mt-1">
                    Manage your scheduled consultations
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setOpenUpcomingCalendar(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-700 font-medium transition-colors"
                  >
                    <Calendar className="w-4 h-4" />
                    {selectedUpcomingDate
                      ? moment(selectedUpcomingDate).format("MMM DD, YYYY")
                      : "Select Date"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      <div className="flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4" />
                        Time & Date
                      </div>
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      <div className="flex items-center justify-center gap-2">
                        <User className="w-4 h-4" />
                        Patient
                      </div>
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      Service
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      Status
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="py-12 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                        <p className="mt-2 text-gray-500">Loading appointments...</p>
                      </td>
                    </tr>
                  ) : upcomingAppointments.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-12 text-center">
                        <div className="text-gray-400 mb-2">
                          <Calendar className="w-12 h-12 mx-auto opacity-50" />
                        </div>
                        <p className="text-gray-500 font-medium">No upcoming appointments</p>
                        <p className="text-gray-400 text-sm mt-1">
                          All appointments will appear here when scheduled
                        </p>
                      </td>
                    </tr>
                  ) : (
                    upcomingAppointments.map((appointment, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-6 text-center">
                          <div className="flex flex-col items-center">
                            <span className="font-medium text-gray-900">
                              {appointment.time}
                            </span>
                            <span className="text-sm text-gray-500">
                              {appointment.appointment_date}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="font-medium text-gray-900">
                              {appointment.user}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-gray-700">{appointment.service}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                              {getStatusIcon(appointment.status)}
                              {appointment.status}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => handleOpenModal(appointment)}
                            className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium rounded-lg transition-colors text-sm"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {upcomingAppointments.length > 0 && (
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setPageUpcoming(p => Math.max(p - 1, 1))}
                    disabled={pageUpcoming === 1}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  
                  <div className="text-sm text-gray-600">
                    Page <span className="font-semibold text-gray-900">{pageUpcoming}</span>
                    {totalUpcoming > 0 && (
                      <span className="text-gray-500">
                        {" "}of <span className="font-semibold">{Math.ceil(totalUpcoming / limit)}</span>
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => setPageUpcoming(p => p + 1)}
                    disabled={upcomingAppointments.length < limit}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Previous Appointments Section */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Previous Appointments</h2>
                  <p className="text-gray-600 text-sm mt-1">
                    Review past consultations
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setOpenPreviousCalendar(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-700 font-medium transition-colors"
                  >
                    <Calendar className="w-4 h-4" />
                    {selectedPreviousDate
                      ? moment(selectedPreviousDate).format("MMM DD, YYYY")
                      : "Select Date"}
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      <div className="flex items-center justify-center gap-2">
                        <Clock className="w-4 h-4" />
                        Time & Date
                      </div>
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      <div className="flex items-center justify-center gap-2">
                        <User className="w-4 h-4" />
                        Patient
                      </div>
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      Service
                    </th>
                    <th className="py-4 px-6 text-center text-sm font-semibold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="4" className="py-12 text-center">
                        <div className="flex justify-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                        <p className="mt-2 text-gray-500">Loading appointments...</p>
                      </td>
                    </tr>
                  ) : previousAppointments.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-12 text-center">
                        <div className="text-gray-400 mb-2">
                          <Calendar className="w-12 h-12 mx-auto opacity-50" />
                        </div>
                        <p className="text-gray-500 font-medium">No previous appointments</p>
                        <p className="text-gray-400 text-sm mt-1">
                          Past consultations will appear here
                        </p>
                      </td>
                    </tr>
                  ) : (
                    previousAppointments.map((appointment, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="py-4 px-6 text-center">
                          <div className="flex flex-col items-center">
                            <span className="font-medium text-gray-900">
                              {appointment.time}
                            </span>
                            <span className="text-sm text-gray-500">
                              {appointment.appointment_date}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-gray-600" />
                            </div>
                            <span className="font-medium text-gray-900">
                              {appointment.user}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-gray-700">{appointment.service}</span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                            {getStatusIcon(appointment.status)}
                            {appointment.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {previousAppointments.length > 0 && (
              <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setPagePrevious(p => Math.max(p - 1, 1))}
                    disabled={pagePrevious === 1}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  
                  <div className="text-sm text-gray-600">
                    Page <span className="font-semibold text-gray-900">{pagePrevious}</span>
                    {totalPrevious > 0 && (
                      <span className="text-gray-500">
                        {" "}of <span className="font-semibold">{Math.ceil(totalPrevious / limit)}</span>
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => setPagePrevious(p => p + 1)}
                    disabled={previousAppointments.length < limit}
                    className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Professional Appointment Detail Modal */}
        {openModal && selectedAppointment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setOpenModal(false)}
            />
            
            {/* Modal Content */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md animate-scale-in">
              {/* Header */}
              <div className="border-b border-gray-100 p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Appointment Details
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Manage this consultation
                    </p>
                  </div>
                  <button
                    onClick={() => setOpenModal(false)}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Current Status Badge */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Current Status</span>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedAppointment.status)}`}>
                      {getStatusIcon(selectedAppointment.status)}
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Patient</p>
                      <p className="font-medium text-gray-900">{selectedAppointment.user}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Service</p>
                      <p className="font-medium text-gray-900">{selectedAppointment.service}</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Date</p>
                      <p className="font-medium text-gray-900">{selectedAppointment.appointment_date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Time</p>
                      <p className="font-medium text-gray-900">{selectedAppointment.time}</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <p className="text-sm font-medium text-gray-700 mb-4">Update Status</p>
                  <div className="flex gap-3">
                    <button
                      onClick={handleCompleteClick}
                      style={{background: 'linear-gradient(243.25deg, rgb(218, 0, 0) 24.55%, rgb(0, 98, 185) 74.14%)'}}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-white font-medium rounded-lg transition-all"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark Complete
                    </button>
                    <button
                      onClick={handleCancelClick}
                      className="flex-1 flex items-center rounded-full justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Completion Confirmation Dialog */}
        {showConfirmDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowConfirmDialog(false)}
            />
            
            {/* Dialog Content */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm animate-scale-in">
              <div className="p-6">
                {/* Icon */}
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-green-100">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                </div>

                {/* Message */}
                <h3 className="text-lg font-semibold text-gray-900 text-center mb-2">
                  Mark as Completed?
                </h3>
                
                <p className="text-sm text-gray-600 text-center mb-6">
                  This will mark the appointment as completed. Patient will receive a notification.
                </p>

                {/* Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowConfirmDialog(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={confirmComplete}
                    disabled={statusUpdating}
                    className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-all disabled:opacity-50"
                  >
                    {statusUpdating ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Processing
                      </span>
                    ) : (
                      "Confirm"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cancellation Dialog with Reason Input */}
        {showCancelDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => {
                setShowCancelDialog(false);
                setCancellationReason("");
                setCancellationError("");
              }}
            />
            
            {/* Dialog Content */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md animate-scale-in">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-red-100">
                      <XCircle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Cancel Appointment
                      </h3>
                      <p className="text-sm text-gray-500">
                        Please provide a reason for cancellation
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowCancelDialog(false);
                      setCancellationReason("");
                      setCancellationError("");
                    }}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* Patient Info */}
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{selectedAppointment?.user}</p>
                      <p className="text-sm text-gray-500">
                        {selectedAppointment?.service} • {selectedAppointment?.appointment_date} at {selectedAppointment?.time}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Reason Input */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cancellation Reason *
                  </label>
                  <textarea
                    value={cancellationReason}
                    onChange={(e) => {
                      setCancellationReason(e.target.value);
                      if (cancellationError) setCancellationError("");
                    }}
                    placeholder="Please provide a clear reason for cancelling this appointment..."
                    className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
                  {cancellationError && (
                    <div className="flex items-center gap-1 mt-1 text-sm text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      <span>{cancellationError}</span>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Reason must be at least 10 characters. Patient will be notified of this cancellation.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowCancelDialog(false);
                      setCancellationReason("");
                      setCancellationError("");
                    }}
                    className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Go Back
                  </button>
                  <button
                    onClick={confirmCancel}
                    disabled={statusUpdating}
                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-all disabled:opacity-50"
                  >
                    {statusUpdating ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Cancelling...
                      </span>
                    ) : (
                      "Cancel Appointment"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Calendar Popups */}
        {openUpcomingCalendar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpenUpcomingCalendar(false)} />
            <div className="relative w-full max-w-sm">
              <CalendarPopup
                onClose={() => setOpenUpcomingCalendar(false)}
                onSelectDate={(date) => {
                  setSelectedUpcomingDate(date);
                  setOpenUpcomingCalendar(false);
                }}
              />
            </div>
          </div>
        )}

        {openPreviousCalendar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpenPreviousCalendar(false)} />
            <div className="relative w-full max-w-sm">
              <CalendarPopup
                onClose={() => setOpenPreviousCalendar(false)}
                onSelectDate={(date) => {
                  setSelectedPreviousDate(date);
                  setOpenPreviousCalendar(false);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scale-in {
          animation: scale-in 0.2s ease-out;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default ConsultDashboard;
