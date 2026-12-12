import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { SERVER_URL } from "../../../config/config";

const AddConsultantModal = ({ isOpen, onClose, onSuccess, editData }) => {
  console.log(editData,'edit data')
  // 🎯 Initial form state
  const initialFormData = {
    id: "",
    full_name: "",
    email: "",
    phone: "",
    specialization: "Geneticist",
    organization: "",
    // meeting_preference: "Google Meet",
    // bio: "",
    // status: "Active",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // 🎯 Categories & meeting preferences
  const categories = ["Geneticist", "Nutritionist", "Psychologist", "General Practitioner"];
  const meetingPreferences = ["Google Meet", "Microsoft Teams", "Zoom", "Phone Call", "In-person"];
  const statusOptions = ["Active", "Inactive", "Pending", "On Leave"];

  // 🎯 Initialize form with edit data or reset
  useEffect(() => {
    if (editData) {
      setFormData({
        id: editData.consultant_id || "",
        full_name: editData.full_name || "",
        email: editData.email || "",
        phone: editData.phone || "",
        specialization: editData.category || "Geneticist",
        organization: editData.organization || "",
        // meeting_preference: editData.meeting_preference || "Google Meet",
        // bio: editData.bio || "",
        // status: editData.status || "Active",
      });
    } else {
      setFormData(initialFormData);
    }
    setErrors({}); // Clear errors when modal opens
  }, [editData, isOpen]);

  // 🎯 Handle input changes with validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
    
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 🎯 Form validation
  const validateForm = () => {
    const newErrors = {};
    const { full_name, email, phone, organization, specialization, bio } = formData;

    // Full Name validation
    if (!full_name.trim()) {
      newErrors.full_name = "Full name is required";
    } else if (full_name.length < 2) {
      newErrors.full_name = "Name must be at least 2 characters";
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Phone validation
    const phoneRegex = /^[0-9]{10}$/;
    if (phone && !phoneRegex.test(phone)) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }

    // Category validation
    if (!specialization) {
      newErrors.specialization = "Please select a Specialization";
    }

    // Specialization validation
    if (!organization.trim()) {
      newErrors.organization = "Organization is required";
    }

    // Bio validation (optional but with length check)
    // if (bio && bio.length < 10) {
    //   newErrors.bio = "Bio should be at least 10 characters long";
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 🎯 Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setLoading(true);
    try {
      const endpoint = editData
        ? `${SERVER_URL}/api/admin/updateConsultant/${editData.consultant_id}`
        : `${SERVER_URL}/api/admin/createConsultant`;

      const method = editData ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (data.success) {
        toast.success(
          editData 
            ? "Consultant updated successfully" 
            : "Consultant added successfully"
        );
        onSuccess();
        onClose();
      } else {
        toast.error(data.message || "Operation failed");
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error(error.message || "Failed to save consultant");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-t-2xl p-6 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold">
              {editData ? "Edit Consultant" : "Add New Consultant"}
            </h2>
            <p className="text-sm text-blue-100 mt-1">
              {editData ? "Update consultant information" : "Fill in the consultant details"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white text-2xl font-bold hover:text-gray-200 transition-transform hover:scale-110"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Personal Information Section */}
          <div className="space-y-4">
            {/* <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">
              Personal Information
            </h3> */}
            
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                name="full_name"
                placeholder="Enter full name"
                value={formData.full_name}
                onChange={handleChange}
                className={`w-full border ${errors.full_name ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition`}
              />
              {errors.full_name && (
                <p className="mt-1 text-sm text-red-500">{errors.full_name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                className={`w-full border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition`}
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                name="phone"
                placeholder="Enter 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                className={`w-full border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition`}
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">{errors.phone}</p>
              )}
            </div>
          </div>

          {/* Professional Information Section */}
          <div className="space-y-4">
            {/* <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">
              Professional Information
            </h3> */}
            
            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Specialization <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full border ${errors.category ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition bg-white`}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-500">{errors.category}</p>
              )}
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Organization <span className="text-red-500">*</span>
              </label>
              <input
                name="organization"
                placeholder="Enter Organization"
                value={formData.organization}
                onChange={handleChange}
                className={`w-full border ${errors.organization ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition`}
              />
              {errors.organization && (
                <p className="mt-1 text-sm text-red-500">{errors.organization}</p>
              )}
            </div>

            {/* Meeting Preference */}
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Meeting Method
              </label>
              <select
                name="meeting_preference"
                value={formData.meeting_preference}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition bg-white"
              >
                {meetingPreferences.map((pref) => (
                  <option key={pref} value={pref}>
                    {pref}
                  </option>
                ))}
              </select>
            </div> */}

            {/* Status */}
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition bg-white"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div> */}
          </div>

          {/* Bio Section */}
          {/* <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">
              Biography
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bio (Optional)
              </label>
              <textarea
                name="bio"
                placeholder="Enter a brief bio about the consultant..."
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                className={`w-full border ${errors.bio ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 focus:ring-2 focus:ring-[#44A9DE] focus:border-transparent outline-none transition resize-none`}
              />
              {errors.bio && (
                <p className="mt-1 text-sm text-red-500">{errors.bio}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {formData.bio.length}/500 characters
              </p>
            </div>
          </div> */}

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-3 border border-[#0D4A8D] text-[#0D4A8D] rounded-lg hover:bg-[#0D4A8D]/10 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-lg hover:opacity-90 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : editData ? (
                "Update Consultant"
              ) : (
                "Add Consultant"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddConsultantModal;