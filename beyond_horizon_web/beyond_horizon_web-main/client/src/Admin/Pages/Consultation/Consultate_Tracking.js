// import React, { useEffect, useState, useMemo } from 'react';
// import axios from 'axios';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faChevronLeft, faChevronRight, faCircleCheck } from '@fortawesome/free-solid-svg-icons';
// import { faCloud } from '@fortawesome/free-regular-svg-icons';
// import Header from '../../Layout/Header';
// import SideBar from '../../Layout/Sidebar';
// import { Button, Modal } from 'react-bootstrap';
// import toast from 'react-hot-toast';
// import { SERVER_URL } from '../../../config/config';
// import TimeZone from '../../../config/TimeZone.json';
// import ConsultationHistory from './ConsultationHistory'

// export default function Consultation_Tracking() {

//     const [data, setData] = useState([]);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [search, setSearch] = useState("");
//     const [sortBy, setSortBy] = useState("appointment_date");
//     const [sortOrder, setSortOrder] = useState("DESC");
//     const [totalPages, setTotalPages] = useState(1);
//     const [loading, setLoading] = useState(false);
//     const [rowsPerPage, setRowsPerPage] = useState(6);
//     const [isOpen, setIsOpen] = useState(false);
//     const [visible, setVisible] = useState(true);
//     const [notify, setNotify] = useState(true);
//     const [notes, setNotes] = useState("");
//     const [file, setFile] = useState(null);
//     const [showDetailsModal, setShowDetailsModal] = useState(false);
//     const [selectedSlot, setSelectedSlot] = useState(null);
//     const [appointmentDate, setAppointmentDate] = useState('');
//     const [appointmentTime, setAppointmentTime] = useState('');
//     const [cancelReason, setCancelReason] = useState('');
//     const [report, setReport] = useState(null);
//     const [openhistory, setHistoryopen] = useState(null);

//     const timeOptions = useMemo(() => {
//         const pad = (n) => String(n).padStart(2, '0');
//         const to12h = (h, m) => {
//             const ampm = h >= 12 ? 'PM' : 'AM';
//             const hr = h % 12 || 12;
//             return `${hr}:${pad(m)} ${ampm}`;
//         };
//         const build = (startH, startM, endH, endM) => {
//             const out = [];
//             let h = startH, m = startM;
//             while (h < endH || (h === endH && m <= endM)) {
//                 out.push({ label: to12h(h, m), value: `${pad(h)}:${pad(m)}` });
//                 m += 30;
//                 if (m >= 60) { h++; m -= 60; }
//             }
//             return out;
//         };
//         return [...build(9, 0, 11, 30), ...build(17, 0, 18, 30)];
//     }, []);

//     const convertTo12h = (time) => {
//         const [h, m] = time.split(':').map(Number);
//         const ampm = h >= 12 ? 'PM' : 'AM';
//         const hr = h % 12 || 12;
//         return `${hr}:${String(m).padStart(2, '0')} ${ampm}`;
//     };

//     const getTzAbbr = (tzValue) => {
//         const tz = TimeZone.find(({ value }) => value === tzValue);
//         return tz ? tz.label.split(')')[0] + ')' : 'UTC';
//     };

//     const getDisplayName = (appointment) => {
//         const categoryMap = {
//             'genetic': 'Geneticist',
//             'nutrition': 'Nutritionist',
//             'cardiology': 'Cardiologist',
//             'dermatology': 'Dermatologist',
//         };
//         const specialist = categoryMap[appointment.category] || 'Specialist';
//         return `${appointment.name} (${specialist})`;
//     };

//     const getDisplayStatus = (status) => {
//         if (status === 'available') return 'Pending';
//         if (status === 'booked') return 'Confirmed';
//         if (status === 'completed') return 'Completed';
//         if (status === 'cancelled') return 'Cancelled';
//         if (status === 'expired') return 'Expired';
//         return status.charAt(0).toUpperCase() + status.slice(1);
//     };

//     const fetchData = async () => {
//         try {
//             setLoading(true);
//             const res = await axios.get(`${SERVER_URL}/api/admin/getConsultations`, {
//                 params: {
//                     page: currentPage,
//                     limit: rowsPerPage,
//                     search,
//                     sortBy,
//                     sortOrder
//                 }
//             });
//             const rows = res.data.data || [];
//             const processed = rows.map(appointment => ({
//                 ...appointment,
//                 status: new Date(`${appointment.appointment_date}T${appointment.appointment_time}`) < new Date() && appointment.status === 'available' ? 'expired' : appointment.status,
//                 displayName: getDisplayName(appointment)
//             }));

//             setData(processed);
//             setTotalPages(Math.ceil(res.data.total / rowsPerPage));
//         } catch (err) {
//             console.error("Error fetching appointments:", err);
//             setData([]);
//             setTotalPages(1);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const fetchReport = async (appointmentId) => {
//         try {
//             const res = await axios.get(`${SERVER_URL}/api/admin/getReport/${appointmentId}`);
//             setReport(res.data.data[0] || null);
//         } catch (err) {
//             console.error("Error fetching report:", err);
//             setReport(null);
//         }
//     };

//     useEffect(() => {
//         fetchData();
//     }, [currentPage, search, sortBy, sortOrder, rowsPerPage]);

//     useEffect(() => {
//         if (showDetailsModal && selectedSlot) {
//             fetchReport(selectedSlot.id);
//         }
//     }, [showDetailsModal, selectedSlot]);

//     const handleSort = (field) => {
//         if (sortBy === field) {
//             setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
//         } else {
//             setSortBy(field);
//             setSortOrder("ASC");
//         }
//         setCurrentPage(1);
//     };

//     const emptyRows = Math.max(0, rowsPerPage - data.length);

//     const formatDate = (dateStr) => {
//         const date = new Date(dateStr);
//         const day = date.getDate();
//         const month = date.toLocaleString('default', { month: 'long' });
//         const year = date.getFullYear();
//         return `${day} ${month} ${year}`;
//     };

//     const handleEditAppointment = async (e) => {
//         e.preventDefault();
//         try {
//             await axios.put(`${SERVER_URL}/api/admin/editAppointment/${selectedSlot.id}`, {
//                 appointment_date: appointmentDate,
//                 appointment_time: appointmentTime
//             });
//             toast.success('Appointment updated');
//             setShowDetailsModal(false);
//             fetchData();
//         } catch (error) {
//             const msg = error.response?.data?.message || 'Failed to update appointment';
//             toast.error(msg);
//         }
//     };

//     const handleMarkCompleted = async () => {
//         try {
//             await axios.put(`${SERVER_URL}/api/admin/updateAppointmentStatus/${selectedSlot.id}`, { status: 'completed' });
//             toast.success('Marked as completed');
//             setSelectedSlot({ ...selectedSlot, status: 'completed' });
//             fetchData();
//         } catch (e) {
//             toast.error('Failed to mark as completed');
//         }
//     };

//     const handleCancelAppointment = async () => {
//         if (!cancelReason) {
//             toast.error('Please provide a cancellation reason');
//             return;
//         }
//         try {
//             await axios.put(`${SERVER_URL}/api/admin/cancelAppointment/${selectedSlot.id}`, {
//                 reason: cancelReason
//             });
//             toast.success("Appointment canceled");
//             setShowDetailsModal(false);
//             setCancelReason('');
//             fetchData();
//         } catch (e) {
//             toast.error("Failed to cancel appointment");
//         }
//     };

//     const handleDeleteAppointment = async () => {
//         try {
//             await axios.delete(`${SERVER_URL}/api/admin/deleteAppointment/${selectedSlot.id}`);
//             toast.success("Appointment deleted");
//             setShowDetailsModal(false);
//             fetchData();
//         } catch (e) {
//             toast.error("Failed to delete appointment");
//         }
//     };

//     const handleUpload = async () => {
//         if (!file) {
//             toast.error('Please select a file');
//             return;
//         }
//         const formData = new FormData();
//         formData.append('file', file);
//         formData.append('notes', notes);
//         formData.append('visible', visible ? 1 : 0);
//         formData.append('notify', notify ? 'yes' : 'no');
//         try {
//             await axios.post(`${SERVER_URL}/api/admin/uploadReport/${selectedSlot.id}`, formData, {
//                 headers: { 'Content-Type': 'multipart/form-data' }
//             });
//             toast.success('Report uploaded');
//             setIsOpen(false);
//             setFile(null);
//             setNotes('');
//             setVisible(true);
//             setNotify(true);
//             fetchReport(selectedSlot.id);
//         } catch (e) {
//             toast.error('Failed to upload report');
//         }
//     };

//     const isWithin10MinsBefore = (appDate, appTime) => {
//         const appDateTime = new Date(`${appDate}T${appTime}`);
//         const currentTime = new Date();
//         const tenMinsBefore = new Date(appDateTime.getTime() - 10 * 60 * 1000);
//         return currentTime >= tenMinsBefore && currentTime < appDateTime;
//     };

//     const isAfterAppointment = (appDate, appTime) => {
//         const appDateTime = new Date(`${appDate}T${appTime}`);
//         const currentTime = new Date();
//         return currentTime >= appDateTime;
//     };

//     const minDateForPicker = useMemo(() => {
//         const d = new Date();
//         d.setDate(d.getDate() + 1);
//         return d.toLocaleDateString('en-CA');
//     }, []);

//     return (
//         <div className='d-flex flex-column h-100 '>
//             <Header />
//             <div className='d-lg-flex view-content'>
//                 <SideBar />
//                 <div className=' Admin-content '>
//                     <div className=' w-100 '>
//                         <div className="w-100 min-h-screen bg-[#edf3ff] p-5 text-black">
//                             <div className="mb-8 w-100 d-flex justify-content-between align-items-center">
//                                 <p className="text-xl mb-2">Consultation Tracking</p>
//                             </div>
//                             <div className='d-flex gap-3 mb-3'>
//                                 <div className=' w-7 h-7 bg-white rounded-2 d-flex justify-content-center align-items-center   '>
//                                     <i class="fa-solid fa-bars"></i>
//                                 </div>
//                                 <div className='px-3 bg-white rounded-2 d-flex justify-content-center align-items-center gap-2  '>
//                                     <p className='mb-0'>Date</p>
//                                     <i class="fa-solid fa-chevron-down fa-2xs "></i>
//                                 </div>
//                             </div>

//                             <div>
//                                 <div className="row g-2 mb-3 align-items-center">
//                                     <div className="col-12 col-md-4">
//                                         <input
//                                             type="text"
//                                             placeholder="Search by name, email..."
//                                             className="form-control form-control-sm"
//                                             value={search}
//                                             onChange={(e) => {
//                                                 setSearch(e.target.value);
//                                                 setCurrentPage(1);
//                                             }}
//                                         />
//                                     </div>

//                                     <div className="col-12 col-md-4 d-flex justify-content-center">
//                                         <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
//                                             <small className="text-black fw-bold d-none d-md-inline">Sort by:</small>
//                                             <select
//                                                 className="form-select form-select-sm"
//                                                 style={{ width: 'auto', minWidth: '120px' }}
//                                                 value={sortBy}
//                                                 onChange={(e) => {
//                                                     setSortBy(e.target.value);
//                                                     setCurrentPage(1);
//                                                 }}
//                                             >
//                                                 <option value="appointment_date">Date</option>
//                                                 <option value="name">Name</option>
//                                                 <option value="email">Email</option>
//                                             </select>
//                                             <button
//                                                 className="btn btn-sm btn-outline-dark px-2"
//                                                 onClick={() => {
//                                                     setSortOrder(prev => prev === "ASC" ? "DESC" : "ASC");
//                                                 }}
//                                                 title={`Sort ${sortOrder === "ASC" ? "Descending" : "Ascending"}`}
//                                             >
//                                                 {sortOrder === "ASC" ? "↑" : "↓"}
//                                             </button>
//                                         </div>
//                                     </div>

//                                     <div className="col-12 col-md-4 d-flex justify-content-end align-items-center">
//                                         <div className="d-flex align-items-center gap-2">
//                                             <small className="text-black fw-bold d-none d-md-inline">Show:</small>
//                                             <select
//                                                 className="form-select form-select-sm"
//                                                 style={{ width: 'auto', minWidth: '70px' }}
//                                                 value={rowsPerPage}
//                                                 onChange={(e) => {
//                                                     setRowsPerPage(parseInt(e.target.value));
//                                                     setCurrentPage(1);
//                                                 }}
//                                             >
//                                                 <option value={6}>6</option>
//                                                 <option value={10}>10</option>
//                                                 <option value={25}>25</option>
//                                                 <option value={50}>50</option>
//                                             </select>
//                                             <small className="text-black d-none d-md-inline">per page</small>
//                                         </div>
//                                     </div>
//                                 </div>

//                             </div>

//                             <div className="max-w-7xl mx-auto">
//                                 <div className=" bg-white relative overflow-hidden">

//                                     {loading && (
//                                         <div className="text-center py-3">
//                                             <div className="spinner-border text-primary" role="status">
//                                                 <span className="visually-hidden">Loading...</span>
//                                             </div>
//                                         </div>
//                                     )}

//                                     <div className="table-responsive">
//                                         <table className="text-center align-middle w-100">
//                                             <thead>
//                                                 <tr className="text-black">
//                                                     <th className="text-black">Date</th>
//                                                     <th className="text-black">Time</th>
//                                                     <th className="text-black">Name</th>
//                                                     <th className="text-black">Status</th>
//                                                     <th className="text-black">Action</th>
//                                                 </tr>
//                                             </thead>
//                                             <tbody
//                                                 className="bg-white"
//                                                 style={{
//                                                     color: "rgba(0,0,0,0.7)",
//                                                     boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
//                                                 }}
//                                             >
//                                                 {data.map((item, index) => (
//                                                     <tr key={item.id || index} className="border-bottom text-sm ">
//                                                         <td className="border-top-0">
//                                                             {formatDate(item.appointment_date)}
//                                                         </td>
//                                                         <td className="border-top-0">{convertTo12h(item.appointment_time)} {getTzAbbr(item.timezone)}</td>
//                                                         <td className="border-top-0">{item.displayName}</td>
//                                                         <td className="border-top-0">{getDisplayStatus(item.status)}</td>
//                                                         <td className="border-top-0">
//                                                             <button
//                                                                 onClick={() => {
//                                                                     setSelectedSlot(item);
//                                                                     setAppointmentDate(item.appointment_date);
//                                                                     setAppointmentTime(item.appointment_time.slice(0, 5));
//                                                                     setCancelReason('');
//                                                                     setNotes('');
//                                                                     setFile(null);
//                                                                     setShowDetailsModal(true);
//                                                                 }}
//                                                                 style={{ fontSize: "13px" }} className='px-4 py-1 rounded-2 bg-[#D9D9D966] border'>View</button>
//                                                         </td>
//                                                     </tr>
//                                                 ))}

//                                                 {!loading && [...Array(emptyRows)].map((_, index) => (
//                                                     <tr key={`empty-${index}`}>
//                                                         <td colSpan={5} className="text-muted py-2.5">
//                                                             —
//                                                         </td>
//                                                     </tr>
//                                                 ))}

//                                                 {!loading && data.length === 0 && (
//                                                     <tr>
//                                                         <td colSpan={5} className="text-muted py-4">
//                                                             {search ? 'No appointments found matching your search.' : 'No appointments found.'}
//                                                         </td>
//                                                     </tr>
//                                                 )}
//                                             </tbody>
//                                         </table>
//                                     </div>

//                                     <div className="d-flex justify-content-between align-items-center px-3 pb-3  ">
//                                         <button
//                                             onClick={() =>
//                                                 setCurrentPage((prev) => Math.max(prev - 1, 1))
//                                             }
//                                             className="btn btn-outline-primary w-7 h-7 p-0"
//                                             disabled={currentPage === 1 || loading}
//                                         >
//                                             <FontAwesomeIcon icon={faChevronLeft} />
//                                         </button>
//                                         <span style={{ color: "rgba(0,0,0,0.7)", fontSize: "13px" }}>
//                                             Page {currentPage} of {totalPages || 1}
//                                             {data.length > 0 && (
//                                                 <small className="ms-2 d-none d-md-inline">
//                                                     (Showing {data.length} of {rowsPerPage} per page)
//                                                 </small>
//                                             )}
//                                         </span>
//                                         <button
//                                             onClick={() =>
//                                                 setCurrentPage((prev) =>
//                                                     prev < totalPages ? prev + 1 : prev
//                                                 )
//                                             }
//                                             className="btn btn-outline-primary w-7 h-7 p-0"
//                                             disabled={currentPage === totalPages || totalPages === 0 || loading}
//                                         >
//                                             <FontAwesomeIcon icon={faChevronRight} />
//                                         </button>
//                                     </div>
//                                 </div   >

//                                 {showDetailsModal && selectedSlot && (
//                                     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
//                                         <div className="bg-white rounded-2xl shadow-xl w-[95%] lg:w-full max-w-5xl p-6 relative max-h-[90vh] overflow-y-auto">

//                                             <button
//                                                 onClick={() => setShowDetailsModal(false)}
//                                                 className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl"
//                                             >
//                                                 ✕
//                                             </button>

//                                             <p className="text-2xl font-semibold mb-5 text-black">
//                                                 Appointment Details
//                                             </p>

//                                             {/* Appointment Details */}
//                                             <div className="space-y-3 text-sm ">
//                                                 <div className="sm:grid grid-cols-2 gap-y-2">
//                                                     <p className=' w-full '><strong>User:</strong> {selectedSlot.name} ({selectedSlot.email})</p>
//                                                     <p className=' w-full '><strong>Date:</strong> {formatDate(selectedSlot.appointment_date)}</p>
//                                                     <p className=' w-full '>
//                                                         <strong>Time:</strong> {convertTo12h(selectedSlot.appointment_time)} {getTzAbbr(selectedSlot.timezone)}
//                                                     </p>
//                                                     <p className=' w-full '>
//                                                         <strong>Category:</strong> {selectedSlot.category.charAt(0).toUpperCase() + selectedSlot.category.slice(1)}
//                                                     </p>
//                                                     <p className="col-span-2">
//                                                         <strong>Meeting Link:</strong>{" "}
//                                                         {isWithin10MinsBefore(selectedSlot.appointment_date, selectedSlot.appointment_time) ||
//                                                             isAfterAppointment(selectedSlot.appointment_date, selectedSlot.appointment_time) ? (
//                                                             <a
//                                                                 href={selectedSlot.meeting_link}
//                                                                 target="_blank"
//                                                                 rel="noopener noreferrer"
//                                                                 className="text-blue-600 underline"
//                                                             >
//                                                                 {selectedSlot.meeting_link}
//                                                             </a>
//                                                         ) : (
//                                                             <span className="text-gray-500">Link will be enabled 10 minutes before the appointment</span>
//                                                         )}
//                                                     </p>
//                                                     <p><strong>Status:</strong> {getDisplayStatus(selectedSlot.status)}</p>

//                                                     {selectedSlot.status === "cancelled" && (
//                                                         <p><strong>Cancel Reason:</strong> {selectedSlot.cancel_reason}</p>
//                                                     )}
//                                                 </div>
//                                             </div>
//                                             <hr className="my-6" />

//                                             <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 '>
//                                                 <div>
//                                                     {/* Edit Appointment Form */}
//                                                     {["available", "booked"].includes(selectedSlot.status) && (
//                                                         <form onSubmit={handleEditAppointment} className=" space-y-4">
//                                                             <div>
//                                                                 <label className="block text-sm font-medium mb-1">New Date</label>
//                                                                 <input
//                                                                     type="date"
//                                                                     style={{ fontSize: "14px" }}
//                                                                     className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
//                                                                     value={appointmentDate}
//                                                                     min={minDateForPicker}
//                                                                     onChange={(e) => setAppointmentDate(e.target.value)}
//                                                                     required
//                                                                 />
//                                                             </div>
//                                                             <div>
//                                                                 <label className="block text-sm font-medium mb-1">New Time</label>
//                                                                 <select
//                                                                     style={{ fontSize: "14px" }}
//                                                                     className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
//                                                                     value={appointmentTime}
//                                                                     onChange={(e) => setAppointmentTime(e.target.value)}
//                                                                     required
//                                                                 >
//                                                                     <option value="" disabled>Select a time</option>
//                                                                     {timeOptions.map(({ label, value }) => (
//                                                                         <option key={value} value={value}>{label}</option>
//                                                                     ))}
//                                                                 </select>
//                                                             </div>
//                                                             <div className=' d-flex flex-md-row flex-column items-center gap-3 '>
//                                                                 <button
//                                                                     type="submit"
//                                                                     style={{ fontSize: "14px" }}
//                                                                     className="w-full font-semibold bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-2 py-1.5 rounded-3 hover:opacity-90"
//                                                                 >
//                                                                     Update Appointment
//                                                                 </button>
//                                                                 {/* Mark Completed */}
//                                                                 {selectedSlot.status === "booked" && (
//                                                                     <button
//                                                                         onClick={handleMarkCompleted}
//                                                                         style={{ fontSize: "14px" }}
//                                                                         className=" w-full bg-gradient-to-r from-[#0C4E91] via-[#48B0E4] to-[#EE3239] text-white px-2 py-1.5 rounded-3 "
//                                                                     >
//                                                                         Mark as Completed
//                                                                     </button>
//                                                                 )}
//                                                             </div>
//                                                         </form>
//                                                     )}

//                                                 </div>
//                                                 <div>
//                                                     {/* Cancel Appointment */}
//                                                     {["available", "booked"].includes(selectedSlot.status) && (
//                                                         <div className="mt-4">
//                                                             <label className="block text-sm font-medium mb-1">Cancel Reason</label>
//                                                             <input
//                                                                 type="text"
//                                                                 style={{ fontSize: "14px" }}
//                                                                 className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
//                                                                 value={cancelReason}
//                                                                 onChange={(e) => setCancelReason(e.target.value)}
//                                                                 placeholder="Enter cancellation reason"
//                                                             />
//                                                             <div className='d-flex flex-md-row flex-column gap-3 mt-3'>
//                                                                 <div className=' bg-gradient-to-r from-[#0C4E91] via-[#48B0E4] to-[#EE3239] rounded-3 p-[1.5px] w-full '>
//                                                                     <button
//                                                                         onClick={handleCancelAppointment}
//                                                                         style={{ fontSize: "14px" }}
//                                                                         className=" bg-white w-full text-black px-3 py-1.5 rounded-3 "
//                                                                     >
//                                                                         Cancel Appointment
//                                                                     </button>
//                                                                 </div>
//                                                                 <button
//                                                                     onClick={handleDeleteAppointment}
//                                                                     style={{ fontSize: "14px" }}
//                                                                     className=" w-full text-white bg-gradient-to-r from-[#48AFE3] via-[#0A4E92] to-[#EE3238] px-3 py-1.5 rounded-3 "
//                                                                 >
//                                                                     Delete Appointment
//                                                                 </button>
//                                                             </div>
//                                                         </div>
//                                                     )}
//                                                     {/* Delete Appointment */}
//                                                     {/* {["available", "booked"].includes(selectedSlot.status) && ( */}

//                                                     {/* )} */}
//                                                 </div>
//                                             </div>

//                                             {/* Report Section */}
//                                             {(selectedSlot.status === "completed" ||
//                                                 (isAfterAppointment(selectedSlot.appointment_date, selectedSlot.appointment_time) &&
//                                                     selectedSlot.status === "booked")) && (
//                                                     <div className="mt-6">
//                                                         {report ? (
//                                                             <div className="border p-4 rounded-lg bg-gray-50">
//                                                                 <p><strong>Report File:</strong> <a href={report.file_path} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">View Report</a></p>
//                                                                 <p><strong>Report Notes:</strong> {report.notes}</p>
//                                                                 <p><strong>Visible to User:</strong> {report.visible ? "Yes" : "No"}</p>
//                                                                 <p><strong>Notified User:</strong> {report.notify}</p>
//                                                             </div>
//                                                         ) : (
//                                                             <>
//                                                                 {/* Upload Section */}
//                                                                 <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-4">
//                                                                     <div className="flex flex-col items-center">
//                                                                         <div className="text-4xl mb-2">☁️</div>
//                                                                         <p className="text-gray-700 font-medium">
//                                                                             Choose a file or drag & drop it here
//                                                                         </p>
//                                                                         <p className="text-xs text-gray-500 mt-1">
//                                                                             JPEG, PNG, PDF, and MP4 formats, up to 10MB
//                                                                         </p>
//                                                                         <label className="mt-3">
//                                                                             <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} />
//                                                                             <span className="cursor-pointer bg-gray-200 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300">
//                                                                                 Browse File
//                                                                             </span>
//                                                                         </label>
//                                                                     </div>
//                                                                 </div>

//                                                                 {file && (
//                                                                     <div className="my-3 text-sm text-gray-700">
//                                                                         <span className="font-medium">Selected:</span> {file.name}
//                                                                     </div>
//                                                                 )}

//                                                                 {/* Report Notes */}
//                                                                 <div className="mb-4">
//                                                                     <label className="block text-sm font-medium mb-1">Report Notes</label>
//                                                                     <textarea
//                                                                         value={notes}
//                                                                         onChange={(e) => setNotes(e.target.value)}
//                                                                         className="w-full border rounded-md px-3 py-2 text-sm"
//                                                                         rows={4}
//                                                                     />
//                                                                 </div>

//                                                                 {/* Switches */}
//                                                                 <div className="flex flex-col lg:flex-row items-center justify-between gap-3 mb-6">
//                                                                     <div className="flex items-center gap-2 text-sm font-medium">
//                                                                         Visible to User
//                                                                         <label className="switch">
//                                                                             <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
//                                                                             <span className="slider round"></span>
//                                                                         </label>
//                                                                     </div>
//                                                                     <div className="flex items-center gap-2 text-sm font-medium">
//                                                                         Notify User
//                                                                         <label className="switch">
//                                                                             <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
//                                                                             <span className="slider round"></span>
//                                                                         </label>
//                                                                     </div>
//                                                                 </div>

//                                                                 {/* Upload Button */}
//                                                                 <button
//                                                                     onClick={handleUpload}
//                                                                     className="w-full bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-6 py-2 rounded-md font-medium hover:opacity-90"
//                                                                 >
//                                                                     Upload Report
//                                                                 </button>
//                                                             </>
//                                                         )}
//                                                     </div>
//                                                 )}
//                                         </div>
//                                     </div>
//                                 )}

//                             </div>
//                         </div>
//                         {/* } */}
//                     </div>
//                 </div>
//             </div>

//             <style>
//                 {`
//                 .switch {
//                 position: relative;
//                 display: inline-block;
//                 width: 50px;
//                 height: 25px;
//                 }

//                 .switch input { 
//                   opacity: 0;
//                   width: 0;
//                   height: 0;
//                 }

//                 .slider {
//                   position: absolute;
//                   cursor: pointer;
//                   top: 0;
//                   left: 0;
//                   right: 0;
//                   bottom: 0;
//                   background-color: #ccc;
//                   -webkit-transition: .4s;
//                   transition: .4s;
//                 }

//                 .slider:before {
//                   position: absolute;
//                   content: "";
//                   height: 16px;
//                   width: 16px;
//                   left: 4px;
//                   bottom: 4px;
//                   background-color: white;
//                   -webkit-transition: .4s;
//                   transition: .4s;
//                 }

//                 input:checked + .slider {
//                   background-color: #2196F3;
//                 }

//                 input:focus + .slider {
//                   box-shadow: 0 0 1px #2196F3;
//                 }

//                 input:checked + .slider:before {
//                   -webkit-transform: translateX(26px);
//                   -ms-transform: translateX(26px);
//                   transform: translateX(26px);
//                 }

//                 /* Rounded sliders */
//                 .slider.round {
//                   border-radius: 34px;
//                 }

//                 .slider.round:before {
//                   border-radius: 50%;
//                 }
//                 `}
//             </style>
//         </div>
//     );
// }


import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faCircleCheck } from '@fortawesome/free-solid-svg-icons';
import { faCloud } from '@fortawesome/free-regular-svg-icons';
import Header from '../../Layout/Header';
import SideBar from '../../Layout/Sidebar';
import { Button, Modal } from 'react-bootstrap';
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../../config/config';
import TimeZone from '../../../config/TimeZone.json';
import ConsultationHistory from './ConsultationHistory'

export default function Consultation_Tracking() {

    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("appointment_date");
    const [sortOrder, setSortOrder] = useState("DESC");
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [isOpen, setIsOpen] = useState(false);
    const [visible, setVisible] = useState(true);
    const [notify, setNotify] = useState(true);
    const [notes, setNotes] = useState("");
    const [file, setFile] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [appointmentDate, setAppointmentDate] = useState('');
    const [appointmentTime, setAppointmentTime] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [report, setReport] = useState(null);
    const [openhistory, setHistoryopen] = useState(null);

    const timeOptions = useMemo(() => {
        const pad = (n) => String(n).padStart(2, '0');
        const to12h = (h, m) => {
            const ampm = h >= 12 ? 'PM' : 'AM';
            const hr = h % 12 || 12;
            return `${hr}:${pad(m)} ${ampm}`;
        };
        const build = (startH, startM, endH, endM) => {
            const out = [];
            let h = startH, m = startM;
            while (h < endH || (h === endH && m <= endM)) {
                out.push({ label: to12h(h, m), value: `${pad(h)}:${pad(m)}` });
                m += 30;
                if (m >= 60) { h++; m -= 60; }
            }
            return out;
        };
        return [...build(9, 0, 11, 30), ...build(17, 0, 18, 30)];
    }, []);

    const convertTo12h = (time) => {
        const [h, m] = time.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hr = h % 12 || 12;
        return `${hr}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    const getTzAbbr = (tzValue) => {
        const tz = TimeZone.find(({ value }) => value === tzValue);
        return tz ? tz.label.split(')')[0] + ')' : 'UTC';
    };

    const getDisplayName = (appointment) => {
        const categoryMap = {
            'genetic': 'Geneticist',
            'nutrition': 'Nutritionist',
            'cardiology': 'Cardiologist',
            'dermatology': 'Dermatologist',
        };
        const specialist = categoryMap[appointment.category] || 'Specialist';
        return `${appointment.name} (${specialist})`;
    };

    const getDisplayStatus = (status) => {
        if (status === 'available') return 'Available';
        if (status === 'booked') return 'Confirmed';
        if (status === 'completed') return 'Completed';
        if (status === 'cancelled') return 'Cancelled';
        if (status === 'expired') return 'Expired';
        return status.charAt(0).toUpperCase() + status.slice(1);
    };

    // Helper functions for appointment states
    const isAppointmentPassed = (appDate, appTime) => {
        const appDateTime = new Date(`${appDate}T${appTime}`);
        const currentTime = new Date();
        return currentTime >= appDateTime;
    };

    const isWithin10MinsBefore = (appDate, appTime) => {
        const appDateTime = new Date(`${appDate}T${appTime}`);
        const currentTime = new Date();
        const tenMinsBefore = new Date(appDateTime.getTime() - 10 * 60 * 1000);
        return currentTime >= tenMinsBefore && currentTime < appDateTime;
    };

    const canEditAppointment = (appointment) => {
        // Can only edit if appointment is available or booked AND hasn't passed yet
        return ['available', 'booked'].includes(appointment.status) &&
            !isAppointmentPassed(appointment.appointment_date, appointment.appointment_time);
    };

    const canCancelAppointment = (appointment) => {
        // Can only cancel if appointment is available or booked AND hasn't passed yet
        return ['available', 'booked'].includes(appointment.status) &&
            !isAppointmentPassed(appointment.appointment_date, appointment.appointment_time);
    };

    const canMarkCompleted = (appointment) => {
        // Can mark as completed if it's booked and appointment time has passed
        return appointment.status === 'booked' &&
            isAppointmentPassed(appointment.appointment_date, appointment.appointment_time);
    };

    const canUploadReport = (appointment) => {
        // Can upload report only if:
        // 1. Appointment is completed, OR
        // 2. Appointment was booked and time has passed (can upload while marking as completed)
        return appointment.status === 'completed' ||
            (appointment.status === 'booked' && isAppointmentPassed(appointment.appointment_date, appointment.appointment_time));
    };

    const shouldShowMeetingLink = (appointment) => {
        // Show meeting link if appointment is booked/completed and within 10 mins or has passed
        return ['booked', 'completed'].includes(appointment.status) &&
            (isWithin10MinsBefore(appointment.appointment_date, appointment.appointment_time) ||
                isAppointmentPassed(appointment.appointment_date, appointment.appointment_time));
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios.get(`${SERVER_URL}/api/admin/getConsultations`, {
                params: {
                    page: currentPage,
                    limit: rowsPerPage,
                    search,
                    sortBy,
                    sortOrder
                }
            });
            const rows = res.data.data || [];
            const processed = rows.map(appointment => ({
                ...appointment,
                // Auto-expire available appointments that have passed their time
                status: appointment.status === 'available' &&
                    isAppointmentPassed(appointment.appointment_date, appointment.appointment_time)
                    ? 'expired' : appointment.status,
                displayName: getDisplayName(appointment)
            }));

            setData(processed);
            setTotalPages(Math.ceil(res.data.total / rowsPerPage));
        } catch (err) {
            console.error("Error fetching appointments:", err);
            setData([]);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    };

    const fetchReport = async (appointmentId) => {
        try {
            const res = await axios.get(`${SERVER_URL}/api/admin/getReport/${appointmentId}`);
            setReport(res.data.data[0] || null);
        } catch (err) {
            console.error("Error fetching report:", err);
            setReport(null);
        }
    };

    useEffect(() => {
        fetchData();
    }, [currentPage, search, sortBy, sortOrder, rowsPerPage]);

    useEffect(() => {
        if (showDetailsModal && selectedSlot) {
            fetchReport(selectedSlot.id);
        }
    }, [showDetailsModal, selectedSlot]);

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
        } else {
            setSortBy(field);
            setSortOrder("ASC");
        }
        setCurrentPage(1);
    };

    const emptyRows = Math.max(0, rowsPerPage - data.length);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'long' });
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    };

    const handleEditAppointment = async (e) => {
        e.preventDefault();

        if (!canEditAppointment(selectedSlot)) {
            toast.error('Cannot edit appointment - it has already passed or is not editable');
            return;
        }

        try {
            await axios.put(`${SERVER_URL}/api/admin/editAppointment/${selectedSlot.id}`, {
                appointment_date: appointmentDate,
                appointment_time: appointmentTime
            });
            toast.success('Appointment updated');
            setShowDetailsModal(false);
            fetchData();
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to update appointment';
            toast.error(msg);
        }
    };

    const handleMarkCompleted = async () => {
        if (!canMarkCompleted(selectedSlot)) {
            toast.error('Cannot mark as completed - appointment time has not passed yet');
            return;
        }

        try {
            await axios.put(`${SERVER_URL}/api/admin/updateAppointmentStatus/${selectedSlot.id}`, {
                status: 'completed'
            });
            toast.success('Marked as completed');
            setSelectedSlot({ ...selectedSlot, status: 'completed' });
            fetchData();
        } catch (e) {
            toast.error('Failed to mark as completed');
        }
    };

    const handleCancelAppointment = async () => {
        if (!canCancelAppointment(selectedSlot)) {
            toast.error('Cannot cancel appointment - it has already passed');
            return;
        }

        if (!cancelReason) {
            toast.error('Please provide a cancellation reason');
            return;
        }

        try {
            await axios.put(`${SERVER_URL}/api/admin/cancelAppointment/${selectedSlot.id}`, {
                reason: cancelReason
            });
            toast.success("Appointment canceled");
            setShowDetailsModal(false);
            setCancelReason('');
            fetchData();
        } catch (e) {
            toast.error("Failed to cancel appointment");
        }
    };

    const handleDeleteAppointment = async () => {
        try {
            await axios.delete(`${SERVER_URL}/api/admin/deleteAppointment/${selectedSlot.id}`);
            toast.success("Appointment deleted");
            setShowDetailsModal(false);
            fetchData();
        } catch (e) {
            toast.error("Failed to delete appointment");
        }
    };

    const handleUpload = async () => {
        if (!canUploadReport(selectedSlot)) {
            toast.error('Cannot upload report - appointment was not completed or booked');
            return;
        }

        if (!file) {
            toast.error('Please select a file');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('notes', notes);
        formData.append('visible', visible ? 1 : 0);
        formData.append('notify', notify ? 'yes' : 'no');
        formData.append('user_id', selectedSlot.user_id);
        formData.append('kit_number', selectedSlot.kit_number);

        try {
            await axios.post(`${SERVER_URL}/api/admin/uploadReport/${selectedSlot.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Report uploaded');
            setIsOpen(false);
            setFile(null);
            setNotes('');
            setVisible(true);
            setNotify(true);
            fetchReport(selectedSlot.id);
        } catch (e) {
            toast.error('Failed to upload report');
        }
    };

    const minDateForPicker = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toLocaleDateString('en-CA');
    }, []);

    const handleViewReport = async (report) => {
        console.log(report);
        
        try {
            const token = localStorage.getItem("adminToken");

            const response = await axios.get(
                `${SERVER_URL}/api/admin/files/${report.file_id}/download?id=${selectedSlot.user_id}&kit_number=${selectedSlot.kit_number}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: "blob",
                }
            );

            const fileURL = URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            window.open(fileURL, "_blank");
        } catch (error) {
            console.error("Error fetching PDF:", error, {
                message: error.message,
                status: error.response?.status,
                data: error.response?.data,
            });
            toast.error(error.response?.data?.message || "Unable to open PDF.");
        }
    };

    const handleDownload = async (reportId, originalName) => {
        try {
            const token = localStorage.getItem("adminToken");
            console.log('Downloading report:', { reportId, userId: selectedSlot.user_id, kitNumber: selectedSlot.kit_number });

            const response = await axios.get(
                `${SERVER_URL}/api/admin/files/${reportId}/download?id=${selectedSlot.user_id}&kit_number=${selectedSlot.kit_number}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    responseType: "blob",
                }
            );

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", originalName);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading file:", {
                message: error.message,
                status: error.response?.status,
                data: error.response?.data,
            });
            toast.error(error.response?.data?.message || "Failed to download report.");
        }
    };

    return (
        <div className='d-flex flex-column h-100 '>
            <Header />
            <div className='d-lg-flex view-content'>
                <SideBar />
                <div className=' Admin-content '>
                    <div className=' w-100 '>
                        <div className="w-100 min-h-screen bg-[#edf3ff] p-5 text-black">
                            <div className="mb-8 w-100 d-flex justify-content-between align-items-center">
                                <p className="text-xl mb-2">Consultation Tracking</p>
                            </div>
                            <div className='d-flex gap-3 mb-3'>
                                <div className=' w-7 h-7 bg-white rounded-2 d-flex justify-content-center align-items-center   '>
                                    <i className="fa-solid fa-bars"></i>
                                </div>
                                <div className='px-3 bg-white rounded-2 d-flex justify-content-center align-items-center gap-2  '>
                                    <p className='mb-0'>Date</p>
                                    <i className="fa-solid fa-chevron-down fa-2xs "></i>
                                </div>
                            </div>

                            <div>
                                <div className="row g-2 mb-3 align-items-center">
                                    <div className="col-12 col-md-4">
                                        <input
                                            type="text"
                                            placeholder="Search by name, email..."
                                            className="form-control form-control-sm"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                        />
                                    </div>

                                    <div className="col-12 col-md-4 d-flex justify-content-center">
                                        <div className="d-flex align-items-center gap-2 flex-wrap justify-content-center">
                                            <small className="text-black fw-bold d-none d-md-inline">Sort by:</small>
                                            <select
                                                className="form-select form-select-sm"
                                                style={{ width: 'auto', minWidth: '120px' }}
                                                value={sortBy}
                                                onChange={(e) => {
                                                    setSortBy(e.target.value);
                                                    setCurrentPage(1);
                                                }}
                                            >
                                                <option value="appointment_date">Date</option>
                                                <option value="name">Name</option>
                                                <option value="email">Email</option>
                                            </select>
                                            <button
                                                className="btn btn-sm btn-outline-dark px-2"
                                                onClick={() => {
                                                    setSortOrder(prev => prev === "ASC" ? "DESC" : "ASC");
                                                }}
                                                title={`Sort ${sortOrder === "ASC" ? "Descending" : "Ascending"}`}
                                            >
                                                {sortOrder === "ASC" ? "↑" : "↓"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="col-12 col-md-4 d-flex justify-content-end align-items-center">
                                        <div className="d-flex align-items-center gap-2">
                                            <small className="text-black fw-bold d-none d-md-inline">Show:</small>
                                            <select
                                                className="form-select form-select-sm"
                                                style={{ width: 'auto', minWidth: '70px' }}
                                                value={rowsPerPage}
                                                onChange={(e) => {
                                                    setRowsPerPage(parseInt(e.target.value));
                                                    setCurrentPage(1);
                                                }}
                                            >
                                                <option value={6}>6</option>
                                                <option value={10}>10</option>
                                                <option value={25}>25</option>
                                                <option value={50}>50</option>
                                            </select>
                                            <small className="text-black d-none d-md-inline">per page</small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="max-w-7xl mx-auto">
                                <div className=" bg-white relative overflow-hidden">

                                    {loading && (
                                        <div className="text-center py-3">
                                            <div className="spinner-border text-primary" role="status">
                                                <span className="visually-hidden">Loading...</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="table-responsive">
                                        <table className="text-center align-middle w-100">
                                            <thead>
                                                <tr className="text-black">
                                                    <th className="text-black">Date</th>
                                                    <th className="text-black">Time</th>
                                                    <th className="text-black">Name</th>
                                                    <th className="text-black">Status</th>
                                                    <th className="text-black">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody
                                                className="bg-white"
                                                style={{
                                                    color: "rgba(0,0,0,0.7)",
                                                    boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
                                                }}
                                            >
                                                {data.map((item, index) => (
                                                    <tr key={item.id || index} className="border-bottom text-sm ">
                                                        <td className="border-top-0">
                                                            {formatDate(item.appointment_date)}
                                                        </td>
                                                        <td className="border-top-0">{convertTo12h(item.appointment_time)} {getTzAbbr(item.timezone)}</td>
                                                        <td className="border-top-0">{item.displayName}</td>
                                                        <td className="border-top-0">
                                                            <span className={`px-2 py-1 rounded text-xs font-medium ${item.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                                item.status === 'booked' ? 'bg-blue-100 text-blue-800' :
                                                                    item.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                                        item.status === 'expired' ? 'bg-gray-100 text-gray-800' :
                                                                            'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {getDisplayStatus(item.status)}
                                                            </span>
                                                        </td>
                                                        <td className="border-top-0">
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedSlot(item);
                                                                    setAppointmentDate(item.appointment_date);
                                                                    setAppointmentTime(item.appointment_time.slice(0, 5));
                                                                    setCancelReason('');
                                                                    setNotes('');
                                                                    setFile(null);
                                                                    setShowDetailsModal(true);
                                                                }}
                                                                style={{ fontSize: "13px" }}
                                                                className='px-4 py-1 rounded-2 bg-[#D9D9D966] border hover:bg-gray-200'
                                                            >
                                                                View
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}

                                                {!loading && [...Array(emptyRows)].map((_, index) => (
                                                    <tr key={`empty-${index}`}>
                                                        <td colSpan={5} className="text-muted py-2.5">
                                                            —
                                                        </td>
                                                    </tr>
                                                ))}

                                                {!loading && data.length === 0 && (
                                                    <tr>
                                                        <td colSpan={5} className="text-muted py-4">
                                                            {search ? 'No appointments found matching your search.' : 'No appointments found.'}
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="d-flex justify-content-between align-items-center px-3 pb-3  ">
                                        <button
                                            onClick={() =>
                                                setCurrentPage((prev) => Math.max(prev - 1, 1))
                                            }
                                            className="btn btn-outline-primary w-7 h-7 p-0"
                                            disabled={currentPage === 1 || loading}
                                        >
                                            <FontAwesomeIcon icon={faChevronLeft} />
                                        </button>
                                        <span style={{ color: "rgba(0,0,0,0.7)", fontSize: "13px" }}>
                                            Page {currentPage} of {totalPages || 1}
                                            {data.length > 0 && (
                                                <small className="ms-2 d-none d-md-inline">
                                                    (Showing {data.length} of {rowsPerPage} per page)
                                                </small>
                                            )}
                                        </span>
                                        <button
                                            onClick={() =>
                                                setCurrentPage((prev) =>
                                                    prev < totalPages ? prev + 1 : prev
                                                )
                                            }
                                            className="btn btn-outline-primary w-7 h-7 p-0"
                                            disabled={currentPage === totalPages || totalPages === 0 || loading}
                                        >
                                            <FontAwesomeIcon icon={faChevronRight} />
                                        </button>
                                    </div>
                                </div>

                                {showDetailsModal && selectedSlot && (
                                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                                        <div className="bg-white rounded-2xl shadow-xl w-[95%] lg:w-full max-w-5xl p-6 relative max-h-[90vh] overflow-y-auto">

                                            <button
                                                onClick={() => setShowDetailsModal(false)}
                                                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl"
                                            >
                                                ✕
                                            </button>

                                            <p className="text-2xl font-semibold mb-5 text-black">
                                                Appointment Details
                                            </p>

                                            {/* Appointment Details */}
                                            <div className="space-y-3 text-sm ">
                                                <div className="sm:grid grid-cols-2 gap-y-2">
                                                    <p className=' w-full '><strong>User:</strong> {selectedSlot.name} ({selectedSlot.email})</p>
                                                    <p className=' w-full '><strong>Date:</strong> {formatDate(selectedSlot.appointment_date)}</p>
                                                    <p className=' w-full '>
                                                        <strong>Time:</strong> {convertTo12h(selectedSlot.appointment_time)} {getTzAbbr(selectedSlot.timezone)}
                                                    </p>
                                                    <p className=' w-full '>
                                                        <strong>Category:</strong> {selectedSlot.category.charAt(0).toUpperCase() + selectedSlot.category.slice(1)}
                                                    </p>
                                                    <p className="col-span-2">
                                                        <strong>Meeting Link:</strong>{" "}
                                                        {shouldShowMeetingLink(selectedSlot) ? (
                                                            <a
                                                                href={selectedSlot.meeting_link}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-blue-600 underline"
                                                            >
                                                                {selectedSlot.meeting_link}
                                                            </a>
                                                        ) : (
                                                            <span className="text-gray-500">
                                                                {selectedSlot.status === 'available' ? 'Link will be enabled after booking and 10 minutes before appointment' :
                                                                    selectedSlot.status === 'expired' ? 'Not available - appointment expired' :
                                                                        'Link will be enabled 10 minutes before the appointment'}
                                                            </span>
                                                        )}
                                                    </p>
                                                    <p><strong>Status:</strong> {getDisplayStatus(selectedSlot.status)}</p>

                                                    {selectedSlot.status === "cancelled" && selectedSlot.cancel_reason && (
                                                        <p><strong>Cancel Reason:</strong> {selectedSlot.cancel_reason}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <hr className="my-6" />

                                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 '>
                                                <div>
                                                    {/* Edit Appointment Form - Only show if can edit */}
                                                    {canEditAppointment(selectedSlot) && (
                                                        <form onSubmit={handleEditAppointment} className=" space-y-4">
                                                            <h4 className="font-medium text-lg">Edit Appointment</h4>
                                                            <div>
                                                                <label className="block text-sm font-medium mb-1">New Date</label>
                                                                <input
                                                                    type="date"
                                                                    style={{ fontSize: "14px" }}
                                                                    className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
                                                                    value={appointmentDate}
                                                                    min={minDateForPicker}
                                                                    onChange={(e) => setAppointmentDate(e.target.value)}
                                                                    required
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-sm font-medium mb-1">New Time</label>
                                                                <select
                                                                    style={{ fontSize: "14px" }}
                                                                    className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
                                                                    value={appointmentTime}
                                                                    onChange={(e) => setAppointmentTime(e.target.value)}
                                                                    required
                                                                >
                                                                    <option value="" disabled>Select a time</option>
                                                                    {timeOptions.map(({ label, value }) => (
                                                                        <option key={value} value={value}>{label}</option>
                                                                    ))}
                                                                </select>
                                                            </div>
                                                            <div className=' d-flex flex-md-row flex-column items-center gap-3 '>
                                                                <button
                                                                    type="submit"
                                                                    style={{ fontSize: "14px" }}
                                                                    className="w-full font-semibold bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-2 py-1.5 rounded-3 hover:opacity-90"
                                                                >
                                                                    Update Appointment
                                                                </button>
                                                                {/* Mark Completed - Only show if can mark completed */}
                                                                {canMarkCompleted(selectedSlot) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={handleMarkCompleted}
                                                                        style={{ fontSize: "14px" }}
                                                                        className=" w-full bg-gradient-to-r from-[#0C4E91] via-[#48B0E4] to-[#EE3239] text-white px-2 py-1.5 rounded-3 "
                                                                    >
                                                                        Mark as Completed
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </form>
                                                    )}

                                                    {/* Show message if appointment cannot be edited */}
                                                    {!canEditAppointment(selectedSlot) && selectedSlot.status !== 'expired' && (
                                                        <div className="text-sm text-gray-600 p-4 bg-gray-50 rounded-lg">
                                                            <p>This appointment cannot be edited because it has already {isAppointmentPassed(selectedSlot.appointment_date, selectedSlot.appointment_time) ? 'passed' : 'been processed'}.</p>
                                                        </div>
                                                    )}
                                                </div>

                                                <div>
                                                    {/* Cancel/Delete Appointment - Only show if can cancel */}
                                                    {canCancelAppointment(selectedSlot) && (
                                                        <div className="mt-4">
                                                            <h4 className="font-medium text-lg mb-2">Cancel Appointment</h4>
                                                            <label className="block text-sm font-medium mb-1">Cancel Reason</label>
                                                            <input
                                                                type="text"
                                                                style={{ fontSize: "14px" }}
                                                                className="w-full border border-black/60 focus:outline-none rounded-3 px-3 py-1.5 "
                                                                value={cancelReason}
                                                                onChange={(e) => setCancelReason(e.target.value)}
                                                                placeholder="Enter cancellation reason"
                                                            />
                                                            <div className='d-flex flex-md-row flex-column gap-3 mt-3'>
                                                                <div className=' bg-gradient-to-r from-[#0C4E91] via-[#48B0E4] to-[#EE3239] rounded-3 p-[1.5px] w-full '>
                                                                    <button
                                                                        onClick={handleCancelAppointment}
                                                                        style={{ fontSize: "14px" }}
                                                                        className=" bg-white w-full text-black px-3 py-1.5 rounded-3 hover:bg-gray-50"
                                                                    >
                                                                        Cancel Appointment
                                                                    </button>
                                                                </div>
                                                                <button
                                                                    onClick={handleDeleteAppointment}
                                                                    style={{ fontSize: "14px" }}
                                                                    className=" w-full text-white bg-gradient-to-r from-[#48AFE3] via-[#0A4E92] to-[#EE3238] px-3 py-1.5 rounded-3 hover:opacity-90"
                                                                >
                                                                    Delete Appointment
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Report Section - Only show if can upload report */}
                                            {canUploadReport(selectedSlot) && (
                                                <div className="mt-6">
                                                    <hr className="mb-4" />
                                                    <h4 className="font-medium text-lg mb-4">Consultation Report</h4>

                                                    {report ? (
                                                        <div className="border p-4 rounded-lg bg-gray-50">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                <div>
                                                                    <p><strong>Report File:</strong></p>
                                                                    <div className="flex gap-3 mt-1">
                                                                        <button
                                                                            onClick={() => handleViewReport(report)}
                                                                            className="text-blue-600 underline hover:text-blue-800"
                                                                        >
                                                                            View Report
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDownload(report.file_id, report.file_name)}
                                                                            className="text-blue-600 underline hover:text-blue-800"
                                                                        >
                                                                            Download
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <p><strong>Upload Date:</strong> {new Date(report.uploaded_at).toLocaleDateString()}</p>
                                                                </div>
                                                            </div>

                                                            <div className="mt-3">
                                                                <p><strong>Report Notes:</strong></p>
                                                                <p className="text-gray-700 mt-1">{report.notes || 'No notes provided'}</p>
                                                            </div>

                                                            <div className="flex gap-4 mt-3 text-sm">
                                                                <p>
                                                                    <strong>Visible to User:</strong>
                                                                    <span className={`ml-2 px-2 py-1 rounded ${report.visible ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                        {report.visible ? "Yes" : "No"}
                                                                    </span>
                                                                </p>
                                                                <p>
                                                                    <strong>User Notified:</strong>
                                                                    <span className={`ml-2 px-2 py-1 rounded ${report.notify === 'yes' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                        {report.notify === 'yes' ? "Yes" : "No"}
                                                                    </span>
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            {/* Upload Section */}
                                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-4">
                                                                <div className="flex flex-col items-center">
                                                                    <div className="text-4xl mb-2">☁️</div>
                                                                    <p className="text-gray-700 font-medium">
                                                                        Choose a file or drag & drop it here
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 mt-1">
                                                                        JPEG, PNG, PDF, and MP4 formats, up to 10MB
                                                                    </p>
                                                                    <label className="mt-3">
                                                                        <input
                                                                            type="file"
                                                                            className="hidden"
                                                                            onChange={(e) => setFile(e.target.files[0])}
                                                                            accept=".jpg,.jpeg,.png,.pdf,.mp4"
                                                                        />
                                                                        <span className="cursor-pointer bg-gray-200 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300 transition-colors">
                                                                            Browse File
                                                                        </span>
                                                                    </label>
                                                                </div>
                                                            </div>

                                                            {file && (
                                                                <div className="my-3 text-sm text-gray-700 bg-blue-50 p-3 rounded">
                                                                    <span className="font-medium">Selected:</span> {file.name}
                                                                    <button
                                                                        onClick={() => setFile(null)}
                                                                        className="ml-2 text-red-600 hover:text-red-800"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            )}

                                                            {/* Report Notes */}
                                                            <div className="mb-4">
                                                                <label className="block text-sm font-medium mb-1">Report Notes</label>
                                                                <textarea
                                                                    value={notes}
                                                                    onChange={(e) => setNotes(e.target.value)}
                                                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                    rows={4}
                                                                    placeholder="Add notes about the consultation, diagnosis, recommendations, etc."
                                                                />
                                                            </div>

                                                            {/* Switches */}
                                                            <div className="flex flex-col lg:flex-row items-center justify-between gap-3 mb-6">
                                                                <div className="flex items-center gap-2 text-sm font-medium">
                                                                    Visible to User
                                                                    <label className="switch">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={visible}
                                                                            onChange={(e) => setVisible(e.target.checked)}
                                                                        />
                                                                        <span className="slider round"></span>
                                                                    </label>
                                                                </div>
                                                                <div className="flex items-center gap-2 text-sm font-medium">
                                                                    Notify User
                                                                    <label className="switch">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={notify}
                                                                            onChange={(e) => setNotify(e.target.checked)}
                                                                        />
                                                                        <span className="slider round"></span>
                                                                    </label>
                                                                </div>
                                                            </div>

                                                            {/* Upload Button */}
                                                            <button
                                                                onClick={handleUpload}
                                                                disabled={!file}
                                                                className={`w-full px-6 py-2 rounded-md font-medium transition-all ${file
                                                                    ? 'bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white hover:opacity-90'
                                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                                    }`}
                                                            >
                                                                Upload Report
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            {/* Information section for expired appointments */}
                                            {selectedSlot.status === 'expired' && (
                                                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                                                    <div className="flex items-start gap-2">
                                                        <div className="text-gray-500 mt-1">ℹ️</div>
                                                        <div>
                                                            <p className="font-medium text-gray-700">Expired Appointment</p>
                                                            <p className="text-sm text-gray-600 mt-1">
                                                                This appointment slot was not booked by any user and has passed its scheduled time.
                                                                No consultation took place, so no report can be uploaded.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>
                {`
                .switch {
                position: relative;
                display: inline-block;
                width: 50px;
                height: 25px;
                }

                .switch input { 
                  opacity: 0;
                  width: 0;
                  height: 0;
                }

                .slider {
                  position: absolute;
                  cursor: pointer;
                  top: 0;
                  left: 0;
                  right: 0;
                  bottom: 0;
                  background-color: #ccc;
                  -webkit-transition: .4s;
                  transition: .4s;
                }

                .slider:before {
                  position: absolute;
                  content: "";
                  height: 16px;
                  width: 16px;
                  left: 4px;
                  bottom: 4px;
                  background-color: white;
                  -webkit-transition: .4s;
                  transition: .4s;
                }

                input:checked + .slider {
                  background-color: #2196F3;
                }

                input:focus + .slider {
                  box-shadow: 0 0 1px #2196F3;
                }

                input:checked + .slider:before {
                  -webkit-transform: translateX(26px);
                  -ms-transform: translateX(26px);
                  transform: translateX(26px);
                }

                .slider.round {
                  border-radius: 34px;
                }

                .slider.round:before {
                  border-radius: 50%;
                }
                `}
            </style>
        </div>
    );
}