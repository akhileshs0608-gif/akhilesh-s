import React, { useEffect, useState } from "react";
import Header from "../Layout/Header";
import SideBar from "../Layout/Sidebar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { SERVER_URL } from "../../config/config";

const AdminNotification = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 6;

  const totalPages = Math.ceil(notifications.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentData = notifications.slice(startIndex, startIndex + rowsPerPage);
  const emptyRows = rowsPerPage - currentData.length;

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${SERVER_URL}/api/admin/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(res);
      
      if (res.data.success) {
        const response = res.data.data;
        setNotifications(Array.isArray(response) ? response : [response]);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const extractQuoteId = (description) => {
    const match = description.match(/\(ID:\s*(\d+)\)/);
    return match ? parseInt(match[1], 10) : null;
  };


  const handleView = (description) => {
    const quoteId = extractQuoteId(description);

    if (quoteId) {
      navigate(`/admin/admincart/${quoteId}`);
    } else {
      alert("Quote ID not found in description.");
    }
  };


  return (
    <div className=" d-flex flex-column vh-100">
      <Header />
      <div className="d-lg-flex view-content">
        <SideBar />

        <div className='Admin-content'>
        <div className="w-full mx-auto min-h-screen overflow-y-auto bg-[#edf3ff] p-6 text-black">
          <div className="w-full max-w-7xl mx-auto">
            <div className="w-full mb-8">
              <p className="text-xl font-semibold mb-6">Notification</p>

              <div className="w-full flex justify-between items-center ">
                <div className=" flex flex-wrap items-center gap-3 ">
                  <div className=" border border-black/20 bg-white rounded-lg py-2 px-3 ">
                    <p className="mb-0 ">Quote Requests</p>
                  </div>
                  <div className=" border border-black/20 bg-white rounded-lg py-2 px-3 ">
                    <p className="mb-0 ">Approved / Rejected</p>
                  </div>
                </div>
                {/* Placeholder button (can be removed) */}
                <div className=" text-[#0C4E91] cursor-pointer ">
                  <p className="mb-0 font-medium ">+ Add Appointment</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl relative overflow-hidden">
              <div className="table-responsive">
                <table className=" text-center align-middle w-full">
                  <thead className=" bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] ">
                    <tr className="text-white">
                      <th className="text-white font-medium py-[14px]">Sr no</th>
                      <th className="text-white font-medium py-[14px]">Title</th>
                      <th className="text-white font-medium py-[14px]">Description</th>
                      <th className="text-white font-medium py-[14px]">Date</th>
                      <th className="text-white font-medium py-[14px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white text-black">
                    {currentData.map((notif, index) => (
                      <tr key={notif.id}>
                        <td className="py-3">{startIndex + index + 1}</td>
                        <td>{notif.title}</td>
                        <td>{notif.description}</td>
                        <td>{new Date(notif.created_at).toLocaleDateString()}</td>
                        <td>
                          <div
                            onClick={() => { navigate(notif.route) }}
                            className="cursor-pointer bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-3 py-2 rounded-lg text-sm font-medium"
                          >
                            View
                          </div>
                        </td>
                      </tr>
                    ))}
                    {emptyRows > 0 &&
                      [...Array(emptyRows)].map((_, idx) => (
                        <tr key={`empty-${idx}`}>
                          <td colSpan="5" className="py-3">&nbsp;</td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                <div className="d-flex justify-content-between align-items-center mt-4">
                  <button
                    onClick={handlePrev}
                    className="btn btn-outline-primary"
                    disabled={currentPage === 1}
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </button>
                  <span className="text-sm text-black">
                    Page {currentPage} of {totalPages || 1}
                  </span>
                  <button
                    onClick={handleNext}
                    className="btn btn-outline-primary"
                    disabled={currentPage === totalPages || totalPages === 0}
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
        
      </div>
    </div>
  );
};

export default AdminNotification;
