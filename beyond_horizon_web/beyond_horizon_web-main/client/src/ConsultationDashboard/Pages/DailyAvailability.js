import React, { useEffect, useState } from "react";
import DashboardLayout from "./DashboardLayout";
import axios from "axios";
import toast from "react-hot-toast";
import { SERVER_URL } from "../../config/config";
import { Loader2, Plus, Trash2, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DailyAvailability() {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const [schedule, setSchedule] = useState(
    days.map((day) => ({
      day,
      active: false,
      ranges: [{ start: "09:00", end: "17:00" }],
    }))
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
  // 🟢 Fetch consultant availability
 useEffect(() => {
  const fetchAvailability = async () => {
    try {
      const res = await axios.get(`${SERVER_URL}/api/consultant/availability`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("consultantToken")}`,
          "Content-Type": "application/json",
        },
      });

      const data = res.data?.data || [];

      // Create full 14-day schedule, whether available or not
      const today = new Date();
      const next14Days = Array.from({ length: 14 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        return {
          date: d.toISOString().split("T")[0],
          day: d.toLocaleDateString("en-US", { weekday: "long" }),
        };
      });

      const updatedSchedule = next14Days.map(({ date, day }) => {
        const found = data.find((d) => d.date === date);
        if (found) {
          return {
            day,
            date,
            active: true,
            ranges: found.ranges,
          };
        } else {
          return {
            day,
            date,
            active: false,
            ranges: [{ start: "09:00", end: "17:00" }],
          };
        }
      });

      setSchedule(updatedSchedule);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch availability");
    } finally {
      setLoading(false);
    }
  };

  fetchAvailability();
}, []);


  const handleDayToggle = (index) => {
    setSchedule((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, active: !item.active } : item
      )
    );
  };

  const handleRangeChange = (dayIndex, rangeIndex, field, value) => {
    setSchedule((prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              ranges: day.ranges.map((r, j) =>
                j === rangeIndex ? { ...r, [field]: value } : r
              ),
            }
          : day
      )
    );
  };

  const handleAddRange = (dayIndex) => {
    setSchedule((prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              ranges: [...day.ranges, { start: "09:00", end: "17:00" }],
            }
          : day
      )
    );
  };

  const handleRemoveRange = (dayIndex, rangeIndex) => {
    setSchedule((prev) =>
      prev.map((day, i) =>
        i === dayIndex
          ? {
              ...day,
              ranges: day.ranges.filter((_, j) => j !== rangeIndex),
            }
          : day
      )
    );
  };

  const handlePublish = async () => {
    try {
      setSaving(true);
      const response = await axios.post(
        `${SERVER_URL}/api/consultant/availability/publish`,
        { schedule },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("consultantToken")}`,
            "Content-Type": "application/json",
          },
        }
      );
      toast.success(response.data.message || "Availability published!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to publish availability"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="p-10 text-center text-gray-600 flex items-center justify-center gap-2">
          <Loader2 className="animate-spin" /> Loading availability...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-[20px] pb-5 text-black">
        <h2 className="text-2xl font-bold mb-4 text-gradient bg-clip-text text-transparent bg-gradient-to-r from-[#DA0000] to-[#0062B9]">
          Daily Availability
        </h2>

        <div className="bg-white shadow-lg shadow-black/10 rounded-2xl p-5 border border-gray-200">
          {/* Time Zone and Slot Info */}
          <div className="grid md:grid-cols-2 gap-5 mb-5">
            <div>
              <label className="text-gray-700 font-semibold">Time Zone</label>
              <div className="border border-gray-300 rounded-lg px-3 py-2 mt-1 text-gray-800">
                GMT+4 (Dubai)
              </div>
            </div>
            <div>
              <label className="text-gray-700 font-semibold">Slot Length</label>
              <div className="border border-gray-300 rounded-lg px-3 py-2 mt-1 text-gray-800 flex items-center gap-2">
                <Clock size={16} /> 30 minutes
              </div>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Weekly Schedule
            </h3>
            <div className="space-y-4">
              {schedule.map((dayData, dayIndex) => (
                <div
                  key={dayData.day}
                  className={`p-4 rounded-xl border ${
                    dayData.active
                      ? "border-[#0062B9] bg-blue-50"
                      : "border-gray-300 bg-gray-50"
                  } transition-all`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        checked={dayData.active}
                        onChange={() => handleDayToggle(dayIndex)}
                        className="w-5 h-5 accent-[#0062B9]"
                      />
                      <span className="font-semibold">{dayData.day}</span>
                    </div>
                  </div>

                  {/* Ranges */}
                  {dayData.active && (
                    <div className="mt-3 space-y-2">
                      {dayData.ranges.map((range, rangeIndex) => (
                        <div
                          key={rangeIndex}
                          className="flex items-center gap-3 border border-gray-200 rounded-lg px-3 py-2 bg-white"
                        >
                          <input
                            type="time"
                            value={range.start}
                            onChange={(e) =>
                              handleRangeChange(
                                dayIndex,
                                rangeIndex,
                                "start",
                                e.target.value
                              )
                            }
                            className="border border-gray-300 rounded-md px-2 py-1 text-black w-28"
                          />
                          <span className="text-gray-600">to</span>
                          <input
                            type="time"
                            value={range.end}
                            onChange={(e) =>
                              handleRangeChange(
                                dayIndex,
                                rangeIndex,
                                "end",
                                e.target.value
                              )
                            }
                            className="border border-gray-300 rounded-md px-2 py-1 text-black w-28"
                          />
                          {dayData.ranges.length > 1 && (
                            <button
                              onClick={() =>
                                handleRemoveRange(dayIndex, rangeIndex)
                              }
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      ))}

                      <button
                        onClick={() => handleAddRange(dayIndex)}
                        className="text-sm text-[#0062B9] font-medium flex items-center gap-1 hover:underline"
                      >
                        <Plus size={14} /> Add Range
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Preview + Publish */}
        <div className="mt-6 border border-[#195FC1] rounded-xl px-5 py-3 text-gray-800 bg-white">
          <span className="font-semibold text-[#195FC1]">Preview:</span> Next 14
          days based on your schedule.
        </div>

        <div className="mt-5">
          <button
            onClick={handlePublish}
            disabled={saving}
            className="px-6 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-[#DA0000] to-[#0062B9] shadow-md hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="animate-spin" size={18} /> Publishing...
              </span>
            ) : (
              "Publish Availability"
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
