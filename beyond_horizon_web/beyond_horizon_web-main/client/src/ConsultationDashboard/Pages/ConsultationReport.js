import React, { useEffect, useRef, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import toast from "react-hot-toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { SERVER_URL } from "../../config/config"; // ✅ Update path if needed
import { useNavigate } from "react-router-dom";

export default function ConsultationReport() {
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [Sharepopup, setSharepoppup] = useState(false);
  const [ShareConfirm, setShareConfirm] = useState(false);
  const [reportTitle, setReportTitle] = useState("");
  const [reportSummary, setReportSummary] = useState("");
  const [loading, setLoading] = useState(false);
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
        console.log(data,'password status');
        if (data && data.password_status === 'system') {
          navigate('/consultant-update-password');
        }
      } catch (err) {
        console.error("Error checking password status:", err);
      }
    };
    checkPasswordStatus();
  }, []);
  // ✅ Fetch users whose appointment is completed
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await axios.get(
          `${SERVER_URL}/api/consultant/completed-appointments`,
          { 
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("consultantToken")}`
            }
           }
        );
        if (data.success) {
          setUsers(data.users);
        } else {
          toast.error("Failed to fetch completed appointments.");
        }
      } catch (error) {
        console.error(error);
        toast.error("Error fetching users.");
      }
    };
    fetchUsers();
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === "application/pdf" && selected.size <= 10 * 1024 * 1024) {
      setFile(selected);
    } else {
      toast("Please upload a PDF file under 10 MB.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === "application/pdf" && droppedFile.size <= 10 * 1024 * 1024) {
      setFile(droppedFile);
    } else {
      toast("Please upload a PDF file under 10 MB.");
    }
  };

  const handleDragOver = (e) => e.preventDefault();
  const handleRemove = () => setFile(null);

  const handleSendReport = async () => {
    if (!selectedUser) return toast.error("Please select a user first.");
    if (!file) return toast.error("Please upload a PDF file.");
    if (!reportTitle.trim()) return toast.error("Please enter a report title.");
    const appointment_id= users.find((u) => u.id === selectedUser)?.appointment_id
    const formData = new FormData();
    formData.append("user_id", selectedUser);
    formData.append("report_title", reportTitle);
    formData.append("report_summary", reportSummary);
    formData.append("file", file);
    formData.append("appointment_id", appointment_id);

    try {
      setLoading(true);
      const { data } = await axios.post(`${SERVER_URL}/api/consultant/upload-report`, formData, {
        headers: { 
            Authorization: `Bearer ${localStorage.getItem("consultantToken")}`,
            "Content-Type": "multipart/form-data" }
      });
      if (data.success) {
        toast.success("Report uploaded and shared successfully!");
        setFile(null);
        setReportTitle("");
        setReportSummary("");
        setSelectedUser(null);
        setShareConfirm(false);
        setSharepoppup(false);
      } else {
        toast.error(data.message || "Failed to upload report.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error uploading report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-[20px] pb-5">
        <p className="text-xl font-semibold mb-4 text-black">Upload Consultation Report</p>
        <div>
          <div className="bg-white shadow-md shadow-black/50 rounded-xl p-4">
            <div className="flex flex-col lg:flex-row gap-10">
              <div className="w-[100%] lg:w-[70%]">
                <p className="text-xl font-semibold text-black">Report Title</p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  <input
                    className="border border-black/50 outline-none px-3 py-2 rounded-xl w-[100%]"
                    placeholder="e.g, Initial Nutrition Assessment"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <p className="text-xl mt-3 font-semibold text-black">Weekly Schedule</p>
            <textarea
              className="border border-black/50 outline-none px-3 py-2 rounded-xl w-[100%] h-40"
              placeholder="Brief summary of the consultation..."
              value={reportSummary}
              onChange={(e) => setReportSummary(e.target.value)}
            />
            <p className="text-xl mt-3 font-semibold text-black">Attach PDF</p>
            <div className="text-center">
              <div
                className="px-3 py-5 rounded-xl grid content-center text-center cursor-pointer"
                style={{ border: "1px dashed rgba(0,0,0,0.2.5)" }}
                onClick={() => fileInputRef.current.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                {!file ? (
                  <>
                    <span>
                      <i className="fa-solid fa-upload text-4xl mb-2 text-gray-600"></i>
                    </span>
                    <span className="text-lg text-black mb-2 font-medium">
                      Click to upload or drag and drop
                    </span>
                    <span className="text-gray-600 text-sm">PDF only, max 10 MB</span>
                  </>
                ) : (
                  <>
                    <span className="text-green-600 font-medium">
                      <i className="fa-solid fa-file-pdf text-3xl mr-2"></i> {file.name}
                    </span>
                    <div className="flex justify-center">
                      <button
                        onClick={handleRemove}
                        className="mt-3 bg-red-500 text-white px-3 py-1 rounded-md text-sm hover:bg-red-600"
                      >
                        Remove File
                      </button>
                    </div>
                  </>
                )}
              </div>

              <input
                type="file"
                accept="application/pdf"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
          <div>
            <div
              className="mt-4 rounded-xl px-4 py-2 text-black font-medium"
              style={{ border: "1px solid #195FC1" }}
            >
              PDF will be visible to the user
            </div>
            <div className="flex justify-center">
              <button
                onClick={() => setSharepoppup(true)}
                className="mt-4 px-4 py-2 rounded-4 text-white"
                style={{
                  background: "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                }}
              >
                Upload & share
              </button>
            </div>
          </div>
        </div>

        {/* User selection popup */}
        {Sharepopup && (
          <div className="fixed inset-0 backdrop-blur-md flex items-center justify-center">
            <div
              className="bg-white p-3 rounded-xl w-[90%] lg:w-[35%]"
              style={{ border: "1px solid black" }}
            >
              <button onClick={() => setSharepoppup(false)} className="text-black">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" /> Back
              </button>
              <div className="mt-3">
                <div className="max-h-[350px] overflow-hidden overflow-y-auto">
                  {users.length === 0 ? (
                    <p className="text-center text-gray-500 py-5">No completed users found.</p>
                  ) : (
                    <div className="grid grid-cols-3">
                      {users.map((user) => (
                        <div
                          key={user.id}
                          onClick={() => setSelectedUser(user.id)}
                          className={`p-3 rounded-xl text-center cursor-pointer transition-all duration-200 border ${
                            selectedUser === user.id
                              ? "border-blue-popup"
                              : "border-no-visible"
                          }`}
                        >
                          <div
                            className={`w-14 md:w-20 h-14 md:h-20 overflow-hidden rounded-full mx-auto border ${
                              selectedUser === user.id
                                ? "border-[#5CB2FE]"
                                : "border-gray-300"
                            }`}
                          >
                            <img
                              src={user.image ? `${SERVER_URL}${user?.image}` : `${SERVER_URL}/assets/images/user.svg`}
                              alt={user.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <p className="mt-2 font-semibold text-black mb-0">{user.name}</p>
                          {selectedUser === user.id && (
                            <i className="fa-solid fa-circle-check text-lg mt-1 text-blue-600"></i>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex justify-center">
                  <button
                    onClick={() => setShareConfirm(true)}
                    className="mt-3 px-4 py-2 rounded-4 text-white"
                    style={{
                      background: "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirmation popup */}
        {ShareConfirm && (
          <div className="fixed inset-0 backdrop-blur-md flex items-center justify-center">
            <div
              className="bg-white p-4 rounded-xl w-[90%] lg:w-[30%]"
              style={{ border: "1px solid black" }}
            >
              <button onClick={() => setShareConfirm(false)} className="text-black">
                <FontAwesomeIcon icon={faArrowLeft} className="me-1" /> Back
              </button>
              <div className={`w-40 h-40 overflow-hidden rounded-full mx-auto border`}>
                <img
  src={
    users.find((u) => u.id === selectedUser)?.image
      ? `${SERVER_URL}${users.find((u) => u.id === selectedUser)?.image}`
      : "/assets/images/user.svg"
  }
  className="h-full w-full object-cover"
/>

              </div>
              <p className="mt-2 font-bold text-black mb-0 text-center">
                {users.find((u) => u.id === selectedUser)?.name || "User"}
              </p>
              <p className="mt-4 mb-0 text-black fw-medium text-center">
                Are you sure you want to send the report?
              </p>
              <div className="flex justify-center">
                <button
                  onClick={handleSendReport}
                  disabled={loading}
                  className="mt-3 px-4 py-2 rounded-4 text-white disabled:opacity-70"
                  style={{
                    background: "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
                  }}
                >
                  {loading ? "Sending..." : "Send"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>
        {`
          .border-blue-popup{
              border: 1px solid oklch(54.6% 0.245 262.881) !important;
          }
          .border-no-visible{
              border: 1px solid transparent !important;
          }
        `}
      </style>
    </DashboardLayout>
  );
}
