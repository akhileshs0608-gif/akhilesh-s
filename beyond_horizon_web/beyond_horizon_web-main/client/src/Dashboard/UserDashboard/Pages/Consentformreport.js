import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { SERVER_URL } from '../../../config/config';
import toast from 'react-hot-toast';

const Consentformreport = ({onComplete}) => {

  const [consentFiles, setConsentFiles] = useState([]);
  const [isAgreed, setIsAgreed] = useState(false);
  const [existingConsent, setExistingConsent] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const fetchConsentForm = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${SERVER_URL}/api/user/get-uploaded-files`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const files = response.data.data || [];
      const consentFile = files.find((file) => file.category === 'consent');
      setExistingConsent(consentFile || null);
    } catch (error) {
      console.error('Error fetching consent form:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchConsentForm();
    } else {
      toast.error('You must be logged in to view this page');
      setLoading(false);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (consentFiles.length === 0) {
      toast.error('Please upload your signed consent form.');
      return;
    }

    if (!isAgreed) {
      toast.error('Please agree to the terms outlined in the Personal Data Protection Act.');
      return;
    }

    if (!token) {
      toast.error('You must be logged in to upload');
      return;
    }

    try {
      const formData = new FormData();
      consentFiles.forEach((f) => formData.append('consentFiles', f));

      await axios.post(`${SERVER_URL}/api/user/upload-consent-files`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success('Consent form uploaded successfully!');
      setConsentFiles([]);
      setIsAgreed(false);
      fetchConsentForm(); 

      if (onComplete) onComplete();
    } catch (err) {
      console.error('Upload error:', err);
      toast.error(err?.response?.data?.message || 'Upload failed');
    }
  };

  const handleViewConsent = () => {
    navigate('/user/MyReports');
  };

  return (
    <div className="h-full w-full max-w-xl">
      <div className="w-full text-black mx-auto">

        {existingConsent ? (
          <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4">
            <div className="flex flex-col items-center sm:items-start px-2 sm:px-4 py-3 gap-3">
              <p className="font-medium text-base sm:text-lg mb-1">
                Consent Form Already Uploaded ✅
              </p>
              <p className="text-xs sm:text-sm text-[#6F6F6F]">
                You have already uploaded your consent form.
                If needed, you can view it below.
              </p>
              <div className="bg-[#0D4A8D] rounded-lg">
                <button
                  onClick={handleViewConsent}
                  className="text-white px-6 py-2 rounded-lg text-sm"
                >
                  View Uploaded Consent Form
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4 mb-6">
              <div className="flex flex-col items-center sm:items-start gap-4">
                <div className="w-full">
                  <img
                    src="/assets/images/consentform.svg"
                    className="w-full"
                    alt="Consent Form"
                  />
                </div>
                <div className="w-full text-center">
                  <p className="font-semibold mb-3 text-sm sm:text-base">
                    Consent for Genetic Test Analysis.pdf
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                    <div className="bg-[#0D4A8D] rounded-lg">
                      <button
                        onClick={() =>
                          window.open(
                            '/assets/consent_form/consent_form.pdf',
                            '_blank'
                          )
                        }
                        className="text-white px-6 py-2 rounded-lg text-sm"
                      >
                        View PDF
                      </button>
                    </div>
                    <div className="bg-[#011632] rounded-lg py-2">
                      <a
                        href="/assets/consent_form/Beyond Horizon Consent for Genetic Test_Analysis.pdf"
                        download
                        className="text-white px-6 rounded-lg text-sm flex items-center justify-center gap-2"
                      >
                        <span>Download PDF</span>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M5 20H19V18H5M19 9H15V3H9V9H5L12 16L19 9Z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-3 sm:p-4">
              <UploadSection
                title="Upload Signed Consent Form"
                files={consentFiles}
                setFiles={setConsentFiles}
              />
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

            <div className="my-5 sm:my-6 bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#E42E3B] rounded-xl w-full sm:w-44 hover:scale-105 transition-all text-center mx-auto">
              <button
                type="button"
                className="text-white font-bold py-2 px-6 sm:px-8 w-full sm:w-auto"
                onClick={handleSubmit}
              >
                SUBMIT
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

const UploadSection = ({ title, files, setFiles }) => {
  const [dragActive, setDragActive] = useState(false);
const MAX_SIZE = 4 * 1024 * 1024; // 4 MB

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
  e.preventDefault();
  e.stopPropagation();
  setDragActive(false);

  if (!e.dataTransfer.files?.length) return;

  const droppedFiles = Array.from(e.dataTransfer.files);
  const validFiles = [];

  droppedFiles.forEach((file) => {
    if (file.size > MAX_SIZE) {
      toast.error(`${file.name} exceeds 4 MB`);
    } else {
      validFiles.push(file);
    }
  });

  if (validFiles.length > 0) {
    setFiles((prev) => [...prev, ...validFiles]);
  }
};


const handleFileSelect = (e) => {
  if (!e.target.files?.length) return;

  const selectedFiles = Array.from(e.target.files);
  const validFiles = [];

  selectedFiles.forEach((file) => {
    if (file.size > MAX_SIZE) {
      toast.error(`${file.name} exceeds 4 MB`);
    } else {
      validFiles.push(file);
    }
  });

  if (validFiles.length > 0) {
    setFiles((prev) => [...prev, ...validFiles]);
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
        className={`w-full sm:w-[80%] mx-auto border-2 border-dashed rounded-xl p-4 text-center transition-colors ${dragActive ? 'border-blue-400 bg-blue-50' : 'border-black bg-gray-50'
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

export default Consentformreport;