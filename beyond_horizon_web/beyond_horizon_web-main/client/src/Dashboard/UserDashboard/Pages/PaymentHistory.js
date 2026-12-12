import React, { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";

const PaymentHistory = () => {

  const navigate = useNavigate();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await axios.get(`${SERVER_URL}/api/user/payment-history`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data.success) {
          setPaymentHistory(res.data.payments);
        }
      } catch (error) {
        console.error("Error fetching payment history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [token]);

  const addOnPanels = [
    {
      title: "FITNESS & RECOVERY PANEL",
      image: "/assets/images/panel.svg",
      alt: "Fitness and recovery"
    },
    {
      title: "WOMEN'S HORMONAL HEALTH PANEL",
      image: "/assets/images/panel2.svg",
      alt: "Women's health"
    },
    {
      title: "MENTAL WELLNESS & SLEEP",
      image: "/assets/images/panel3.svg",
      alt: "Mental wellness"
    }
  ];

  return (
    <DashboardLayout>
      <div className="p-[20px]">
        <div className="mb-8">
          <p className="text-xl font-medium mb-6 text-black">Payment History</p>

          <div className="bg-white rounded-4 shadow-sm border overflow-hidden">
            <div className="bg-white p-[20px] overflow-x-auto">
              {loading ? (
                <p className="text-center text-gray-500">Loading payment history...</p>
              ) : paymentHistory.length === 0 ? (
                <p className="text-center text-gray-500">No payment history found.</p>
              ) : (
                <table className="w-full text-center">
                  <thead className="bg-white">
                    <tr>
                      <th className="font-semibold text-black text-sm">PACKAGE</th>
                      <th className="font-semibold text-black text-sm">DATE & TIME</th>
                      <th className="font-semibold text-black text-sm">PAYMENT</th>
                      <th className="font-semibold text-black text-sm">AMOUNT</th>
                      <th className="font-semibold text-black text-sm">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentHistory.map((payment, index) => (
                      <tr
                        key={index}
                        className="bg-gray-100 font-medium text-black"
                        style={{ borderBottom: "8px solid white" }}
                      >
                        <td className="font-medium">{payment.package_name}</td>
                        <td className="font-medium text-center">
                          <div className="text-sm">
                            {new Date(payment.created_at).toLocaleDateString()}
                          </div>
                          <div className="text-xs">
                            {new Date(payment.created_at).toLocaleTimeString()}
                          </div>
                        </td>
                        <td className="text-sm text-center">{payment.provider}</td>
                        <td className="text-sm text-center">${payment.amount}</td>
                        <td>
                          <span
                            className={`px-3 py-1 rounded-3 text-sm ${payment.status === "completed" || payment.status === "succedded"
                              ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                            {payment.status}
                          </span>
                        </td>

                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* <div className='mb-5'>
          <p className="text-xl font-medium mb-6 text-black">Add-on Panels</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 ">
            {addOnPanels.map((panel, index) => (
              <div key={index} className="bg-white p-3 shadow-md flex items-center gap-2 rounded-xl border overflow-hidden">
                <div>
                  <img src={panel.image} alt={panel.alt} className=" rounded-3 w-full h-full object-contain " />
                </div>

                <div className="">
                  <p className="text-sm font-semibold text-black text-center mb-4 leading-tight">
                    {panel.title}
                  </p>
                  <button onClick={() => navigate('/user/BookDnaTest')} className="w-full bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] 
                          text-white text-sm py-2 px-2 rounded-3 font-medium transition-all duration-200 transform hover:scale-105">
                    Add to Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div> */}


      </div>
    </DashboardLayout>
  );
};

export default PaymentHistory;