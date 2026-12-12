// import React from "react";
// import DashboardLayout from "../DashboardLayout";
// import { useNavigate } from 'react-router-dom';

// const ConsultationDashboard = () => {

//   const navigate = useNavigate();

//   const consultations = [
//     {
//       name: "Geneticists",
//       date: "10/05/2025",
//       time: "10PM",
//       type: "Genetic Report Review",
//       status: "Confirmed",
//     },
//     {
//       name: "Nutritionist",
//       date: "10/05/2025",
//       time: "10PM",
//       type: "Supplement",
//       status: "Confirmed",
//     },
//     {
//       name: "Doctor",
//       date: "10/05/2025",
//       time: "10PM",
//       type: "Recommendations",
//       status: "Confirmed",
//     },
//   ];

//   const ongoingConsultations = [
//     {
//       title: "Consultation 1",
//       followUp: "Follow-up 10/05/2025",
//       consultant: "Expert",
//       date: "10/05/2025",
//       buttonText: "SCHEDULED",
//       buttonColor: "bg-blue-500",
//     },
//     {
//       title: "Consultation 1",
//       followUp: "Follow-up 10/05/2025",
//       consultant: "Expert",
//       date: "10/05/2025",
//       buttonText: "VIDEO CALL",
//       buttonColor: "bg-purple-500",
//     },
//   ];

//   return (
//     <DashboardLayout>
//       <div className=" p-[20px] ">
//         <p className="text-xl font-semibold mb-4 text-black">Consultation</p>
//         <div className="min-h-screen p-[20px] rounded-3 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] ">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
//             <div className="bg-white rounded-4 px-6 py-3 shadow-sm border">
//               <div className="flex items-center mb-4">
//                 <p className="text-xl font-bold text-gray-800 mb-0 mr-2">
//                   DNA report
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/dna.svg" className="w-9" />
//                 </div>
//               </div>
//               <p className=" text-[#3C4959] mb-4 text-sm leading-relaxed">
//                 <span className=" text-black font-semibold ">
//                   Welcome to Your Consultation Hub
//                 </span>
//                 <br />
//                 Get expert guidance based on your DNA test results. Our health
//                 specialists are here to help you understand your reports,
//                 clarify recommendations, and guide your next steps.
//               </p>
//               <button className=" bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-6 py-2 rounded-5 text-sm font-medium transition-colors"
//                 onClick={() => { navigate('/user/Consultation') }}
//               >
//                 BOOK A CONSULTATION
//               </button>
//             </div>

//             <div className="bg-white rounded-4 p-[20px] shadow-sm border flex flex-col items-center justify-start ">
//               <div className="flex items-center mb-2">
//                 <p className="text-2xl text-black mr-2 mb-0">
//                   Total consultations
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/usersicon.svg" className="w-10" />
//                 </div>
//               </div>
//               <div className="text-7xl text-black font-medium underline underline-offset-8 decoration-[#44A9DE] mt-10 ">
//                 08
//               </div>
//             </div>

//             <div className="bg-white rounded-4 p-3 shadow-sm border">
//               <p className="text-lg font-semibold text-black mb-4">
//                 Ongoing Consultations
//               </p>
//               <div className="space-y-4">
//                 {ongoingConsultations.map((consultation, index) => (
//                   <div
//                     key={index}
//                     className="border-b border-gray-100 p-3 last:border-b-0 bg-black/5 rounded-3 "
//                   >
//                     <div className="flex justify-between items-center mb-2 text-black">
//                       <p className="font-medium mb-0">{consultation.title}</p>
//                       <p className="text-[10px] font-medium mb-0">
//                         {consultation.followUp}
//                       </p>
//                     </div>
//                     <div className="flex flex-col md:flex-row justify-between items-center font-medium ">
//                       <div>
//                         <p className="text-sm text-black">
//                           Consultant Name:{" "}
//                           <span className="text-[#0C4E91]">
//                             {consultation.consultant}
//                           </span>
//                         </p>
//                         <p className="text-xs text-black">
//                           date:{" "}
//                           <span className="text-[#0C4E91]">
//                             {consultation.date}
//                           </span>
//                         </p>
//                       </div>
//                       <button style={{ fontSize: '12px' }}
//                         className={`bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-3 py-1 rounded-5  text-xs shadow-md`}
//                       >
//                         {consultation.buttonText}
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>

//           <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
//             <div className="p-[20px] overflow-x-auto">
//               <table className="w-full text-center">
//                 <thead>
//                   <tr>
//                     <th className="font-semibold text-black text-sm">
//                       CONSULTATION NAME
//                     </th>
//                     <th className="font-semibold text-black text-sm">
//                       DATE & TIME
//                     </th>
//                     <th className="font-semibold text-black text-sm">
//                       CONSULTATION TYPE
//                     </th>
//                     <th className="font-semibold text-black text-sm">
//                       STATUS
//                     </th>
//                     <th className="font-semibold text-black text-sm">
//                       RECOMMENDATION
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {consultations.map((consultation, index) => (
//                     <tr
//                       key={index} style={{ borderBottom: '8px solid white' }}
//                       className="bg-gray-100 text-black"
//                     >
//                       <td className=" font-medium">
//                         {consultation.name}
//                       </td>
//                       <td className=" text-center font-medium ">
//                         <div className="  ">{consultation.date}</div>
//                         <div className=" text-xs ">{consultation.time}</div>
//                       </td>
//                       <td className=" text-center text-sm font-medium ">
//                         {consultation.type}
//                       </td>
//                       <td className="">
//                         <span className="bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-3 py-1 rounded-3 text-sm font-medium">
//                           {consultation.status}
//                         </span>
//                       </td>
//                       <td className="">
//                         <button className="w-[80%] mx-auto bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-4 py-2 rounded-3 text-sm font-medium transition-colors">
//                           View
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default ConsultationDashboard;



// import React, { useEffect, useState } from "react";
// import DashboardLayout from "../DashboardLayout";
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import toast from 'react-hot-toast';
// import { SERVER_URL } from "../../../config/config";

// const ConsultationDashboard = () => {

//   const navigate = useNavigate();
//   const [consultations, setConsultations] = useState([]);
//   const [ongoingConsultations, setOngoingConsultations] = useState([]);
//   const [totalConsultations, setTotalConsultations] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(1);
//   const rowsPerPage = 5; // Change the limit if needed

//   const token = localStorage.getItem("token");

//   const fetchUserConsultations = async () => {
//     try {
//       setLoading(true);
//       const res = await axios.get(`${SERVER_URL}/api/user/getMyAppointments`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = res.data.data || [];

//       setConsultations(data);
//       setTotalConsultations(data.length);
//       setOngoingConsultations(data.filter(app => app.status === 'booked' || app.status === 'completed'));
//     } catch (error) {
//       toast.error('Failed to fetch consultations');
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUserConsultations();
//   }, []);

//   const getDisplayStatus = (status) => {
//     if (status === 'available') return 'Pending';
//     if (status === 'booked') return 'Confirmed';
//     if (status === 'completed') return 'Completed';
//     if (status === 'cancelled') return 'Cancelled';
//     if (status === 'expired') return 'Expired';
//     return status.charAt(0).toUpperCase() + status.slice(1);
//   };

//   const formatDate = (dateStr) => {
//     const date = new Date(dateStr);
//     return date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' });
//   };

//   const formatTime = (timeStr) => {
//     const [h, m] = timeStr.split(':');
//     const hour = parseInt(h);
//     const ampm = hour >= 12 ? 'PM' : 'AM';
//     const formattedHour = hour % 12 || 12;
//     return `${formattedHour}:${m} ${ampm}`;
//   };

//   const getConsultationType = (category) => {
//     const types = {
//       genetics: 'Genetic',
//       nutrition: 'Nutrition',
//     };
//     return types[category] || 'Consultation';
//   };

//   const getButtonText = (status) => {
//     if (status === 'booked') return 'SCHEDULED';
//     if (status === 'completed') return 'VIDEO CALL';
//     return status.toUpperCase();
//   };

//   const getButtonColor = (status) => {
//     if (status === 'booked') return 'bg-blue-500';
//     if (status === 'completed') return 'bg-purple-500';
//     return 'bg-gray-500';
//   };

//   if (loading) {
//     return <div>Loading...</div>;
//   }

//   const totalPages = Math.ceil(consultations.length / rowsPerPage);

//   const indexOfLast = currentPage * rowsPerPage;
//   const indexOfFirst = indexOfLast - rowsPerPage;
//   const currentConsultations = consultations.slice(indexOfFirst, indexOfLast);

//   const handlePageChange = (page) => {
//     if (page >= 1 && page <= totalPages) {
//       setCurrentPage(page);
//     }
//   };


//   return (
//     <DashboardLayout>
//       <div className=" p-[20px] ">
//         <p className="text-xl font-semibold mb-4 text-black">Consultation</p>
//         <div className="min-h-screen p-[20px] rounded-3 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] ">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
//             <div className="bg-white rounded-4 px-6 py-3 shadow-sm border">
//               <div className="flex items-center mb-4">
//                 <p className="text-xl font-bold text-gray-800 mb-0 mr-2">
//                   DNA report
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/dna.svg" className="w-9" alt="DNA" />
//                 </div>
//               </div>
//               <p className=" text-[#3C4959] mb-4 text-sm leading-relaxed">
//                 <span className=" text-black font-semibold ">
//                   Welcome to Your Consultation Hub
//                 </span>
//                 <br />
//                 Get expert guidance based on your DNA test results. Our health
//                 specialists are here to help you understand your reports,
//                 clarify recommendations, and guide your next steps.
//               </p>
//               <button className=" bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-6 py-2 rounded-5 text-sm font-medium transition-colors"
//                 onClick={() => { navigate('/user/Consultation') }}
//               >
//                 BOOK A CONSULTATION
//               </button>
//             </div>

//             <div className="bg-white rounded-4 p-[20px] shadow-sm border flex flex-col items-center justify-start ">
//               <div className="flex items-center mb-2">
//                 <p className="text-2xl text-black mr-2 mb-0">
//                   Total consultations
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/usersicon.svg" className="w-10" alt="Users" />
//                 </div>
//               </div>
//               <div className="text-7xl text-black font-medium underline underline-offset-8 decoration-[#44A9DE] mt-10 ">
//                 {totalConsultations.toString().padStart(2, '0')}
//               </div>
//             </div>

//             <div className="bg-white rounded-4 p-3 shadow-sm border">
//               <p className="text-lg font-semibold text-black mb-4">
//                 Ongoing Consultations
//               </p>
//               <div className="space-y-4 max-h-[290px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
//                 {ongoingConsultations.map((consultation, index) => (
//                   <div
//                     key={index}
//                     className="border border-gray-200 p-3 rounded-xl shadow-sm bg-gray-50 hover:bg-gray-100 transition duration-200"
//                   >
//                     <div className="flex justify-between items-center mb-2 text-black">
//                       <p className="font-medium mb-0">
//                         {consultation.category.charAt(0).toUpperCase() + consultation.category.slice(1)} Consultation
//                       </p>
//                       <p className="text-[10px] font-medium text-gray-500 mb-0">
//                         Follow-up {formatDate(consultation.appointment_date)}
//                       </p>
//                     </div>

//                     <div className="flex flex-col md:flex-row justify-between items-center font-medium">
//                       <div>
//                         <p className="text-sm text-black">
//                           Consultant Name:{" "}
//                           <span className="text-[#0C4E91] font-semibold">
//                             {consultation.name}
//                           </span>
//                         </p>
//                         <p className="text-xs text-black">
//                           Date:{" "}
//                           <span className="text-[#0C4E91]">
//                             {formatDate(consultation.appointment_date)}
//                           </span>
//                         </p>
//                       </div>

//                       <button
//                         style={{ fontSize: "12px" }}
//                         className={`${getButtonColor(consultation.status)} text-white px-3 py-1 rounded-full shadow-md hover:opacity-90 transition`}
//                       >
//                         {getButtonText(consultation.status)}
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//             </div>
//           </div>

//           <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
//             <div className="p-[20px] overflow-x-auto">
//               <table className="w-full  text-center">
//                 <thead>
//                   <tr>
//                     <th className="font-semibold text-black text-sm">CONSULTATION NAME</th>
//                     <th className="font-semibold text-black text-sm">DATE & TIME</th>
//                     <th className="font-semibold text-black text-sm">CONSULTATION TYPE</th>
//                     <th className="font-semibold text-black text-sm">STATUS</th>
//                     <th className="font-semibold text-black text-sm">RECOMMENDATION</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {currentConsultations.map((consultation, index) => (
//                     <tr
//                       key={index}
//                       style={{ borderBottom: "8px solid white" }}
//                       className="bg-gray-100 text-black"
//                     >
//                       <td className="font-medium">
//                         {consultation.category.charAt(0).toUpperCase() +
//                           consultation.category.slice(1)}
//                       </td>
//                       <td className="text-center font-medium">
//                         <div>{formatDate(consultation.appointment_date)}</div>
//                         <div className="text-xs">
//                           {formatTime(consultation.appointment_time)}
//                         </div>
//                       </td>
//                       <td className="text-center text-sm font-medium">
//                         {getConsultationType(consultation.category)}
//                       </td>
//                       <td>
//                         <span className="bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-3 py-1 rounded-3 text-sm font-medium">
//                           {getDisplayStatus(consultation.status)}
//                         </span>
//                       </td>
//                       <td>
//                         <button className="w-[80%] mx-auto bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-4 py-2 rounded-3 text-sm font-medium transition-colors">
//                           View
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>

//               {/* Pagination */}
//               {totalPages > 1 && (
//                 <div className="flex justify-between items-center mt-4 px-2">
//                   {/* Info */}
//                   <p className="text-xs text-gray-500">
//                     Showing {indexOfFirst + 1} -{" "}
//                     {Math.min(indexOfLast, consultations.length)} of {consultations.length}
//                   </p>

//                   {/* Buttons */}
//                   <div className="flex items-center gap-2">
//                     <button
//                       onClick={() => handlePageChange(currentPage - 1)}
//                       disabled={currentPage === 1}
//                       className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === 1
//                         ? "text-gray-400 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 hover:bg-gray-100 border-gray-300"
//                         }`}
//                     >
//                       Prev
//                     </button>

//                     {[...Array(totalPages)].map((_, i) => (
//                       <button
//                         key={i}
//                         onClick={() => handlePageChange(i + 1)}
//                         className={`px-3 py-1 rounded-md text-sm font-medium border transition-colors ${currentPage === i + 1
//                           ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white border-transparent shadow-md"
//                           : "border-gray-300 text-gray-700 hover:bg-gray-100"
//                           }`}
//                       >
//                         {i + 1}
//                       </button>
//                     ))}

//                     <button
//                       onClick={() => handlePageChange(currentPage + 1)}
//                       disabled={currentPage === totalPages}
//                       className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === totalPages
//                         ? "text-gray-400 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 hover:bg-gray-100 border-gray-300"
//                         }`}
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default ConsultationDashboard;

// import React, { useEffect, useState } from "react";
// import DashboardLayout from "../DashboardLayout";
// import { useNavigate } from 'react-router-dom';
// import axios from 'axios';
// import toast from 'react-hot-toast';
// import { SERVER_URL } from "../../../config/config";

// const ConsultationDashboard = () => {

//   const navigate = useNavigate();
//   const [consultations, setConsultations] = useState([]);
//   const [ongoingConsultations, setOngoingConsultations] = useState([]);
//   const [totalConsultations, setTotalConsultations] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(1);
//   const rowsPerPage = 5; // Change the limit if needed

//   const token = localStorage.getItem("token");

//   const fetchUserConsultations = async () => {
//     try {
//       setLoading(true);
//       const res = await axios.get(`${SERVER_URL}/api/user/getMyAppointments`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = res.data.data || [];
      
//       setConsultations(data);
//       setTotalConsultations(data.length);
//       setOngoingConsultations(data.filter(app => app.status === 'booked' || app.status === 'completed'));
//     } catch (error) {
//       toast.error('Failed to fetch consultations');
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUserConsultations();
//   }, []);

//   const getDisplayStatus = (status) => {
//     if (status === 'available') return 'Pending';
//     if (status === 'booked') return 'Confirmed';
//     if (status === 'completed') return 'Completed';
//     if (status === 'cancelled') return 'Cancelled';
//     if (status === 'expired') return 'Expired';
//     return status.charAt(0).toUpperCase() + status.slice(1);
//   };

//   const formatDate = (dateStr) => {
//     const date = new Date(dateStr);
//     return date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' });
//   };

//   const formatTime = (timeStr) => {
//     const [h, m] = timeStr.split(':');
//     const hour = parseInt(h);
//     const ampm = hour >= 12 ? 'PM' : 'AM';
//     const formattedHour = hour % 12 || 12;
//     return `${formattedHour}:${m} ${ampm}`;
//   };

//   const getConsultationType = (category) => {
//     const types = {
//       genetics: 'Genetic',
//       nutrition: 'Nutrition',
//     };
//     return types[category] || 'Consultation';
//   };

//   const isWithin10Mins = (appointment) => {
//     const appDateTime = new Date(`${appointment.appointment_date}T${appointment.appointment_time}`);
//     const currentTime = new Date();
//     const tenMinsBefore = new Date(appDateTime.getTime() - 10 * 60 * 1000);
//     return currentTime >= tenMinsBefore && currentTime < appDateTime;
//   };

//   const getButtonText = (appointment) => {
//     const status = appointment.status;
//     if (status === 'booked') {
//       if (isWithin10Mins(appointment)) {
//         return 'JOIN';
//       }
//       return 'SCHEDULED';
//     }
//     if (status === 'completed') return 'COMPLETED';
//     return status.toUpperCase();
//   };

//   const getButtonColor = (status) => {
//     if (status === 'booked') return 'bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F]';
//     if (status === 'completed') return 'bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F]';
//     return 'bg-gray-500';
//   };

//   const handleJoin = (meetingLink) => {
//     window.open(meetingLink, '_blank');
//   };

//   const handleViewDetails = (id) => {
//     navigate(`/user/appointment/${id}`);
//   };

//   const totalPages = Math.ceil(consultations.length / rowsPerPage);

//   const indexOfLast = currentPage * rowsPerPage;
//   const indexOfFirst = indexOfLast - rowsPerPage;
//   const currentConsultations = consultations.slice(indexOfFirst, indexOfLast);

//   const handlePageChange = (page) => {
//     if (page >= 1 && page <= totalPages) {
//       setCurrentPage(page);
//     }
//   };


//   return (
//     <DashboardLayout>
//       <div className=" p-[20px] ">
//         <p className="text-xl font-semibold mb-4 text-black">Consultation</p>
//         <div className="min-h-screen p-[20px] rounded-3 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] ">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
//             <div className="bg-white rounded-4 px-6 py-3 shadow-sm border">
//               <div className="flex items-center mb-4">
//                 <p className="text-xl font-bold text-gray-800 mb-0 mr-2">
//                   DNA report
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/dna.svg" className="w-9" alt="DNA" />
//                 </div>
//               </div>
//               <p className=" text-[#3C4959] mb-4 text-sm leading-relaxed">
//                 <span className=" text-black font-semibold ">
//                   Welcome to Your Consultation Hub
//                 </span>
//                 <br />
//                 Get expert guidance based on your DNA test results. Our health
//                 specialists are here to help you understand your reports,
//                 clarify recommendations, and guide your next steps.
//               </p>
//               <button className=" bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-6 py-2 rounded-5 text-sm font-medium transition-colors"
//                 onClick={() => { navigate('/user/Consultation') }}
//               >
//                 BOOK A CONSULTATION
//               </button>
//             </div>

//             <div className="bg-white rounded-4 p-[20px] shadow-sm border flex flex-col items-center justify-start ">
//               <div className="flex items-center mb-2">
//                 <p className="text-2xl text-black mr-2 mb-0">
//                   Total consultations
//                 </p>
//                 <div className="">
//                   <img src="/assets/images/usersicon.svg" className="w-10" alt="Users" />
//                 </div>
//               </div>
//               <div className="text-7xl text-black font-medium underline underline-offset-8 decoration-[#44A9DE] mt-10 ">
//                 {totalConsultations.toString().padStart(2, '0')}
//               </div>
//             </div>

//             <div className="bg-white rounded-4 p-3 shadow-sm border">
//               <p className="text-lg font-semibold text-black mb-4">
//                 Ongoing Consultations
//               </p>
//               <div className="space-y-4 max-h-[290px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
//                 {ongoingConsultations.map((consultation, index) => (
//                   <div
//                     key={index}
//                     className="border border-gray-200 p-3 rounded-xl shadow-sm bg-gray-50 hover:bg-gray-100 transition duration-200"
//                   >
//                     <div className="flex justify-between items-center mb-2 text-black">
//                       <p className="font-medium mb-0">
//                         {consultation.category.charAt(0).toUpperCase() + consultation.category.slice(1)} Consultation
//                       </p>
//                       <p className="text-[10px] font-medium text-gray-500 mb-0">
//                         Follow-up {formatDate(consultation.appointment_date)}
//                       </p>
//                     </div>

//                     <div className="flex flex-col md:flex-row justify-between items-end font-medium">
//                       <div>
//                         <p className="text-sm text-black">
//                           Consultant Name:{" "}
//                           <span className="text-[#0C4E91] font-semibold">
//                             {consultation.name}
//                           </span>
//                         </p>
//                         <p className="text-xs text-black">
//                           Date:{" "}
//                           <span className="text-[#0C4E91]">
//                             {formatDate(consultation.appointment_date)}
//                           </span>
//                         </p>
//                       </div>

//                       <button
//                         style={{ fontSize: "12px" }}
//                         className={`${getButtonColor(consultation.status)}  text-white px-3 py-1 rounded-3 shadow-md hover:opacity-90 transition`}
//                         onClick={() => {
//                           if (getButtonText(consultation) === 'JOIN') {
//                             handleJoin(consultation.meeting_link);
//                           }
//                         }}
//                       >
//                         {getButtonText(consultation)}
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>

//             </div>
//           </div>

//           <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
//             <div className="p-[20px] overflow-x-auto">
//               <table className="w-full  text-center">
//                 <thead>
//                   <tr>
//                     <th className="font-semibold text-black text-sm">CONSULTATION NAME</th>
//                     <th className="font-semibold text-black text-sm">DATE & TIME</th>
//                     <th className="font-semibold text-black text-sm">CONSULTATION TYPE</th>
//                     <th className="font-semibold text-black text-sm">STATUS</th>
//                     <th className="font-semibold text-black text-sm">ACTION</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {currentConsultations.map((consultation, index) => (
//                     <tr
//                       key={index}
//                       style={{ borderBottom: "8px solid white" }}
//                       className="bg-gray-100 text-black"
//                     >
//                       <td className="font-medium">
//                         {consultation.category.charAt(0).toUpperCase() +
//                           consultation.category.slice(1)}
//                       </td>
//                       <td className="text-center font-medium">
//                         <div>{formatDate(consultation.appointment_date)}</div>
//                         <div className="text-xs">
//                           {formatTime(consultation.appointment_time)}
//                         </div>
//                       </td>
//                       <td className="text-center text-sm font-medium">
//                         {getConsultationType(consultation.category)}
//                       </td>
//                       <td>
//                         <span className="bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-3 py-1 rounded-3 text-sm font-medium">
//                           {getDisplayStatus(consultation.status)}
//                         </span>
//                       </td>
//                       <td>
//                         <button onClick={() => { navigate (`/user/AppointmentDetails/${consultation.id}`)}} className="w-[80%] mx-auto bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-4 py-2 rounded-3 text-sm font-medium transition-colors">
//                           View
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>

//               {/* Pagination */}
//               {totalPages > 1 && (
//                 <div className="flex justify-between items-center mt-4 px-2">
//                   {/* Info */}
//                   <p className="text-xs text-gray-500">
//                     Showing {indexOfFirst + 1} -{" "}
//                     {Math.min(indexOfLast, consultations.length)} of {consultations.length}
//                   </p>

//                   {/* Buttons */}
//                   <div className="flex items-center gap-2">
//                     <button
//                       onClick={() => handlePageChange(currentPage - 1)}
//                       disabled={currentPage === 1}
//                       className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === 1
//                         ? "text-gray-400 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 hover:bg-gray-100 border-gray-300"
//                         }`}
//                     >
//                       Prev
//                     </button>

//                     {[...Array(totalPages)].map((_, i) => (
//                       <button
//                         key={i}
//                         onClick={() => handlePageChange(i + 1)}
//                         className={`px-3 py-1 rounded-md text-sm font-medium border transition-colors ${currentPage === i + 1
//                           ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white border-transparent shadow-md"
//                           : "border-gray-300 text-gray-700 hover:bg-gray-100"
//                           }`}
//                       >
//                         {i + 1}
//                       </button>
//                     ))}

//                     <button
//                       onClick={() => handlePageChange(currentPage + 1)}
//                       disabled={currentPage === totalPages}
//                       className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === totalPages
//                         ? "text-gray-400 border-gray-200 cursor-not-allowed"
//                         : "text-gray-700 hover:bg-gray-100 border-gray-300"
//                         }`}
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// };

// export default ConsultationDashboard;


import React, { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { SERVER_URL } from "../../../config/config";
import moment from 'moment-timezone';

const ConsultationDashboard = () => {

  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [ongoingConsultations, setOngoingConsultations] = useState([]);
  const [totalConsultations, setTotalConsultations] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const token = localStorage.getItem("token");

  // Helper function to check appointment status
  const getUpdatedStatus = (appointment) => {
    const { appointment_date, appointment_time, status } = appointment;
    
    if (['completed', 'cancelled'].includes(status)) {
      return status;
    }
    
    const appointmentDateTime = new Date(`${appointment_date}T${appointment_time}`);
    const currentTime = new Date();
    
    if (status === 'available' && currentTime >= appointmentDateTime) {
      return 'expired';
    }
    
    return status;
  };

  const fetchUserConsultations = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${SERVER_URL}/api/user/getMyAppointments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data.data || [];
      
      const updatedData = data.map(appointment => ({
        ...appointment,
        status: getUpdatedStatus(appointment)
      }));
      
      setConsultations(updatedData);
      setTotalConsultations(updatedData.length);
      
      setOngoingConsultations(
        updatedData.filter(app => 
          ['booked', 'completed'].includes(app.status)
        )
      );
    } catch (error) {
      toast.error('Failed to fetch consultations');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserConsultations();
  }, []);

  const getDisplayStatus = (status) => {
    const statusMap = {
      'available': 'Available',
      'booked': 'Confirmed', 
      'completed': 'Completed',
      'cancelled': 'Cancelled',
      'expired': 'Expired'
    };
    return statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatTime = (timeStr) => {
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${m} ${ampm}`;
  };

  const getConsultationType = (category) => {
    const types = {
      'genetic': 'Genetic',
      'genetics': 'Genetic',
      'nutrition': 'Nutrition',
      'cardiology': 'Cardiology',
      'dermatology': 'Dermatology'
    };
    return types[category] || 'Consultation';
  };

  // Meeting accessible between 15 mins before and 90 mins after scheduled time
  const isMeetingAccessible = (appointment) => {
    const { appointment_date, appointment_time, timezone, status } = appointment;
    
    if (!['booked', 'completed'].includes(status)) {
      return false;
    }

    try {
      const appointmentDateTime = moment.tz(
        `${appointment_date} ${appointment_time}`,
        'YYYY-MM-DD HH:mm',
        timezone || moment.tz.guess()
      );
      const currentTime = moment.tz(timezone || moment.tz.guess());
      
      const windowStart = moment(appointmentDateTime).subtract(15, 'minutes'); // 8:45 for 9:00
      const windowEnd = moment(appointmentDateTime).add(90, 'minutes'); // 10:30 for 9:00

      return currentTime.isBetween(windowStart, windowEnd);
    } catch (error) {
      console.error('Error checking meeting accessibility:', error);
      return false;
    }
  };

  const getButtonText = (appointment) => {
    const { status } = appointment;
    
    if (status === 'completed') return 'COMPLETED';
    if (status === 'cancelled') return 'CANCELLED';
    if (status === 'expired') return 'EXPIRED';
    if (status === 'available') return 'PENDING';
    
    if (status === 'booked') {
      return isMeetingAccessible(appointment) ? 'JOIN' : 'SCHEDULED';
    }
    
    return status.toUpperCase();
  };

  const handleJoin = (appointment) => {
    if (isMeetingAccessible(appointment) && appointment.meeting_link) {
      window.open(appointment.meeting_link, '_blank');
    } else {
      toast.error('Meeting is not accessible right now.');
    }
  };

  const handleActionClick = (appointment) => {
    if (getButtonText(appointment) === 'JOIN' && isMeetingAccessible(appointment)) {
      handleJoin(appointment);
    } else {
      navigate(`/user/AppointmentDetails/${appointment.id}`);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'available': 'bg-yellow-100 text-yellow-800',
      'booked': 'bg-blue-100 text-blue-800', 
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
      'expired': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const totalPages = Math.ceil(consultations.length / rowsPerPage);

  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentConsultations = consultations.slice(indexOfFirst, indexOfLast);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <DashboardLayout>
      <div className=" p-[20px] ">
        <p className="text-xl font-semibold mb-4 text-black">Consultation</p>
        <div className="min-h-screen p-[20px] rounded-3 bg-gradient-to-br from-[#48B0E4] to-[#0C4E91] ">
          
          {/* Top Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-8">
            {/* DNA Report Card */}
            <div className="bg-white rounded-4 px-6 py-3 shadow-sm border">
              <div className="flex items-center mb-4">
                <p className="text-xl font-bold text-gray-800 mb-0 mr-2">DNA report</p>
                <img src="/assets/images/dna.svg" className="w-9" alt="DNA" />
              </div>
              <p className=" text-[#3C4959] mb-4 text-sm leading-relaxed">
                <span className=" text-black font-semibold ">Welcome to Your Consultation Hub</span>
                <br />
                Get expert guidance based on your DNA test results. Our health
                specialists are here to help you understand your reports,
                clarify recommendations, and guide your next steps.
              </p>
              <button 
                className=" bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white px-6 py-2 rounded-5 text-sm font-medium transition-colors hover:opacity-90"
                onClick={() => { navigate('/user/consultant-finder') }}
              >
                BOOK A CONSULTATION
              </button>
            </div>

            {/* Total Consultations */}
            <div className="bg-white rounded-4 p-[20px] shadow-sm border flex flex-col items-center justify-start ">
              <div className="flex items-center mb-2">
                <p className="text-2xl text-black mr-2 mb-0">Total consultations</p>
                <img src="/assets/images/usersicon.svg" className="w-10" alt="Users" />
              </div>
              <div className="text-7xl text-black font-medium underline underline-offset-8 decoration-[#44A9DE] mt-10 ">
                {totalConsultations.toString().padStart(2, '0')}
              </div>
            </div>

            {/* Active Consultations */}
            <div className="bg-white rounded-4 p-3 shadow-sm border">
              <p className="text-lg font-semibold text-black mb-4">Active Consultations</p>
              <div className="space-y-4 max-h-[290px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                {ongoingConsultations.length > 0 ? (
                  ongoingConsultations.map((consultation, index) => (
                    <div
                      key={consultation.id || index}
                      className="border border-gray-200 p-3 rounded-xl shadow-sm bg-gray-50 hover:bg-gray-100 transition duration-200 cursor-pointer"
                      onClick={() => navigate(`/user/AppointmentDetails/${consultation.id}`)}
                    >
                      <div className="flex justify-between items-center mb-2 text-black">
                        <p className="font-medium mb-0">
                          {consultation.category.charAt(0).toUpperCase() + consultation.category.slice(1)} Consultation
                        </p>
                        <p className="text-[10px] font-medium text-gray-500 mb-0">
                          {formatDate(consultation.appointment_date)}
                        </p>
                      </div>

                      <div className="flex flex-col md:flex-row justify-between items-end font-medium">
                        <div>
                          <p className="text-sm text-black">
                            Consultant:{" "}
                            <span className="text-[#0C4E91] font-semibold">{consultation.name}</span>
                          </p>
                          <p className="text-xs text-black">
                            Time:{" "}
                            <span className="text-[#0C4E91]">{formatTime(consultation.appointment_time)}</span>
                          </p>
                        </div>

                        <button
                          style={{ fontSize: "12px" }}
                          className={`bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-3 py-1 rounded-3 shadow-md hover:opacity-90 transition`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleActionClick(consultation);
                          }}
                        >
                          {getButtonText(consultation)}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No active consultations</p>
                    <p className="text-sm">Book a consultation to get started</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* All Consultations Table */}
          <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
            <div className="p-[20px] overflow-x-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-black">All Consultations</h3>
                {loading && <div className="text-sm text-gray-500">Loading...</div>}
              </div>
              
              <table className="w-full text-center">
                <thead>
                  <tr>
                    <th className="font-semibold text-black text-sm pb-4">CONSULTATION</th>
                    <th className="font-semibold text-black text-sm pb-4">DATE & TIME</th>
                    <th className="font-semibold text-black text-sm pb-4">TYPE</th>
                    <th className="font-semibold text-black text-sm pb-4">STATUS</th>
                    <th className="font-semibold text-black text-sm pb-4">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {currentConsultations.length > 0 ? (
                    currentConsultations.map((consultation, index) => (
                      <tr
                        key={consultation.id || index}
                        style={{ borderBottom: "8px solid white" }}
                        className="bg-gray-100 text-black"
                      >
                        <td className="font-medium py-3">
                          {consultation.category.charAt(0).toUpperCase() +
                            consultation.category.slice(1)} Consultation
                        </td>
                        <td className="text-center font-medium py-3">
                          <div>{formatDate(consultation.appointment_date)}</div>
                          <div className="text-xs text-gray-600">
                            {formatTime(consultation.appointment_time)}
                          </div>
                        </td>
                        <td className="text-center text-sm font-medium py-3">
                          {getConsultationType(consultation.category)}
                        </td>
                        <td className="py-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(consultation.status)}`}>
                            {getDisplayStatus(consultation.status)}
                          </span>
                        </td>
                        <td className="py-3">
                          <button 
                            onClick={() => handleActionClick(consultation)}
                            className="w-[80%] mx-auto bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-4 py-2 rounded-3 text-sm font-medium transition-all hover:opacity-90"
                          >
                            {getButtonText(consultation) === 'JOIN' && isMeetingAccessible(consultation) ? 'JOIN' : 'View'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center text-gray-500 py-8">
                        {loading ? 'Loading consultations...' : 'No consultations found'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-4 px-2">
                  <p className="text-xs text-gray-500">
                    Showing {indexOfFirst + 1} -{" "}
                    {Math.min(indexOfLast, consultations.length)} of {consultations.length}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === 1
                        ? "text-gray-400 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 hover:bg-gray-100 border-gray-300"
                        }`}
                    >
                      Prev
                    </button>

                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => handlePageChange(i + 1)}
                        className={`px-3 py-1 rounded-md text-sm font-medium border transition-colors ${currentPage === i + 1
                          ? "bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white border-transparent shadow-md"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100"
                          }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-1 rounded-md text-sm font-medium border ${currentPage === totalPages
                        ? "text-gray-400 border-gray-200 cursor-not-allowed"
                        : "text-gray-700 hover:bg-gray-100 border-gray-300"
                        }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ConsultationDashboard;
