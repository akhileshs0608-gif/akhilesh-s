import React, { useEffect, useState } from "react";
import DashboardLayout from "../DashboardLayout";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const steps = [
    { id: 1, key: "dna", label: "DNA Reports" },
    { id: 2, key: "consultation_report", label: "Consultation Reports" },
    { id: 3, key: "consent", label: "Consent Form" },
    { id: 4, key: "other", label: "Other Reports" },
  ];

  const fetchAllReports = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      // Fetch file-based reports (excluding consultation reports from files table)
      const filesRes = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Fetch consultation reports from separate API
      const consultationRes = await axios.get(`${SERVER_URL}/api/user/get-consultation-reports`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("Files response:", filesRes.data);
      console.log("Consultation reports response:", consultationRes.data);

      let allReports = [];

      // Process file-based reports (excluding consultation reports)
      if (filesRes.data.success) {
        // Filter out consultation reports from files table since we now have them separately
        const filteredFileReports = filesRes.data.data.filter(report => 
          report.category !== "consultation_report"
        );
        allReports = [...allReports, ...filteredFileReports];
      }

      // Process consultation reports from the new table
      if (consultationRes.data.success && consultationRes.data.data.length > 0) {
        // Transform consultation reports to match the same structure
        const transformedConsultationReports = consultationRes.data.data.map(report => ({
          ...report,
          is_consultation_report: true,
          consultation_report_id: report.id,
          category: 'consultation_report',
          original_name: report.original_name || `${report.metadata?.specialty || 'Consultation'} Report`,
          created_at: report.created_at || report.uploaded_at,
          metadata: report.metadata || {}
        }));
        
        allReports = [...allReports, ...transformedConsultationReports];
      }

      // Remove any potential duplicates by id (check both types)
      const uniqueReports = Array.from(new Map(
        allReports.map(report => [
          report.is_consultation_report 
            ? `consult-${report.id}`  // For consultation reports
            : `file-${report.id}`,    // For file reports
          report
        ])
      ).values());

      setReports(uniqueReports);

    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllReports();
  }, []);

  const filteredReports = React.useMemo(() => {
    const selectedCategory = steps[activeIndex].key;
    
    if (selectedCategory === "dna") {
      return reports.filter((r) => r.category === "dna");
    } else if (selectedCategory === "consent") {
      return reports.filter((r) => r.category === "consent");
    } else if (selectedCategory === "consultation_report") {
      // Show only consultation reports from the new table
      return reports.filter((r) => r.is_consultation_report);
    } else {
      // Show other reports (excluding dna, consent, and consultation reports)
      return reports.filter((r) => 
        r.category !== "dna" && 
        r.category !== "consent" && 
        !r.is_consultation_report
      );
    }
  }, [activeIndex, reports]);

  const handleTabClick = (index) => {
    setActiveIndex(index);
  };

  const handleViewReport = async (report) => {
    try {
      const token = localStorage.getItem("token");
      
      // Check if it's a consultation report from the new table
      if (report.is_consultation_report) {
        // Use the consultation report download endpoint
        const response = await axios.get(
          `${SERVER_URL}/api/user/download-consultation-report/${report.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );

        const fileURL = URL.createObjectURL(
          new Blob([response.data], { type: "application/pdf" })
        );
        window.open(fileURL, "_blank");
      } else {
        // Use the original file download endpoint
        const response = await axios.get(
          `${SERVER_URL}/api/user/files/${report.id}/download`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );

        const fileURL = URL.createObjectURL(
          new Blob([response.data], { type: "application/pdf" })
        );
        window.open(fileURL, "_blank");
      }
    } catch (error) {
      console.error("Error fetching PDF:", error);
      toast.error("Unable to open PDF.");
    }
  };

  const handleDownload = async (report) => {
    try {
      const token = localStorage.getItem("token");
      let response;

      if (report.is_consultation_report) {
        response = await axios.get(
          `${SERVER_URL}/api/user/download-consultation-report/${report.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );
      } else {
        response = await axios.get(
          `${SERVER_URL}/api/user/files/${report.id}/download`,
          {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
          }
        );
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", report.original_name || `report_${report.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download report.");
    }
  };

  const getReportDisplayInfo = (report) => {
    if (report.is_consultation_report) {
      return {
        title: report.metadata?.specialty === 'geneticist' 
          ? 'Geneticist Report' 
          : report.metadata?.specialty === 'nutritionist' 
            ? 'Nutritionist Report' 
            : 'Consultation Report',
        description: report.report_summary || `Report from ${report.metadata?.consultant || 'Consultant'}`,
        date: report.formatted_date || report.created_at,
        type: 'consultation'
      };
    }

    // Original file-based reports
    switch (report.category) {
      case "consent":
        return { title: "Consent Form", description: report.original_name, date: report.created_at, type: 'file' };
      case "dna":
        return { title: "DNA Report", description: report.original_name, date: report.created_at, type: 'file' };
      case "blood":
        return { title: "Blood Report", description: report.original_name, date: report.created_at, type: 'file' };
      case "medical":
        return { title: "Medical Report", description: report.original_name, date: report.created_at, type: 'file' };
      default:
        return { title: "Other Report", description: report.original_name, date: report.created_at, type: 'file' };
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full bg-[#edf3ff] p-[20px]">
        <div className="w-full mx-auto">
          {/* STEPS NAVIGATION */}
          <div className="mt-2 d-flex flex-md-row flex-column justify-content-start align-items-center gap-md-5 mb-5">
            {steps.map((item, index) => (
              <p
                key={`${item.key}-${index}`}
                onClick={() => handleTabClick(index)}
                className={`cursor-pointer text-lg font-semibold transition-opacity ${
                  activeIndex === index ? "opacity-100 text-black" : "opacity-40"
                }`}
              >
                {item.label}
              </p>
            ))}
          </div>

          {/* Reports List */}
          {loading ? (
            <p className="text-gray-600">Loading reports...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-gray-600">No reports available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px] mx-auto mb-5">
              {filteredReports.map((report) => {
                const reportInfo = getReportDisplayInfo(report);
                
                return (
                  <div
                    key={report.is_consultation_report ? `consult-${report.id}` : `file-${report.id}`}
                    className="bg-white rounded-2xl p-[20px] shadow-md hover:shadow-lg transform hover:-translate-y-2 hover:scale-105 transition-all duration-300"
                  >
                    <div className="text-center">
                      <div className="mb-2">
                        <p className="text-lg capitalize font-semibold text-gray-800">
                          {reportInfo.title}
                        </p>

                        <p className="text-sm text-gray-600 truncate">
                          {reportInfo.description}
                        </p>
                        
                        {report.is_consultation_report && report.metadata?.consultant && (
                          <p className="text-xs text-blue-600 mt-1">
                            By: {report.metadata.consultant}
                          </p>
                        )}
                      </div>
                      <p className="text-xs text-right mb-1 font-medium text-[#0C4E91]">
                        {new Date(reportInfo.date).toLocaleString("en-US", {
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
                        alt={reportInfo.title}
                        className="w-full h-full rounded-3 object-cover"
                      />
                      {report.is_consultation_report && (
                        <div className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                          Consultation
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3 justify-center items-center">
                      <button
                        onClick={() => handleViewReport(report)}
                        style={{
                          backgroundImage:
                            "linear-gradient(45deg, #0A4E92, #48AFE3, #0A4E92, #EE3238)",
                        }}
                        className="px-3 py-2 text-white rounded-3 text-sm uppercase transform hover:-translate-y-1 transition-all duration-300"
                      >
                        View
                      </button>
                      
                      {/* <button
                        onClick={() => handleDownload(report)}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-3 text-sm uppercase hover:bg-gray-200 transition-all duration-300"
                      >
                        Download
                      </button> */}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyReports;