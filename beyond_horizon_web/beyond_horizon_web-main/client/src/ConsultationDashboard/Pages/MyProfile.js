import React, { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import toast from "react-hot-toast";
import { SERVER_URL } from "../../config/config";
import { useNavigate } from "react-router-dom";

const MyProfile = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const token = localStorage.getItem("consultantToken");

  const [formData, setFormData] = useState({
    fullName: "",
    degrees: "",
    languages: "",
    location: "",
    category: "", // changed from specialty
    experience: "",
    bio: "", // changed from profession
    areaOfFocus: "",
  });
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
  // ✅ Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${SERVER_URL}/api/consultant/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data.success) {
          const d = res.data.data;
          setFormData({
            fullName: d.full_name || "",
            degrees: d.degrees || "",
            languages: d.languages || "",
            location: d.location || "",
            category: d.category || "",
            experience: d.experience || "",
            bio: d.bio || "",
            areaOfFocus: d.area_of_focus || "",
          });
          setProfileImage(d.profile_picture || null);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  // ✅ Image upload handler
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.size <= 2 * 1024 * 1024) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setProfileImage(e.target.result);
      reader.readAsDataURL(file);
    } else {
      toast.error("Please upload an image smaller than 2MB");
    }
  };

  // ✅ Input change handler
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Save profile
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });
      if (selectedFile) data.append("profile_picture", selectedFile);

      const res = await axios.put(`${SERVER_URL}/api/consultant/profile`, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        toast.success("Profile updated successfully!");
      } else {
        toast.error("Update failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-screen text-lg text-gray-600">
          Loading profile...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen p-6 text-black bg-gradient-to-br from-[#f7f8fa] to-[#e7ecf5]">
        <div className="max-w-4xl mx-auto">
          <p className="text-2xl font-semibold text-gray-900 mb-6">My Profile</p>

          {/* Personal Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <p className="text-lg font-semibold mb-4 border-b pb-2 text-[#0062B9]">
              Personal Information
            </p>

            <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="fullName"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
                  />
                  <input
                    type="text"
                    name="degrees"
                    placeholder="Degrees/Certifications"
                    value={formData.degrees}
                    onChange={handleInputChange}
                    className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="languages"
                    placeholder="Languages"
                    value={formData.languages}
                    onChange={handleInputChange}
                    className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
                  />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location/Timezone"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
                  />
                </div>
              </div>

              {/* Profile Image */}
              <div className="flex flex-col items-center">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="relative group w-32 h-32 rounded-full overflow-hidden border-2 border-[#0062B9] shadow-md flex items-center justify-center bg-gray-100">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FontAwesomeIcon
                        icon={faCamera}
                        className="text-gray-400 w-8 h-8"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <FontAwesomeIcon
                        icon={faCamera}
                        className="text-white w-6 h-6"
                      />
                    </div>
                  </div>
                </label>
                <p className="text-gray-500 text-xs mt-2">
                  Upload Profile Picture (max 2 MB)
                </p>
              </div>
            </div>
          </div>

          {/* Professional Info */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <p className="text-lg font-semibold mb-4 border-b pb-2 text-[#0062B9]">
              Professional Information
            </p>

            <div className="space-y-4">
              {/* Category dropdown */}
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
              >
                <option value="">Select Category</option>
                <option value="Geneticist">Geneticist</option>
                <option value="Nutritionist">Nutritionist</option>
              </select>

              <input
                type="text"
                name="experience"
                placeholder="Years of Experience"
                value={formData.experience}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
              />

              {/* Bio textarea */}
              <textarea
                name="bio"
                placeholder="Write your Bio..."
                value={formData.bio}
                onChange={handleInputChange}
                rows="5"
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
              />

              <input
                type="text"
                name="areaOfFocus"
                placeholder="Area of Focus (tags)"
                value={formData.areaOfFocus}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0062B9] placeholder-gray-500"
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="w-40 py-2 text-white rounded-xl font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-70"
            style={{
              background:
                "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
            }}
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MyProfile;
