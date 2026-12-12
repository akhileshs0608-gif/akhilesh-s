import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { SERVER_URL } from "../../../config/config";


const AddSlotModal = ({ isOpen, onClose, onSuccess }) => {
  const [consultants, setConsultants] = useState([]);
  const [formData, setFormData] = useState({
    consultant_id: "",
    slot_date: "",
    start_time: "",
    end_time: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadConsultants = async () => {
      try {
        const res = await fetch(`${SERVER_URL}/api/admin/getConsultants`);
        const data = await res.json();
        if (data.success) setConsultants(data.data);
      } catch (err) {
        toast.error("Failed to load consultants");
      }
    };
    loadConsultants();
  }, []);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/admin/createSlot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Slot added successfully");
        onSuccess();
        onClose();
      } else toast.error("Failed to add slot");
    } catch {
      toast.error("Error adding slot");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-t-2xl p-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Add Slot</h2>
          <button
            onClick={onClose}
            className="text-white text-2xl font-bold hover:text-gray-200"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Consultant Select */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Consultant
            </label>
            <select
              name="consultant_id"
              value={formData.consultant_id}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
            >
              <option value="">Select Consultant</option>
              {consultants.map((c) => (
                <option key={c.id} value={c.consultant_id}>
                  {c.full_name} ({c.category})
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Slot Date
            </label>
            <input
              type="date"
              name="slot_date"
              value={formData.slot_date}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
            />
          </div>

          {/* Time Inputs */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-gray-700 font-medium mb-1">
                Start Time
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
              />
            </div>

            <div className="flex-1">
              <label className="block text-gray-700 font-medium mb-1">
                End Time
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#44A9DE]"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#0D4A8D] text-[#0D4A8D] rounded-lg hover:bg-[#0D4A8D]/10 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] text-white rounded-lg hover:opacity-90 transition"
            >
              {loading ? "Saving..." : "Add Slot"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddSlotModal;
