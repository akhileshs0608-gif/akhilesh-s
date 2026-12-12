import React, { useEffect, useState } from "react";
import axios from "axios";
import toast from 'react-hot-toast';
import { SERVER_URL } from "../../../config/config";

const UserReports = ({ selectedUser, onClose }) => {

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      const res = await axios.get(`${SERVER_URL}/api/admin/get-uploaded-files?id=${selectedUser.id}`, {
        headers: { Authorization: `Bearer ${token}`, },
      });

      if (res.data.success) {
        setReports(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleViewReport = async (report) => {
    try {
      const token = localStorage.getItem("adminToken");

      const response = await axios.get(
        `${SERVER_URL}/api/admin/files/${report.id}/download?id=${selectedUser.id}&kit_number=${selectedUser.kit_number}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );

       const fileURL = URL.createObjectURL(
          new Blob([response.data], { type: "application/pdf" })
        );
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
      console.log('Downloading report:', { reportId, userId: selectedUser.id, kitNumber: selectedUser.kit_number });

      const response = await axios.get(
        `${SERVER_URL}/api/admin/files/${reportId}/download?id=${selectedUser.id}&kit_number=${selectedUser.kit_number}`,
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
    <div className="w-100 d-flex flex-column ">
      <div className="w-100 bg-[#edf3ff] p-[20px]">
        <div className="w-100 mx-auto">
          {loading ? (
            <p className="text-gray-600">Loading reports...</p>
          ) : reports.length === 0 ? (
            <p className="text-gray-600 text-center">No reports available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] mx-auto mb-5">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white rounded-2xl p-[20px] shadow-md hover:shadow-lg transform hover:-translate-y-2 hover:scale-105 transition-all duration-300"
                >
                  <div className="text-center">
                    <div className="mb-2">
                      <p className="text-lg capitalize font-semibold text-gray-800">
                        {report.category === "consent"
                          ? "Consent Form"
                          : report.category === "dna"
                            ? "DNA Report"
                            : report.category === "blood"
                              ? "Blood Report"
                              : report.category === "medical"
                                ? "Medical Report"
                                : "Other Report"}
                      </p>

                      <p className="text-sm text-gray-600 truncate">
                        {report.original_name}
                      </p>
                    </div>
                    <p className="text-xs text-right mb-1 font-medium text-[#0C4E91]">
                      {new Date(report.created_at).toLocaleString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </p>
                  </div>

                  <div className="w-full h-44 rounded-3 mb-6 overflow-hidden relative flex items-center justify-center">
                    <img
                      src="/assets/images/myreports/report1.svg"
                      alt={report.original_name}
                      className="w-full h-full rounded-3 object-cover"
                    />
                  </div>

                  <div className="flex gap-3 justify-center items-center">
                    <button
                      onClick={() => handleViewReport(report)}
                      style={{
                        backgroundImage:
                          "linear-gradient(45deg, #0A4E92, #48AFE3, #0A4E92, #EE3238)",
                        fontSize: "14px"
                      }}
                      className="px-3 py-1.5 text-white rounded-3 text-sm uppercase transform hover:-translate-y-1 transition-all duration-300"
                    >
                      View Report
                    </button>

                    {/* <div className="p-[1px] bg-gradient-to-r from-[#48AFE3] via-[#0A4E92] to-[#EE3238] rounded-3 hover:-translate-y-1 transform transition-all duration-300">
                      <div
                        onClick={() =>
                          handleDownload(report.id, report.original_name)
                        }
                        style={{
                          fontSize: "14px"
                        }}
                        className="cursor-pointer px-3 py-2 bg-white rounded-3 font-semibold text-sm uppercase"
                      >
                        Download
                      </div>
                    </div> */}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>

  );
};

export default UserReports;
