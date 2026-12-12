import React, { useState, useEffect } from "react";
import axios from "axios";
import { SERVER_URL } from "../../../config/config";
import toast from "react-hot-toast";

const BloodReport = ({onComplete}) => {
  const [bloodReport, setBloodReport] = useState([]);
  const [medicalReport, setMedicalReport] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isAgreed, setIsAgreed] = useState(false);
  const [activeTab, setActiveTab] = useState("blood");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchUploadedFiles();
  }, []);
  console.log("Uploaded Files:", uploadedFiles);

  const fetchUploadedFiles = async () => {
    try {
      const res = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        const filteredFiles = res.data.data.filter(
          (file) => file.category !== "consent" && file.category !== "dna"  && file.category !== "consultant" 
        );
        setUploadedFiles(filteredFiles);
      }
    } catch (err) {
      console.error("Error fetching uploaded files:", err);
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      await axios.delete(`${SERVER_URL}/api/user/delete-uploaded-file/${fileId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("File deleted successfully");
      fetchUploadedFiles();
    } catch (err) {
      console.error("Error deleting file:", err);
      toast.error("Failed to delete file");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (bloodReport.length === 0 && !uploadedFiles.some((f) => f.category === "blood")) {
      toast.error("Please upload your blood report.");
      setActiveTab("blood");
      return;
    }

    if (medicalReport.length === 0 && !uploadedFiles.some((f) => f.category === "medical")) {
      toast.error("Please upload both reports.");
      setActiveTab("medical");
      return;
    }

    if (!isAgreed) {
      toast.error("Please agree to the terms outlined in the Personal Data Protection Act.");
      return;
    }
   

    try {
      const formData = new FormData();
      bloodReport.forEach((f) => formData.append("bloodReports", f));
      medicalReport.forEach((f) => formData.append("medicalReports", f));

      await axios.post(`${SERVER_URL}/api/user/upload-consent-files`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Reports uploaded successfully!");
      setBloodReport([]);
      setMedicalReport([]);
      setIsAgreed(false);
      fetchUploadedFiles();
      if (onComplete) onComplete();
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Upload failed");
    }
  };

  return (
    <div className="min-h-screen px-0 sm:px-5">
      <div className="w-full max-w-6xl mx-auto text-black flex flex-col lg:flex-row gap-6">

        <div className="w-[50%] flex-1">
          <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row border-b border-[#5D5D5D] mb-4">
              <button
                className={`flex-1 py-2 text-center text-xs sm:text-sm font-medium ${activeTab === "blood" ? "bg-[#0D4A8D] text-white" : "bg-gray-100 text-[#292D32]"
                  }`}
                onClick={() => setActiveTab("blood")}
              >
                Blood Report
              </button>
              <button
                className={`flex-1 py-2 text-center text-xs sm:text-sm font-medium ${activeTab === "medical" ? "bg-[#0D4A8D] text-white" : "bg-gray-100 text-[#292D32]"
                  }`}
                onClick={() => setActiveTab("medical")}
              >
                Medical Reports
              </button>
            </div>


{activeTab === "blood" && (
  uploadedFiles.length>0 && uploadedFiles.some((item) => item.category === "blood") ?  (
    <div className="text-green-700 font-semibold bg-green-50 border border-green-200 p-3 rounded-lg text-sm text-center">
      ✅ Step completed — Blood report uploaded successfully.
    </div>
  ) : (
    <UploadSection
      title="Upload Blood Report"
      files={bloodReport}
      setFiles={setBloodReport}
    />
  )
)}

{activeTab === "medical" && (
   uploadedFiles.length>0 && uploadedFiles.some((item) => item.category === "medical") ?  (
    <div className="text-green-700 font-semibold bg-green-50 border border-green-200 p-3 rounded-lg text-sm text-center">
      ✅ Step completed — Medical report uploaded successfully.
    </div>
  ) : (
    <UploadSection
      title="Upload Medical Reports"
      files={medicalReport}
      setFiles={setMedicalReport}
    />
  )
)}


          </div>

          <div className="flex items-start gap-2 mt-5 sm:mt-6">
            <input
              type="checkbox"
              id="agreement"
              checked={isAgreed}
              onChange={(e) => setIsAgreed(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
            />
            <label htmlFor="agreement" className="text-xs sm:text-sm leading-5">
              I agree to the terms outlined in the Personal Data Protection Act.
            </label>
          </div>

          <div className="my-5 sm:my-6 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-xl w-full sm:w-44 hover:scale-105 transition-all text-center">
            <button
              type="button"
              
              className="text-white font-bold py-2 px-6 sm:px-8 w-full sm:w-auto"
              onClick={handleSubmit}
            >
              SUBMIT
            </button>
          </div>
        </div>

        <div className="w-full lg:w-[45%] bg-white shadow-sm border rounded-lg p-4 h-full">
          <p className="font-medium mb-3">Uploaded Files</p>
          {uploadedFiles.length > 0 ? (
            <div className="space-y-2">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg border"
                >
                  <span className="text-xs sm:text-sm text-gray-700">{file.original_name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">({file.category})</span>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-red-500 hover:text-red-700 text-xs sm:text-sm"
                    >
                      <i class="fa-solid fa-trash" style={{ color: "#ff0000b2" }}></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-gray-500">No files uploaded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

const UploadSection = ({ title, files, setFiles }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) {
      const fs = Array.from(e.dataTransfer.files);
      setFiles((prev) => [...prev, ...fs]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files?.length) {
      const fs = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...fs]);
    }
  };

  return (
    <div className="relative">
      <div className="flex flex-col sm:flex-row items-center sm:items-start px-2 sm:px-4 py-3 gap-3 border-b border-[#5D5D5D] mb-4">
        <div className="w-10 h-10 rounded-full flex justify-center items-center border-2 border-[#CBD0DC]">
          📂
        </div>
        <div className="text-center sm:text-left">
          <p className="font-medium text-base sm:text-lg mb-1">{title}</p>
          <p className="text-xs sm:text-sm text-[#6F6F6F]">
            Select and upload the files of your choice
          </p>
        </div>
      </div>

      <div
        className={`w-full border-2 border-dashed rounded-xl p-4 text-center transition-colors ${dragActive ? "border-blue-400 bg-blue-50" : "border-black bg-gray-50"
          }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <p className="text-[#292D32] font-medium mb-2">Choose a file or drag & drop it here</p>
        <p className="text-xs sm:text-sm text-[#A9ACB4] mb-4">
          JPEG, PNG, PDF, and MP4 formats, up to 50MB
        </p>
        <input
          type="file"
          id={`${title}-input`}
          className="hidden"
          multiple
          accept=".jpeg,.jpg,.png,.pdf,.mp4"
          onChange={handleFileSelect}
        />
        <label
          htmlFor={`${title}-input`}
          className="inline-block border border-black text-[#54575C] px-5 sm:px-6 py-1.5 text-xs sm:text-sm rounded-lg cursor-pointer transition-colors"
        >
          Browse File
        </label>
      </div>

      {files.length > 0 && (
        <div className="mt-4">
          <p className="font-medium mb-2 mx-3">Selected Files:</p>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg"
              >
                <span className="text-xs sm:text-sm text-gray-700">{file.name}</span>
                <div
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                  className="cursor-pointer text-red-500 hover:text-red-700 text-xl sm:text-2xl rotate-45"
                  title="Remove"
                >
                  +
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodReport;
