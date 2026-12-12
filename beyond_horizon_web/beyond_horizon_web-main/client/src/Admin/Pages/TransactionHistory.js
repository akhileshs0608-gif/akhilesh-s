// import React, { useState } from "react";
// import {
//   faChevronDown,
//   faCalendarAlt,
//   faEdit,
//   faShare,
//   faFilter,
//   faChevronLeft,
//   faChevronRight,
// } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import Header from "../Layout/Header";
// import SideBar from "../Layout/Sidebar";

// const TransactionHistory = () => {
//   const [selectedTransactions, setSelectedTransactions] = useState([]);
//   const [dateFilter, setDateFilter] = useState("Last 7 Days");
//   const [dateRange, setDateRange] = useState("15 Mar-22 Mar");
//   const [showFilters, setShowFilters] = useState(false);

//   const transactions = [
//     {
//       id: 1,
//       date: "28 Jul 2025",
//       transactionId: "TXN123456",
//       userName: "Jenifer Leo",
//       amount: "₹1,000.00",
//       type: "Credit",
//       status: "Success",
//     },
//     {
//       id: 2,
//       date: "26 Jul 2025",
//       transactionId: "TXN123457",
//       userName: "Rohan Mehta",
//       amount: "₹500.00",
//       type: "Debit",
//       status: "Failed",
//     },
//     {
//       id: 3,
//       date: "26 Jul 2025",
//       transactionId: "TXN123457",
//       userName: "Rohan Mehta",
//       amount: "₹500.00",
//       type: "Debit",
//       status: "Failed",
//     },
//     {
//       id: 4,
//       date: "26 Jul 2025",
//       transactionId: "TXN123457",
//       userName: "Rohan Mehta",
//       amount: "₹500.00",
//       type: "Debit",
//       status: "Failed",
//     },
//   ];

//   const [currentPage, setCurrentPage] = useState(1);
//   const rowsPerPage = 6;

//   const totalPages = Math.ceil(transactions.length / rowsPerPage);
//   const startIndex = (currentPage - 1) * rowsPerPage;
//   const currentData = transactions.slice(startIndex, startIndex + rowsPerPage);

//   const emptyRows = rowsPerPage - currentData.length;

//   const handlePrev = () => {
//     if (currentPage > 1) setCurrentPage(currentPage - 1);
//   };

//   const handleNext = () => {
//     if (currentPage < totalPages) setCurrentPage(currentPage + 1);
//   };

//   const handleSelectTransaction = (transactionId) => {
//     setSelectedTransactions((prev) =>
//       prev.includes(transactionId)
//         ? prev.filter((id) => id !== transactionId)
//         : [...prev, transactionId]
//     );
//   };

//   const handleSelectAll = () => {
//     if (selectedTransactions.length === transactions.length) {
//       setSelectedTransactions([]);
//     } else {
//       setSelectedTransactions(transactions.map((t) => t.id));
//     }
//   };

//   const handleViewTransaction = (transaction) => {
//     alert(`Viewing details for transaction ${transaction.transactionId}`);
//   };

//   const getStatusColor = (status) => {
//     return status === "Success"
//       ? "text-green-600 bg-green-50"
//       : "text-red-600 bg-red-50";
//   };

//   const getTypeColor = (type) => {
//     return type === "Credit" ? "text-green-700" : "text-orange-600";
//   };

//   return (
//     <div className="d-flex flex-column vh-100">
//       <Header />
//       <div className="d-lg-flex view-content">
//         <SideBar />
//         <div className="w-full min-h-screen overflow-y-auto bg-[#edf3ff] p-6 text-black">
//           <div className="max-w-7xl mx-auto">
//             <div className="mb-8">
//               <p className="text-xl font-semibold mb-6">Transaction History</p>

//               <div className="flex flex-wrap items-center gap-4 mb-6 text-black ">
//                 <div className="relative text-sm">
//                   <button className="flex items-center gap-2 px-4 py-1.5 bg-white  rounded-lg  hover:bg-gray-50 transition-colors">
//                     <span>{dateFilter}</span>
//                     <FontAwesomeIcon icon={faChevronDown} className="w-4 h-4" />
//                   </button>
//                 </div>

//                 <div className="relative text-sm">
//                   <button className="flex items-center gap-2 px-4 py-1.5 bg-white  rounded-lg  hover:bg-gray-50 transition-colors">
//                     <FontAwesomeIcon icon={faCalendarAlt} className="w-4 h-4" />
//                     <span>{dateRange}</span>
//                     <FontAwesomeIcon icon={faChevronDown} className="w-4 h-4" />
//                   </button>
//                 </div>

//                 <button className="flex items-center text-sm gap-2  ">
//                   <FontAwesomeIcon icon={faEdit} className="w-4 h-4" />
//                   <span>Edit</span>
//                 </button>

//                 <button className="flex items-center text-sm gap-2   ">
//                   <FontAwesomeIcon icon={faShare} className="w-4 h-4" />
//                   <span>Share</span>
//                 </button>

//                 <button
//                   onClick={() => setShowFilters(!showFilters)}
//                   className="flex items-center gap-2 "
//                 >
//                   <FontAwesomeIcon icon={faFilter} className="w-4 h-4" />
//                   <span>Filter</span>
//                 </button>
//               </div>
//             </div>

//             <div
//               style={{
//                 background:
//                   "radial-gradient(143.43% 143.43% at -5.12% -15.4%, rgba(72, 176, 228, 0.9) 0%, rgba(12, 78, 145, 0.9) 54.62%, rgba(238, 50, 57, 0.9) 100%)",
//               }}
//               className="rounded-3xl p-3 shadow-2xl relative overflow-hidden"
//             >
//               <div className="table-responsive">
//                 <table className=" text-center align-middle">
//                   <thead>
//                     <tr className="text-white">
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Date
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Transaction ID
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         User Name
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Amount
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Type
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Status
//                       </th>
//                       <th className="text-black border-top-0 border-bottom-0">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>

//                   <tbody
//                     className="bg-white"
//                     style={{
//                       color: "rgba(0,0,0,0.7)",
//                       boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
//                     }}
//                   >
//                     {transactions.map((transaction, index) => (
//                       <tr key={transaction.id} className="">
//                         <td colSpan="8" className="p-0">
//                           <div>
//                             <table className="w-full">
//                               <tbody>
//                                 <tr>
//                                   <td className="border-top-0">
//                                     <input
//                                       type="checkbox"
//                                       checked={selectedTransactions.includes(
//                                         transaction.id
//                                       )}
//                                       onChange={() =>
//                                         handleSelectTransaction(transaction.id)
//                                       }
//                                       className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
//                                     />
//                                   </td>
//                                   <td className="border-top-0">
//                                     {transaction.date}
//                                   </td>
//                                   <td className="border-top-0">
//                                     {transaction.transactionId}
//                                   </td>
//                                   <td className="border-top-0">
//                                     {transaction.userName}
//                                   </td>
//                                   <td className="border-top-0">
//                                     {transaction.amount}
//                                   </td>
//                                   <td className="border-top-0">
//                                     <span
//                                       className={`font-medium ${getTypeColor(
//                                         transaction.type
//                                       )}`}
//                                     >
//                                       {transaction.type}
//                                     </span>
//                                   </td>
//                                   <td className="border-top-0">
//                                     <span
//                                       className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
//                                         transaction.status
//                                       )}`}
//                                     >
//                                       {transaction.status}
//                                     </span>
//                                   </td>
//                                   <td className="border-top-0">
//                                     <button
//                                       onClick={() =>
//                                         handleViewTransaction(transaction)
//                                       }
//                                       className="text-blue-600 hover:text-blue-800 font-medium underline transition-colors duration-200"
//                                     >
//                                       View
//                                     </button>
//                                   </td>
//                                 </tr>
//                               </tbody>
//                             </table>
//                           </div>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>

//                 <div className="d-flex justify-content-between align-items-center">
//                   <button
//                     onClick={handlePrev}
//                     className="btn btn-outline-primary"
//                     disabled={currentPage === 1}
//                   >
//                     <FontAwesomeIcon icon={faChevronLeft} />
//                   </button>
//                   <span style={{ color: "rgba(0,0,0,0.7)" }}>
//                     Page {currentPage} of {totalPages || 1}
//                   </span>
//                   <button
//                     onClick={handleNext}
//                     className="btn btn-outline-primary"
//                     disabled={currentPage === totalPages || totalPages === 0}
//                   >
//                     <FontAwesomeIcon icon={faChevronRight} />
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TransactionHistory;




// import React, { useState, useEffect } from "react";
// import {
//   ChevronDown,
//   Calendar,
//   Edit3,
//   Share2,
//   Filter,
//   ChevronLeft,
//   ChevronRight,
//   Eye,
//   Download,
//   RefreshCw,
//   Search,
//   X,
//   Check,
//   AlertCircle
// } from "lucide-react";
// import { SERVER_URL } from "../../config/config";
// import axios from "axios";

// const TransactionHistory = () => {
//   const [transactions, setTransactions] = useState([]);
//   const [selectedTransactions, setSelectedTransactions] = useState([]);
//   const [dateFilter, setDateFilter] = useState("Last 7 Days");
//   const [dateRange, setDateRange] = useState("15 Mar - 22 Mar");
//   const [showFilters, setShowFilters] = useState(false);
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [showExportMenu, setShowExportMenu] = useState(false);

//   const [statusFilter, setStatusFilter] = useState("All");
//   const [providerFilter, setProviderFilter] = useState("All");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [searchQuery, setSearchQuery] = useState("");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const rowsPerPage = 6;

//   // Mock data for demonstration
//   const mockTransactions = [
//     {
//       id: 1,
//       payment_intent_id: "pi_3M9K2hJ2XvKyuGI91234567",
//       amount: 125.50,
//       currency: "USD",
//       status: "succeeded",
//       provider: "Stripe",
//       created_at: "2024-01-15T10:30:00Z"
//     },
//     {
//       id: 2,
//       payment_intent_id: "mp_5N8L3kK3YwLzvHJ87654321",
//       amount: 89.99,
//       currency: "EUR",
//       status: "completed",
//       provider: "MoonPay",
//       created_at: "2024-01-14T15:45:00Z"
//     },
//     {
//       id: 3,
//       payment_intent_id: "wt_7P6M5nM5ZxMawIK98765432",
//       amount: 234.75,
//       currency: "USD",
//       status: "failed",
//       provider: "Wallet",
//       created_at: "2024-01-13T09:15:00Z"
//     },
//     {
//       id: 4,
//       payment_intent_id: "pi_4N0L3iL4XwLyuHJ98876543",
//       amount: 567.80,
//       currency: "GBP",
//       status: "succeeded",
//       provider: "Stripe",
//       created_at: "2024-01-12T14:20:00Z"
//     },
//     {
//       id: 5,
//       payment_intent_id: "mp_6O9M4jM5YxMzvIJ09987654",
//       amount: 45.25,
//       currency: "USD",
//       status: "completed",
//       provider: "MoonPay",
//       created_at: "2024-01-11T11:10:00Z"
//     }
//   ];

//   useEffect(() => {
//     fetchTransactions(currentPage);
//   }, [currentPage, statusFilter, providerFilter, startDate, endDate, searchQuery]);

//   const fetchTransactions = async (page) => {
//     setLoading(true);
//     try {
//       // Simulate API call with mock data
//       await new Promise(resolve => setTimeout(resolve, 500));

//       let query = `${SERVER_URL}/api/admin/transactions`;
//       const res = await axios.get(query);

//       let filteredData = res.data.data ?? [];

//       // Apply filters
//       if (statusFilter !== "All") {
//         filteredData = filteredData.filter(t => t.status === statusFilter);
//       }

//       if (providerFilter !== "All") {
//         filteredData = filteredData.filter(t => t.provider === providerFilter);
//       }

//       if (searchQuery) {
//         filteredData = filteredData.filter(t =>
//           t.payment_intent_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
//           t.provider.toLowerCase().includes(searchQuery.toLowerCase())
//         );
//       }

//       setTransactions(filteredData);
//       setTotalPages(Math.ceil(filteredData.length / rowsPerPage));
//       setTotalRecords(filteredData.length);
//     } catch (err) {
//       console.error("Error fetching transactions:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePrev = () => {
//     if (currentPage > 1) setCurrentPage(currentPage - 1);
//   };

//   const handleNext = () => {
//     if (currentPage < totalPages) setCurrentPage(currentPage + 1);
//   };

//   const handleSelectTransaction = (transactionId) => {
//     setSelectedTransactions((prev) =>
//       prev.includes(transactionId)
//         ? prev.filter((id) => id !== transactionId)
//         : [...prev, transactionId]
//     );
//   };

//   const handleSelectAll = () => {
//     if (selectedTransactions.length === transactions.length) {
//       setSelectedTransactions([]);
//     } else {
//       setSelectedTransactions(transactions.map((t) => t.id));
//     }
//   };

//   const handleViewTransaction = (transaction) => {
//     alert(`Viewing details for transaction ${transaction.payment_intent_id}`);
//   };

//   const handleExport = (format) => {
//     alert(`Exporting ${selectedTransactions.length || transactions.length} transactions as ${format}`);
//     setShowExportMenu(false);
//   };

//   const clearFilters = () => {
//     setStatusFilter("All");
//     setProviderFilter("All");
//     setStartDate("");
//     setEndDate("");
//     setSearchQuery("");
//   };

//   const getStatusColor = (status) => {
//     switch (status.toLowerCase()) {
//       case "succeeded":
//       case "completed":
//         return "text-green-700 bg-green-100 border-green-200";
//       case "failed":
//         return "text-red-700 bg-red-100 border-red-200";
//       case "pending":
//         return "text-yellow-700 bg-yellow-100 border-yellow-200";
//       default:
//         return "text-gray-700 bg-gray-100 border-gray-200";
//     }
//   };

//   const getProviderColor = (provider) => {
//     switch (provider) {
//       case "Stripe":
//         return "text-purple-700 bg-purple-100";
//       case "MoonPay":
//         return "text-blue-700 bg-blue-100";
//       case "Wallet":
//         return "text-orange-700 bg-orange-100";
//       default:
//         return "text-gray-700 bg-gray-100";
//     }
//   };

//   const dateFilterOptions = ["Last 7 Days", "Last 30 Days", "Last 3 Months", "Last 6 Months", "Custom Range"];

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
//       <div className="max-w-7xl mx-auto p-6">
//         {/* Header */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between mb-6">
//             <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>
//             <button
//               onClick={() => fetchTransactions(currentPage)}
//               className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//               disabled={loading}
//             >
//               <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
//               Refresh
//             </button>
//           </div>

//           {/* Stats Cards */}
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
//             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
//               <div className="text-2xl font-bold text-gray-900">{totalRecords}</div>
//               <div className="text-sm text-gray-600">Total Transactions</div>
//             </div>
//             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
//               <div className="text-2xl font-bold text-green-600">
//                 {transactions.filter(t => t.status === 'succeeded' || t.status === 'completed').length}
//               </div>
//               <div className="text-sm text-gray-600">Successful</div>
//             </div>
//             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
//               <div className="text-2xl font-bold text-red-600">
//                 {transactions.filter(t => t.status === 'failed').length}
//               </div>
//               <div className="text-sm text-gray-600">Failed</div>
//             </div>
//             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
//               <div className="text-2xl font-bold text-blue-600">
//                 ${transactions.reduce((sum, t) => sum + (t.status !== 'failed' ? t.amount : 0), 0).toFixed(2)}
//               </div>
//               <div className="text-sm text-gray-600">Total Volume</div>
//             </div>
//           </div>

//           {/* Toolbar */}
//           <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
//             <div className="flex flex-wrap items-center gap-4 mb-4">
//               {/* Search */}
//               <div className="relative flex-1 min-w-64">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//                 <input
//                   type="text"
//                   placeholder="Search transactions..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                 />
//               </div>

//               {/* Date Filter */}
//               <div className="relative">
//                 <button
//                   onClick={() => setShowDatePicker(!showDatePicker)}
//                   className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
//                 >
//                   <Calendar className="w-4 h-4" />
//                   <span>{dateFilter}</span>
//                   <ChevronDown className="w-4 h-4" />
//                 </button>

//                 {showDatePicker && (
//                   <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-48">
//                     {dateFilterOptions.map((option) => (
//                       <button
//                         key={option}
//                         onClick={() => {
//                           setDateFilter(option);
//                           setShowDatePicker(false);
//                         }}
//                         className="w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
//                       >
//                         {option}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {/* Filter Button */}
//               <button
//                 onClick={() => setShowFilters(!showFilters)}
//                 className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${showFilters ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-gray-50 border-gray-300 hover:bg-gray-100'
//                   }`}
//               >
//                 <Filter className="w-4 h-4" />
//                 <span>Filters</span>
//                 {(statusFilter !== "All" || providerFilter !== "All" || startDate || endDate) && (
//                   <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
//                     {[statusFilter !== "All" ? 1 : 0, providerFilter !== "All" ? 1 : 0, startDate && endDate ? 1 : 0].reduce((a, b) => a + b, 0)}
//                   </span>
//                 )}
//               </button>

//               {/* Export Menu */}
//               <div className="relative">
//                 <button
//                   onClick={() => setShowExportMenu(!showExportMenu)}
//                   className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//                 >
//                   <Download className="w-4 h-4" />
//                   <span>Export</span>
//                   <ChevronDown className="w-4 h-4" />
//                 </button>

//                 {showExportMenu && (
//                   <div className="absolute top-full right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-32">
//                     <button
//                       onClick={() => handleExport('CSV')}
//                       className="w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg"
//                     >
//                       Export CSV
//                     </button>
//                     <button
//                       onClick={() => handleExport('Excel')}
//                       className="w-full text-left px-4 py-2 hover:bg-gray-50"
//                     >
//                       Export Excel
//                     </button>
//                     <button
//                       onClick={() => handleExport('PDF')}
//                       className="w-full text-left px-4 py-2 hover:bg-gray-50 last:rounded-b-lg"
//                     >
//                       Export PDF
//                     </button>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* Advanced Filters */}
//             {showFilters && (
//               <div className="border-t border-gray-200 pt-4">
//                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
//                     <select
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       value={statusFilter}
//                       onChange={(e) => setStatusFilter(e.target.value)}
//                     >
//                       <option value="All">All Statuses</option>
//                       <option value="succeeded">Succeeded</option>
//                       <option value="completed">Completed</option>
//                       <option value="failed">Failed</option>
//                       <option value="pending">Pending</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
//                     <select
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       value={providerFilter}
//                       onChange={(e) => setProviderFilter(e.target.value)}
//                     >
//                       <option value="All">All Providers</option>
//                       <option value="Stripe">Stripe</option>
//                       <option value="Wallet">Wallet</option>
//                       <option value="MoonPay">MoonPay</option>
//                     </select>
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
//                     <input
//                       type="date"
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       value={startDate}
//                       onChange={(e) => setStartDate(e.target.value)}
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
//                     <input
//                       type="date"
//                       className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                       value={endDate}
//                       onChange={(e) => setEndDate(e.target.value)}
//                     />
//                   </div>
//                 </div>

//                 <div className="flex gap-2">
//                   <button
//                     onClick={() => fetchTransactions(1)}
//                     className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//                   >
//                     <Check className="w-4 h-4" />
//                     Apply Filters
//                   </button>
//                   <button
//                     onClick={clearFilters}
//                     className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
//                   >
//                     <X className="w-4 h-4" />
//                     Clear All
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Table */}
//         <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//           {/* Selection Bar */}
//           {selectedTransactions.length > 0 && (
//             <div className="bg-blue-50 border-b border-blue-200 px-6 py-3 flex items-center justify-between">
//               <span className="text-blue-700 font-medium">
//                 {selectedTransactions.length} transaction{selectedTransactions.length > 1 ? 's' : ''} selected
//               </span>
//               <div className="flex gap-2">
//                 <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
//                   Bulk Export
//                 </button>
//                 <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
//                   Mark as Reviewed
//                 </button>
//               </div>
//             </div>
//           )}

//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50 border-b border-gray-200">
//                 <tr>
//                   <th className="text-left py-4 px-6">
//                     <input
//                       type="checkbox"
//                       checked={selectedTransactions.length === transactions.length && transactions.length > 0}
//                       onChange={handleSelectAll}
//                       className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
//                     />
//                   </th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Date</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Transaction ID</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Amount</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Currency</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Provider</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Status</th>
//                   <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Actions</th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-gray-200">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="8" className="text-center py-12">
//                       <div className="flex items-center justify-center gap-3 text-gray-500">
//                         <RefreshCw className="w-5 h-5 animate-spin" />
//                         Loading transactions...
//                       </div>
//                     </td>
//                   </tr>
//                 ) : transactions.length === 0 ? (
//                   <tr>
//                     <td colSpan="8" className="text-center py-12">
//                       <div className="flex flex-col items-center gap-3 text-gray-500">
//                         <AlertCircle className="w-8 h-8" />
//                         <div>
//                           <div className="font-medium">No transactions found</div>
//                           <div className="text-sm">Try adjusting your filters or search query</div>
//                         </div>
//                       </div>
//                     </td>
//                   </tr>
//                 ) : (
//                   transactions.map((transaction) => (
//                     <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
//                       <td className="py-4 px-6">
//                         <input
//                           type="checkbox"
//                           checked={selectedTransactions.includes(transaction.id)}
//                           onChange={() => handleSelectTransaction(transaction.id)}
//                           className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
//                         />
//                       </td>
//                       <td className="py-4 px-6 text-sm text-gray-900">
//                         {new Date(transaction.created_at).toLocaleDateString()}
//                       </td>
//                       <td className="py-4 px-6">
//                         <div className="font-mono text-sm text-gray-900 break-all">
//                           {transaction.payment_intent_id}
//                         </div>
//                       </td>
//                       <td className="py-4 px-6">
//                         <div className="font-semibold text-gray-900">
//                           ${transaction.amount.toFixed(2)}
//                         </div>
//                       </td>
//                       <td className="py-4 px-6">
//                         <span className="text-sm font-medium text-gray-700">
//                           {transaction.currency.toUpperCase()}
//                         </span>
//                       </td>
//                       <td className="py-4 px-6">
//                         <span className={`px-3 py-1 rounded-full text-sm font-medium ${getProviderColor(transaction.provider)}`}>
//                           {transaction.provider}
//                         </span>
//                       </td>
//                       <td className="py-4 px-6">
//                         <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(transaction.status)}`}>
//                           {transaction.status}
//                         </span>
//                       </td>
//                       <td className="py-4 px-6">
//                         <button
//                           onClick={() => handleViewTransaction(transaction)}
//                           className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium text-sm"
//                         >
//                           <Eye className="w-4 h-4" />
//                           View
//                         </button>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* Pagination */}
//           {!loading && transactions.length > 0 && (
//             <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
//               <div className="text-sm text-gray-700">
//                 Showing {Math.min((currentPage - 1) * rowsPerPage + 1, totalRecords)} to{' '}
//                 {Math.min(currentPage * rowsPerPage, totalRecords)} of {totalRecords} results
//               </div>
//               <div className="flex items-center gap-2">
//                 <button
//                   onClick={handlePrev}
//                   disabled={currentPage === 1}
//                   className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   <ChevronLeft className="w-4 h-4" />
//                   Previous
//                 </button>

//                 <div className="flex items-center gap-1">
//                   {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
//                     const page = i + 1;
//                     return (
//                       <button
//                         key={page}
//                         onClick={() => setCurrentPage(page)}
//                         className={`px-3 py-2 text-sm font-medium rounded-lg ${currentPage === page
//                           ? 'bg-blue-600 text-white'
//                           : 'text-gray-700 hover:bg-gray-100'
//                           }`}
//                       >
//                         {page}
//                       </button>
//                     );
//                   })}
//                 </div>

//                 <button
//                   onClick={handleNext}
//                   disabled={currentPage === totalPages || totalPages === 0}
//                   className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
//                 >
//                   Next
//                   <ChevronRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TransactionHistory;



import React, { useState, useEffect } from "react";
import {
  faChevronDown,
  faCalendarAlt,
  faEdit,
  faShare,
  faFilter,
  faChevronLeft,
  faChevronRight,
  faEye,
  faDownload,
  faSyncAlt,
  faSearch,
  faTimes,
  faCheck,
  faExclamationCircle,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Header from "../Layout/Header";
import SideBar from "../Layout/Sidebar";
import axios from "axios";
import { SERVER_URL } from "../../config/config";

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedTransactions, setSelectedTransactions] = useState([]);
  const [dateFilter, setDateFilter] = useState("Last 7 Days");
  const [dateRange, setDateRange] = useState("15 Mar - 22 Mar");
  const [showFilters, setShowFilters] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [providerFilter, setProviderFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const rowsPerPage = 6;

  const dateFilterOptions = [
    "Last 7 Days",
    "Last 30 Days",
    "Last 3 Months",
    "Last 6 Months",
    "Custom Range",
  ];

  useEffect(() => {
    fetchTransactions(currentPage);
  }, [currentPage, statusFilter, providerFilter, startDate, endDate, searchQuery]);

  const fetchTransactions = async (page) => {
    setLoading(true);
    try {
      const query = `${SERVER_URL}/api/admin/transactions`;
      const res = await axios.get(query);

      let filteredData = res.data.data ?? [];

      // Apply filters
      if (statusFilter !== "All") {
        filteredData = filteredData.filter((t) => t.status === statusFilter);
      }

      if (providerFilter !== "All") {
        filteredData = filteredData.filter((t) => t.provider === providerFilter);
      }

      if (searchQuery) {
        filteredData = filteredData.filter(
          (t) =>
            t.payment_intent_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.provider.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setTransactions(filteredData);
      setTotalPages(Math.ceil(filteredData.length / rowsPerPage));
      setTotalRecords(filteredData.length);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handleSelectTransaction = (transactionId) => {
    setSelectedTransactions((prev) =>
      prev.includes(transactionId)
        ? prev.filter((id) => id !== transactionId)
        : [...prev, transactionId]
    );
  };

  const handleSelectAll = () => {
    if (selectedTransactions.length === transactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(transactions.map((t) => t.id));
    }
  };

  const handleViewTransaction = (transaction) => {
    alert(`Viewing details for transaction ${transaction.payment_intent_id}`);
  };

  const handleExport = (format) => {
    alert(`Exporting ${selectedTransactions.length || transactions.length} transactions as ${format}`);
    setShowExportMenu(false);
  };

  const clearFilters = () => {
    setStatusFilter("All");
    setProviderFilter("All");
    setStartDate("");
    setEndDate("");
    setSearchQuery("");
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "succeeded":
      case "completed":
        return "text-green-600 bg-green-50";
      case "failed":
        return "text-red-600 bg-red-50";
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getProviderColor = (provider) => {
    switch (provider) {
      case "Stripe":
        return "text-purple-700";
      case "MoonPay":
        return "text-blue-700";
      case "Wallet":
        return "text-orange-700";
      default:
        return "text-gray-700";
    }
  };

  return (
    <div className="d-flex flex-column vh-100">
      <Header />
      <div className="d-lg-flex view-content">
        <SideBar />
        <div className='Admin-content'>

        <div className="w-full min-h-screen overflow-y-auto bg-[#edf3ff] p-6 text-black">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <p className="text-xl font-semibold mb-6">Transaction History</p>

              {/* Toolbar */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Search */}
                  <div className="relative flex-1 min-w-64">
                    <FontAwesomeIcon
                      icon={faSearch}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4"
                    />
                    <input
                      type="text"
                      placeholder="Search transactions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  {/* Date Filter */}
                  <div className="relative text-sm">
                    <button
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className="flex items-center gap-2 px-4 py-1.5 bg-white rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <FontAwesomeIcon icon={faCalendarAlt} className="w-4 h-4" />
                      <span>{dateFilter}</span>
                      <FontAwesomeIcon icon={faChevronDown} className="w-4 h-4" />
                    </button>
                    {showDatePicker && (
                      <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-48">
                        {dateFilterOptions.map((option) => (
                          <button
                            key={option}
                            onClick={() => {
                              setDateFilter(option);
                              setShowDatePicker(false);
                            }}
                            className="w-full text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg"
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Filter Button */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center gap-2 px-4 py-1.5 text-sm ${
                      showFilters
                        ? "bg-blue-50 border-blue-300 text-blue-700"
                        : "bg-white border-gray-300 hover:bg-gray-100"
                    } rounded-lg transition-colors`}
                  >
                    <FontAwesomeIcon icon={faFilter} className="w-4 h-4" />
                    <span>Filter</span>
                    {(statusFilter !== "All" || providerFilter !== "All" || startDate || endDate) && (
                      <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                        {[statusFilter !== "All" ? 1 : 0, providerFilter !== "All" ? 1 : 0, startDate && endDate ? 1 : 0].reduce(
                          (a, b) => a + b,
                          0
                        )}
                      </span>
                    )}
                  </button>

                  {/* Export Menu */}
                  <div className="relative text-sm">
                    <div
                      onClick={() => setShowExportMenu(!showExportMenu)}
                      className="cursor-pointer flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white rounded-lg transition-colors"
                    >
                      <FontAwesomeIcon icon={faDownload} className="w-4 h-4" />
                      <span>Export</span>
                      <FontAwesomeIcon icon={faChevronDown} className="w-4 h-4" />
                    </div>
                    {showExportMenu && (
                      <div className="absolute top-full right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 min-w-32">
                        <button
                          onClick={() => handleExport("CSV")}
                          className="w-full hover:bg-black/10 text-left px-4 py-2 hover:bg-gray-50 first:rounded-t-lg"
                        >
                          Export CSV
                        </button>
                        <button
                          onClick={() => handleExport("Excel")}
                          className="w-full hover:bg-black/10 text-left px-4 py-2 hover:bg-gray-50"
                        >
                          Export Excel
                        </button>
                        <button
                          onClick={() => handleExport("PDF")}
                          className="w-full hover:bg-black/10 text-left px-4 py-2 hover:bg-gray-50 last:rounded-b-lg"
                        >
                          Export PDF
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    onClick={() => fetchTransactions(currentPage)}
                    className="cursor-pointer flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white rounded-lg text-sm transition-colors"
                    disabled={loading}
                  >
                    <FontAwesomeIcon
                      icon={faSyncAlt}
                      className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                    />
                    <span>Refresh</span>
                  </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="border-t border-gray-200 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none "
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          <option value="All">All Statuses</option>
                          <option value="succeeded">Succeeded</option>
                          <option value="completed">Completed</option>
                          <option value="failed">Failed</option>
                          <option value="pending">Pending</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Provider</label>
                        <select
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none"
                          value={providerFilter}
                          onChange={(e) => setProviderFilter(e.target.value)}
                        >
                          <option value="All">All Providers</option>
                          <option value="Stripe">Stripe</option>
                          <option value="Wallet">Wallet</option>
                          <option value="MoonPay">MoonPay</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                        <input
                          type="date"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                        <input
                          type="date"
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div
                        onClick={() => fetchTransactions(1)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-sm text-white rounded-lg transition-colors"
                      >
                        <FontAwesomeIcon icon={faCheck} className="w-4 h-4" />
                        Apply Filters
                      </div>
                      <div
                        onClick={clearFilters}
                        className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-[#48AFE3] to-[#0A4E92] rounded-lg transition-colors"
                      >
                        <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
                        Clear All
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-gray-900">{totalRecords}</div>
                <div className="text-sm text-gray-600">Total Transactions</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-green-600">
                  {transactions.filter((t) => t.status === "succeeded" || t.status === "completed").length}
                </div>
                <div className="text-sm text-gray-600">Successful</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-red-600">
                  {transactions.filter((t) => t.status === "failed").length}
                </div>
                <div className="text-sm text-gray-600">Failed</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-blue-600">
                  ${transactions.reduce((sum, t) => sum + (t.status !== "failed" ? t.amount : 0), 0).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Total Volume</div>
              </div>
            </div> */}

            <div
              style={{
                background:
                  "radial-gradient(143.43% 143.43% at -5.12% -15.4%, rgba(72, 176, 228, 0.9) 0%, rgba(12, 78, 145, 0.9) 54.62%, rgba(238, 50, 57, 0.9) 100%)",
              }}
              className="rounded-xl p-3 shadow-2xl relative overflow-hidden"
            >
               <div className="table-responsive overflow-y-auto scroll-smooth custom-scroll">
                <table className="custom-table custom-scroll  text-center align-middle ">
                  <thead>
                    <tr className="text-white">
                      <th className="text-black border-top-0 border-bottom-0">
                        <input
                          type="checkbox"
                          checked={selectedTransactions.length === transactions.length && transactions.length > 0}
                          onChange={handleSelectAll}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                        />
                      </th>
                      <th className="text-white border-top-0 border-bottom-0">Date</th>
                      <th className="text-white border-top-0 border-bottom-0">Transaction ID</th>
                      <th className="text-white border-top-0 border-bottom-0">Amount</th>
                      <th className="text-white border-top-0 border-bottom-0">Currency</th>
                      <th className="text-white border-top-0 border-bottom-0">Provider</th>
                      <th className="text-white border-top-0 border-bottom-0">Status</th>
                      <th className="text-white border-top-0 border-bottom-0">Actions</th>
                    </tr>
                  </thead>
                  <tbody
                    className="bg-white"
                    style={{
                      color: "rgba(0,0,0,0.7)",
                      boxShadow: "0px 0px 4px rgba(0,0,0,0.3)",
                    }}
                  >
                    {loading ? (
                      <tr>
                        <td colSpan="8" className="text-center py-12">
                          <div className="flex items-center justify-center gap-3 text-gray-500">
                            <FontAwesomeIcon icon={faSyncAlt} className="w-5 h-5 animate-spin" />
                            Loading transactions...
                          </div>
                        </td>
                      </tr>
                    ) : transactions.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-12">
                          <div className="flex flex-col items-center gap-3 text-gray-500">
                            <FontAwesomeIcon icon={faExclamationCircle} className="w-8 h-8" />
                            <div>
                              <div className="font-medium">No transactions found</div>
                              <div className="text-sm">Try adjusting your filters or search query</div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      transactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50 transition-colors" style={{fontSize: '14px'}}>
                          <td className="border-top-0">
                            <input
                              type="checkbox"
                              checked={selectedTransactions.includes(transaction.id)}
                              onChange={() => handleSelectTransaction(transaction.id)}
                              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                            />
                          </td>
                          <td className="border-top-0">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </td>
                          <td className="border-top-0 ">{transaction.payment_intent_id}</td>
                          <td className="border-top-0 font-semibold">${Number(transaction.amount).toFixed(2) || 0.00}</td>
                          <td className="border-top-0">{transaction.currency.toUpperCase()}</td>
                          <td className="border-top-0">
                            <span className={`font-medium ${getProviderColor(transaction.provider)}`}>
                              {transaction.provider}
                            </span>
                          </td>
                          <td className="border-top-0">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                                transaction.status
                              )}`}
                            >
                              {transaction.status}
                            </span>
                          </td>
                          <td className="border-top-0">
                            <button
                              onClick={() => handleViewTransaction(transaction)}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium underline transition-colors duration-200"
                            >
                              <FontAwesomeIcon icon={faEye} className="w-4 h-4" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>

                {/* Pagination */}
                {!loading && transactions.length > 0 && (
                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <button
                      onClick={handlePrev}
                      className="w-6 h-6 d-flex justify-content-center align-items-center rounded-1 border border-white text-white "
                      disabled={currentPage === 1}
                    >
                      <FontAwesomeIcon icon={faChevronLeft} className="text-sm" />
                    </button>
                    <span style={{ color: "white", fontSize: '13px' }}>
                      Page {currentPage} of {totalPages || 1}
                    </span>
                    <button
                      onClick={handleNext}
                      className="w-6 h-6 d-flex justify-content-center align-items-center rounded-1 border border-white text-white "
                      disabled={currentPage === totalPages || totalPages === 0}
                    >
                      <FontAwesomeIcon icon={faChevronRight} className="text-sm" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;