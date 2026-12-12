import React, { useEffect, useState } from "react";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBox, faChevronDown, faChevronUp, faCreditCard, faTruck } from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "framer-motion";
import { SERVER_URL } from "../../../config/config";
import DashboardLayout from "../DashboardLayout";

// Regular product statuses
const statusSteps = ["paid", "processing", "shipped", "delivered"];

// DNA Kit specific statuses - Use the EXACT same as dashboard
const dnaSteps = [
  "kit_ordered",
  "kit_registered", 
  "kit_received",
  "dna_sequencing",
  "report_ready",
];

const plans = [
  {
    id: 12,
    name: 'Basic DNA Test',
    subtitle: 'Laying the Foundation for Personalized Health & Wellness',
    price: 'AED 2000',
    package_name: "Man/Woman Health Package",
    originalPrice: "AED 3000",
  },
  {
    id: 2,
    package_name: "Full Metabolic Pathways",
    name: 'Standard DNA Test',
    subtitle: 'Mastering Your Functional and Metabolic Code',
    price: 'AED 3000',
    originalPrice: "AED 4000",
  },
  {
    id: 1,
    package_name: "Longevity Package",
    name: 'Advanced DNA Test',
    subtitle: 'Ultimate 360° Health Optimization & Ascent Oversight',
    price: 'AED 4000',
    originalPrice: 'AED 8809',
  }
];

// Helper function to get status label - SIMPLIFIED
const getStatusLabel = (status) => {
  if (!status) return "Processing";
  
  const normalizedStatus = status.toLowerCase();
  
  if (normalizedStatus.includes('report') || normalizedStatus.includes('ready')) {
    return 'Report Ready';
  } else if (normalizedStatus.includes('sequencing')) {
    return 'DNA Sequencing';
  } else if (normalizedStatus.includes('received')) {
    return 'Kit Received';
  } else if (normalizedStatus.includes('registered')) {
    return 'Kit Registered';
  } else if (normalizedStatus.includes('ordered')) {
    return 'Kit Ordered';
  } else if (normalizedStatus.includes('paid')) {
    return 'Paid';
  } else if (normalizedStatus.includes('processing')) {
    return 'Processing';
  } else if (normalizedStatus.includes('shipped')) {
    return 'Shipped';
  } else if (normalizedStatus.includes('delivered')) {
    return 'Delivered';
  }
  
  // Capitalize first letter for any other status
  return status.charAt(0).toUpperCase() + status.slice(1);
};

// Helper function to get status description
const getStatusDescription = (status) => {
  if (!status) return null;
  
  const normalizedStatus = status.toLowerCase();
  
  if (normalizedStatus.includes('report') || normalizedStatus.includes('ready')) {
    return "Your results are ready to view!";
  } else if (normalizedStatus.includes('sequencing')) {
    return "Your DNA is being analyzed in the lab. (Turnaround time approx. 4 weeks)";
  } else if (normalizedStatus.includes('received')) {
    return "Your sample has arrived at our Labs.";
  } else if (normalizedStatus.includes('registered')) {
    return "Your kit is registered and ready.";
  } else if (normalizedStatus.includes('ordered')) {
    return "Your DNA kit is on its way.";
  } else if (normalizedStatus.includes('paid')) {
    return "Payment received. Order is being processed.";
  } else if (normalizedStatus.includes('processing')) {
    return "Your order is being prepared.";
  } else if (normalizedStatus.includes('shipped')) {
    return "Your order has been shipped.";
  } else if (normalizedStatus.includes('delivered')) {
    return "Your order has been delivered.";
  }
  
  return null;
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [testStatus, setTestStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("[MyOrders] Fetching data...");
        
        // IMPORTANT: Fetch test status FIRST (like dashboard does)
        let dnaTestStatus = null;
        try {
          console.log("[MyOrders] Fetching test status...");
          const testStatusRes = await axios.get(`${SERVER_URL}/api/user/getTestStatus`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          
          console.log("[MyOrders] Test status response:", testStatusRes.data);
          
          if (testStatusRes.data.success) {
            // Use the SAME logic as dashboard
            dnaTestStatus = testStatusRes.data.rawStatus || testStatusRes.data.status;
            console.log("[MyOrders] Setting testStatus to:", dnaTestStatus);
            setTestStatus(dnaTestStatus);
          }
        } catch (testError) {
          console.error("[MyOrders] Error fetching test status:", testError);
        }

        // Then fetch orders
        console.log("[MyOrders] Fetching orders...");
        const ordersRes = await axios.get(`${SERVER_URL}/api/user/get-user-orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (ordersRes.data.success) {
          console.log("[MyOrders] Orders received:", ordersRes.data.data.length, "orders");
          setOrders(ordersRes.data.data);
        }

      } catch (err) {
        console.error("[MyOrders] Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [token]);

  const toggleExpand = (id) => {
    setExpanded(expanded === id ? null : id);
  };

  // Check if an order is a DNA test (like dashboard logic)
  const isDNAOrder = (order) => {
    return order.items?.some(item => 
      item.package_name?.toLowerCase().includes('dna') || 
      item.package_description?.toLowerCase().includes('dna') ||
      item.package_name?.toLowerCase().includes('genetic') ||
      (item.category_id && [1, 2, 12].includes(item.category_id))
    );
  };

  // Choose correct progress steps
  const getSteps = (order) => {
    if (isDNAOrder(order)) {
      return dnaSteps;
    }
    return statusSteps;
  };

  // SIMPLIFIED: Use testStatus for DNA orders, order_status for others
  const getCurrentStatus = (order) => {
    if (isDNAOrder(order) && testStatus) {
      console.log(`[MyOrders] Order ${order.order_id}: Using DNA testStatus: ${testStatus}`);
      return testStatus;
    }
    
    console.log(`[MyOrders] Order ${order.order_id}: Using order_status: ${order.order_status}`);
    return order.order_status || 'processing';
  };

  // SIMPLIFIED progress calculation
  const getProgress = (order) => {
    const steps = getSteps(order);
    const currentStatus = getCurrentStatus(order);
    
    if (!currentStatus) return 0;
    
    const normalizedStatus = currentStatus.toLowerCase().trim();
    
    // For DNA orders, map status to step index
    if (steps === dnaSteps) {
      if (normalizedStatus.includes('report') || normalizedStatus.includes('ready')) {
        return 100; // Report ready = 100%
      } else if (normalizedStatus.includes('sequencing')) {
        return 80; // DNA sequencing = 80%
      } else if (normalizedStatus.includes('received')) {
        return 60; // Kit received = 60%
      } else if (normalizedStatus.includes('registered')) {
        return 40; // Kit registered = 40%
      } else if (normalizedStatus.includes('ordered')) {
        return 20; // Kit ordered = 20%
      }
    } 
    // For regular orders
    else {
      if (normalizedStatus.includes('delivered')) {
        return 100;
      } else if (normalizedStatus.includes('shipped')) {
        return 75;
      } else if (normalizedStatus.includes('processing')) {
        return 50;
      } else if (normalizedStatus.includes('paid')) {
        return 25;
      }
    }
    
    return 0;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[70vh]">
        <div className="text-gray-600 animate-pulse">Loading your orders...</div>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-gray-500">
        <FontAwesomeIcon icon={faBox} className="text-4xl mb-4 opacity-50" />
        <p className="text-lg font-medium">You don't have any orders yet.</p>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto px-4 md:px-0 mt-10 mb-20">
        <h1 className="text-3xl font-semibold text-center mb-10 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] bg-clip-text text-transparent">
          My Orders
        </h1>

        <div className="space-y-6">
          {orders.map((order) => {
            const dnaOrder = isDNAOrder(order);
            const steps = getSteps(order);
            const currentStatus = getCurrentStatus(order);
            const progress = getProgress(order);
            const statusLabel = getStatusLabel(currentStatus);
            
            console.log(`[MyOrders Render] Order ${order.order_id}:`, {
              dnaOrder,
              currentStatus,
              statusLabel,
              progress,
              testStatus
            });
            
            return (
              <div
                key={order.order_id}
                className="bg-white shadow-md rounded-2xl overflow-hidden border border-gray-200"
              >
                {/* Header */}
                <div
                  className="flex justify-between items-center p-5 cursor-pointer"
                  onClick={() => toggleExpand(order.order_id)}
                >
                  <div>
                    <p className="text-sm text-gray-500">
                      Order ID: <span className="font-medium text-gray-700">#{order.order_id}</span>
                    </p>
                    <p className="text-xs text-gray-400">
                      Placed on {new Date(order.order_date).toLocaleDateString()}
                    </p>
                    {dnaOrder && testStatus && testStatus !== order.order_status && (
                      <p className="text-xs text-blue-500 mt-1">
                        Status updated from lab
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full ${
                        statusLabel === 'Report Ready' || statusLabel === 'Delivered'
                          ? "bg-green-100 text-green-700"
                          : statusLabel === 'DNA Sequencing' || statusLabel === 'Shipped'
                          ? "bg-blue-100 text-blue-700"
                          : statusLabel === 'Kit Received' || statusLabel === 'Processing'
                          ? "bg-yellow-100 text-yellow-700"
                          : statusLabel === 'Kit Registered' || statusLabel === 'Kit Ordered' || statusLabel === 'Paid'
                          ? "bg-gray-200 text-gray-600"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {statusLabel}
                      {dnaOrder && testStatus && testStatus !== order.order_status && " *"}
                    </span>
                    <FontAwesomeIcon
                      icon={expanded === order.order_id ? faChevronUp : faChevronDown}
                      className="text-gray-500"
                    />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="px-5 pb-3">
                  <div className="relative w-full h-2 bg-gray-200 rounded-full">
                    <div
                      className="absolute left-0 top-0 h-2 bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1 uppercase">
                    {steps.map((step) => (
                      <span key={step}>{getStatusLabel(step)}</span>
                    ))}
                  </div>
                </div>

                {/* Status Description */}
                {getStatusDescription(currentStatus) && (
                  <p className="text-xs text-gray-500 italic px-5 pb-2">
                    {getStatusDescription(currentStatus)}
                  </p>
                )}

                <AnimatePresence>
                  {expanded === order.order_id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-gray-100 bg-gray-50"
                    >
                      <div className="p-5 space-y-6">
                        {/* Payment Details */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FontAwesomeIcon icon={faCreditCard} /> Payment Details
                          </h3>
                          <div className="text-sm text-gray-600 grid grid-cols-2 md:grid-cols-3 gap-2">
                            <p>
                              <span className="font-medium">Amount:</span>{" "}
                              {order.payment.currency} {order.payment.amount}
                            </p>
                            <p>
                              <span className="font-medium">Provider:</span>{" "}
                              {order.payment.provider}
                            </p>
                            <p>
                              <span className="font-medium">Status:</span>{" "}
                              {order.payment.status}
                            </p>
                          </div>
                        </div>

                        {/* Ordered Items */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FontAwesomeIcon icon={faBox} /> Ordered Packages
                          </h3>
                          <div className="space-y-3">
                            {order.items.map((item) => {
                              const matchedPlan = plans.find((plan) => plan.id === item.category_id);

                              return (
                                <div
                                  key={item.item_id}
                                  className="p-3 bg-white rounded-lg shadow-sm flex justify-between items-center border border-gray-100"
                                >
                                  <div>
                                    <p className="font-medium text-gray-800">
                                      {matchedPlan ? matchedPlan.name : item.package_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {item.package_description}
                                    </p>
                                    {dnaOrder && (
                                      <p className="text-xs text-blue-500 mt-1">
                                        DNA Test Order
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Shipping Details */}
                        <div>
                          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                            <FontAwesomeIcon icon={faTruck} /> Shipping Details
                          </h3>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>
                              <span className="font-medium">Name:</span>{" "}
                              {order.shipping.name}
                            </p>
                            <p>
                              <span className="font-medium">Email:</span>{" "}
                              {order.shipping.email}
                            </p>
                            <p>
                              <span className="font-medium">Phone:</span>{" "}
                              {order.shipping.phone}
                            </p>
                            <p>
                              <span className="font-medium">Address:</span>{" "}
                              {order.shipping.address}
                            </p>
                            <p>
                              <span className="font-medium">Country:</span>{" "}
                              {order.shipping.country}
                            </p>
                          </div>
                        </div>

                        {/* DNA Status Information */}
                        {dnaOrder && testStatus && (
                          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                            <h3 className="text-sm font-semibold text-blue-700 mb-2 flex items-center gap-2">
                              <i className="fa-solid fa-dna"></i> DNA Test Status
                            </h3>
                            <div className="text-xs text-blue-600 space-y-1">
                              <p>
                                <span className="font-medium">Order Status:</span> {getStatusLabel(order.order_status)}
                              </p>
                              <p>
                                <span className="font-medium">Current Lab Status:</span> {getStatusLabel(testStatus)}
                              </p>
                              <p className="italic">
                                The lab status reflects the current progress of your DNA test analysis.
                                {testStatus === 'report_ready' && " Your report is ready!"}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyOrders;