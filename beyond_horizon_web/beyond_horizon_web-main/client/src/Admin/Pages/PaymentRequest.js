// import React, { useState, useEffect } from "react";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faBell } from "@fortawesome/free-solid-svg-icons";
// import SideBar from "../Layout/Sidebar";
// import Header from "../Layout/Header";
// import InvoiceSummary from "./InvoiceSummary";
// import axios from "axios";
// import { SERVER_URL } from "../../config/config";
// import toast from "react-hot-toast";

// export default function PaymentRequest() {
//   const [active, setActive] = useState("div1");
//   const [invoicesummary, setInvoiceSummary] = useState(false);
//   const [selectedQuote, setSelectedQuote] = useState(null);
//   const [quoteItems, setQuoteItems] = useState([]);
//   const [notificationForSummary, setNotificationForSummary] = useState(null);
//   const [notifications, setNotifications] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const handleActiveTab = (tab) => {
//     setActive(tab);
//   };

//   // Fetch notifications on component mount
//   useEffect(() => {
//     const fetchNotifications = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const res = await axios.get(`${SERVER_URL}/api/admin/payment-requests`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });

//         if (res.data.success) {
//           setNotifications(res.data.notifications);
//         }
//       } catch (err) {
//         console.error("Failed to fetch notifications", err);
//         setNotifications([
//           {
//             id: 1,
//             type: "Quote Pending",
//             title: "New Quote Request",
//             message: "Quote #25 requires admin approval for payment processing",
//             date: "Aug 20, 2025 08:40 PM",
//             quoteId: "25",
//           },
//         ]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchNotifications();
//   }, []);

//   const fetchQuoteDetails = async (quoteId) => {
//     try {
//       const token = localStorage.getItem("token");
//       const res = await axios.get(
//         `${SERVER_URL}/api/admin/fetch-quote?quoteId=${quoteId}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (res.data.success) {
//         setSelectedQuote(res.data.quote);
//         const itemsWithAmount = res.data.items.map((item) => ({
//           ...item,
//           price: item.price ?? "",
//         }));
//         setQuoteItems(itemsWithAmount);
//       }
//     } catch (err) {
//       console.error("Failed to fetch quote details", err);
//       toast.error("Failed to load quote details");
//     }
//   };

//   const handleAmountChange = (itemId, newAmount) => {
//     setQuoteItems((prevItems) =>
//       prevItems.map((item) =>
//         item.id === itemId ? { ...item, price: newAmount } : item
//       )
//     );
//   };

//   const handleApproveQuote = async () => {
//     const allValid = quoteItems.every(
//       (item) => item.price && parseFloat(item.price) > 0
//     );
//     if (!allValid) {
//       toast.error("Please enter a valid amount for all items.");
//       return;
//     }

//     try {
//       const token = localStorage.getItem("token");
//       const items = quoteItems.map((item) => ({
//         item_id: item.id,
//         price: parseFloat(item.price),
//       }));

//       const res = await axios.post(
//         `${SERVER_URL}/api/admin/quote-approve/${selectedQuote.id}`,
//         { items },
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (res.data.success) {
//         toast.success("Quote approved!");
//         setInvoiceSummary(false);
//         setSelectedQuote(null);
//         setQuoteItems([]);
//         window.location.reload();
//       }
//     } catch (err) {
//       console.error("Approval failed", err);
//       toast.error("Failed to approve quote");
//     }
//   };

//   const handleRejectQuote = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const res = await axios.post(
//         `${SERVER_URL}/api/admin/quote-reject/${selectedQuote.id}`,
//         {},
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (res.data.success) {
//         toast.error("Quote rejected!");
//         setInvoiceSummary(false);
//         setSelectedQuote(null);
//         setQuoteItems([]);
//         window.location.reload();
//       }
//     } catch (err) {
//       console.error("Rejection failed", err);
//       toast.error("Failed to reject quote");
//     }
//   };

//   const Tabs = [
//     { id: "div1", label: "All Payment Requests" },
//     { id: "div2", label: "Quote Pending" },
//     { id: "div3", label: "Payment Processing" },
//     { id: "div4", label: "Invoice Required" },
//   ];

//   const handleNotificationAction = (notification) => {
//     fetchQuoteDetails(notification.quoteId).then(() => {
//       setInvoiceSummary(true);
//       setNotificationForSummary(notification);
//     });
//   };


//   if (loading) {
//     return (
//       <div className="d-flex flex-column vh-100">
//         <Header />
//         <div className="d-lg-flex view-content">
//           <SideBar />
//           <div className="w-full min-h-screen overflow-y-auto bg-[#edf3ff] pt-3 pb-12 px-3 text-black">
//             <div className="flex justify-center items-center h-64">
//               <div className="text-lg">Loading notifications...</div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="d-flex flex-column vh-100">
//       <Header />
//       <div className="d-lg-flex view-content">
//         <SideBar />
//         <div className='Admin-content'>
//         <div className="w-full min-h-screen overflow-y-auto bg-[#edf3ff] pt-3 pb-12 px-3 text-black">
//           <div className="pb-5">
//             <p className="text-xl font-medium mb-6 text-black">Payment Requests</p>
//             <div className="rounded-xl shadow-md shadow-black/25">
//               <div className="bg-[#FBF9F7] px-2 py-2 rounded-t-xl flex justify-between gap-2 overflow-x-auto">
//                 {Tabs.map(({ id, label }) => {
//                   const count =
//                     id === "div1"
//                       ? notifications.length
//                       : notifications.filter(
//                         (n) => n.type.toLowerCase() === label.toLowerCase()
//                       ).length;

//                   const isActive = active === id;

//                   return (
//                     <div
//                       key={id}
//                       onClick={() => handleActiveTab(id)}
//                       className={`cursor-pointer text-black capitalize font-medium text-xs px-2 py-1 rounded flex items-center gap-2 whitespace-nowrap lg:whitespace-normal transition-all duration-200 ${isActive
//                         ? "bg-gradient-to-r from-[#48AFE3] to-[#0A4E92] text-white shadow-md transform scale-105"
//                         : "hover:bg-gray-200 hover:shadow-sm"
//                         }`}
//                     >
//                       <span>
//                         <span
//                           className={`w-4 h-4 grid place-content-center rounded-full text-[11px] ${isActive
//                             ? "bg-white text-[#0A4E92]"
//                             : "bg-[#ff0000] text-white"
//                             }`}
//                         >
//                           {count}
//                         </span>
//                       </span>
//                       {label}
//                     </div>
//                   );
//                 })}
//               </div>
//               <div className="rounded-b-xl py-2 px-3 px-lg-5 bg-white space-y-4 divide-y-1 lg:divide-y-0 divide-black/10">
//                 {notifications
//                   .filter((n) =>
//                     active === "div1"
//                       ? true
//                       : n.type.toLowerCase() ===
//                       Tabs.find((tab) => tab.id === active).label.toLowerCase()
//                   )
//                   .map((note, index) => (
//                     <div
//                       key={index}
//                       className="flex flex-col lg:flex-row items-center justify-between gap-3 lg:gap-6 py-2"
//                     >
//                       <div className="flex items-center gap-3 lg:gap-4">
//                         <div>
//                           <div className="bg-gradient-to-b from-[#48AFE3] to-[#0A4E92] w-6 lg:w-10 h-6 lg:h-10 text-xs lg:text-base rounded-full grid place-content-center">
//                             <FontAwesomeIcon
//                               icon={faBell}
//                               className="text-white"
//                             />
//                           </div>
//                         </div>
//                         <div>
//                           <p className="mb-0 text-black font-medium">
//                             {note.title}
//                           </p>
//                           <p className="mb-0 text-black/60 font-medium text-sm">
//                             {note.message}
//                           </p>
//                           <p className="text-[11px] text-black/50 2xl:text-sm mb-0">
//                             {note.date}
//                           </p>
//                         </div>
//                       </div>
//                       <div className="uppercase text-sm">
//                         <button
//                           onClick={() => handleNotificationAction(note)}
//                           className="px-6 py-2 gradient-bg-bh rounded-2 text-white uppercase text-sm"
//                         >
//                           {note.status === "pending" ? "Review & Approve" : "View Details"}
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//               </div>
//             </div>
//           </div>
//         </div>
//         </div>
//       </div>

//       {invoicesummary && (
//         <div className="fixed inset-0 flex justify-center items-center backdrop-blur bg-black/50 z-50 p-4">
//           <div className="w-full max-w-lg mx-auto">
//             <InvoiceSummary
//               onClose={() => {
//                 setInvoiceSummary(false);
//                 setSelectedQuote(null);
//                 setQuoteItems([]);
//                 setNotificationForSummary(null);
//               }}
//               quoteItems={quoteItems}
//               selectedQuote={selectedQuote}
//               onAmountChange={handleAmountChange}
//               onApprove={handleApproveQuote}
//               onReject={handleRejectQuote}
//               isQuoteReview={notificationForSummary?.status === "pending"}
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";
import { SERVER_URL } from "../../config/config";
import Header from '../Layout/Header';
import SideBar from '../Layout/Sidebar';
import toast from "react-hot-toast";

const PaymentRequest = () => {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState(null);

 const fetchOrders = async () => {
  setLoading(true);
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "10",
      status: statusFilter || "",
      search: search || "",
      start_date: startDate || "",
      end_date: endDate || "",
    });

    const res = await fetch(`${SERVER_URL}/api/admin/get-all-orders?${params.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
      },
    });

    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

    const data = await res.json();

    if (data.success) {
      setOrders(data.data || []);
      setTotalPages(data.pagination?.total_pages || 1);
    } else {
      console.error("Server returned error:", data.message);
    }
  } catch (err) {
    console.error("Failed to fetch orders:", err.message);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);

    try {
      const res = await fetch(`${SERVER_URL}/api/admin/update-order-status/${orderId}`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
  },
  body: JSON.stringify({ status: newStatus }),
});
      const data = await res.json();
      if (data.success) {
      toast.success(`Status updated to ${newStatus}`);
      fetchOrders();
      } else {
      if (data.requires_file) {
        toast.error(data.message, {
          duration: 5000,
          action: {
            label: 'Upload File',
          }
        });
      } else {
        toast.error(data.message || "Failed to update status");
      }
    }
    } catch (err) {
      console.error("Error updating order status:", err);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  return (
     <div className="flex min-h-screen bg-[#f8fafc]">
      {/* Sidebar */}
      <SideBar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <Header />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <h1 className="text-sm font-bold text-gray-800 mb-6">
            🧾 Orders Management
          </h1>

          {/* Filters */}
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6"
          >
            <input
              type="text"
              placeholder="Search by order ID, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Status</option>
              <option value="paid">Paid</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
            <button
              type="submit"
              className="bg-indigo-600 text-white rounded-lg px-4 py-2 hover:bg-indigo-700 transition"
            >
              Search
            </button>
          </form>

          {/* Orders Table */}
          <div className="bg-white shadow-lg rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-indigo-50 text-gray-700 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center py-6 text-gray-500">
                        Loading orders...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-6 text-gray-500">
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr
                        key={order.order_id}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3 font-semibold text-gray-800">
                          #{order.order_id}
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <div className="font-medium text-gray-900">
                              {order.user.name || "N/A"}
                            </div>
                            <div className="text-gray-500 text-xs">
                              {order.user.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-gray-700">
                          {order.payment.currency}{" "}
                          {order.payment.amount?.toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
  <select
    value={order.order_status}
    onChange={(e) =>
      updateOrderStatus(order.order_id, e.target.value)
    }
    disabled={updatingOrder === order.order_id}
    className={`px-2 py-1 rounded-md border text-sm ${
      order.order_status === "delivered" || order.order_status === "report_ready"
        ? "bg-green-100 text-green-700"
        : order.order_status === "processing" || order.order_status === "kit_registered"
        ? "bg-yellow-100 text-yellow-700"
        : order.order_status === "shipped" || order.order_status === "dna_sequencing"
        ? "bg-blue-100 text-blue-700"
        : order.order_status === "cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    {[
      "paid",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "kit_ordered",
      "kit_registered",
      "kit_received",
      "dna_sequencing",
      "report_ready",
    ].map((status) => (
      <option key={status} value={status}>
        {status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
      </option>
    ))}
  </select>
</td>

                        <td className="px-4 py-3 text-gray-600">
                          {new Date(order.order_date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() =>
                              alert(
                                `Customer: ${order.shipping.name}\nEmail: ${order.shipping.email}\nAddress: ${order.shipping.address}`
                              )
                            }
                            className="text-indigo-600 hover:underline text-sm"
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center p-4 bg-gray-50">
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-3 py-1 border rounded-md text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="px-3 py-1 border rounded-md text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default PaymentRequest;
