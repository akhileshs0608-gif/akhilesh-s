import React, { useState } from "react";
import DashboardLayout from "../../DashboardLayout";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { SERVER_URL } from "../../../../config/config";

export default function ConsultationBooking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    consultantId, 
    selectedDate, 
    selectedTime, 
    meetingType = "online",
    meetingTool = "google_meet",
    consultantName = "Dr. Wells",
    consultantSpecialization = "Wellness & Lifestyle",
    consultantPhoto = "https://img.freepik.com/free-photo/young-bearded-man-with-striped-shirt_273609-5677.jpg?w=740&q=80"
  } = location.state || {};

  const [activepage, setActivepage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState("");
  const [checked, setChecked] = useState(false);
  const [duration, setDuration] = useState(60); // Default 60 minutes

  const handleBooking = async () => {
    if (!checked) {
      toast.error("Please confirm the consultation disclaimer.");
      return;
    }

    if (!selectedDate || !selectedTime) {
      toast.error("Please select date and time for the appointment.");
      return;
    }

    try {
      setLoading(true);
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const payload = {
        consultant_id: consultantId,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        timezone: timezone,
        category: meetingType,
        description: description,
        duration: duration
      };

      const response = await axios.post(
        `${SERVER_URL}/api/user/bookAppointment`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Appointment booked successfully! Added to Google Calendar.");
        
        // Store appointment details for success page
        localStorage.setItem('lastAppointment', JSON.stringify({
          appointmentId: response.data.appointmentId,
          meeting_link: response.data.meeting_link,
          calendar_link: response.data.calendar_link,
          appointment_date: selectedDate,
          appointment_time: selectedTime,
          consultant_name: consultantName
        }));
        
        setActivepage(false);
      } else {
        toast.error(response.data.message || "Failed to book appointment.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error.response?.data?.message || "Something went wrong while booking the appointment.");
    } finally {
      setLoading(false);
    }
  };

  const handleViewCalendar = () => {
    const lastAppointment = JSON.parse(localStorage.getItem('lastAppointment') || '{}');
    if (lastAppointment.calendar_link) {
      window.open(lastAppointment.calendar_link, '_blank');
    } else {
      toast.error("Calendar link not available");
    }
  };

  const handleJoinMeeting = () => {
    const lastAppointment = JSON.parse(localStorage.getItem('lastAppointment') || '{}');
    if (lastAppointment.meeting_link) {
      window.open(lastAppointment.meeting_link, '_blank');
    } else {
      toast.error("Meeting link not available");
    }
  };

  // Success page
  if (!activepage) {
    const lastAppointment = JSON.parse(localStorage.getItem('lastAppointment') || '{}');
    
    return (
      <DashboardLayout>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-50 p-4 md:p-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Success Header */}
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-8 text-center text-white">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4">
                  <i className="fa-solid fa-calendar-check text-3xl"></i>
                </div>
                <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
                <p className="text-green-100">Your appointment has been scheduled and added to Google Calendar</p>
              </div>

              {/* Appointment Details */}
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <h3 className="font-semibold text-lg text-gray-800 mb-2">Appointment Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <i className="fa-solid fa-user-doctor text-blue-600 w-6"></i>
                        <span className="ml-3 font-medium">{consultantName}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="fa-solid fa-calendar text-blue-600 w-6"></i>
                        <span className="ml-3 font-medium">{lastAppointment.appointment_date || selectedDate}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="fa-solid fa-clock text-blue-600 w-6"></i>
                        <span className="ml-3 font-medium">{lastAppointment.appointment_time || selectedTime}</span>
                      </div>
                      <div className="flex items-center">
                        <i className="fa-solid fa-hourglass text-blue-600 w-6"></i>
                        <span className="ml-3 font-medium">{duration} minutes</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 p-4 rounded-xl">
                    <h3 className="font-semibold text-lg text-gray-800 mb-2">Meeting Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <i className="fa-solid fa-video text-green-600 w-6"></i>
                        <span className="ml-3">Online Meeting </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {/* <p>• Calendar invitation sent to your email</p> */}
                        <p>• Meeting link Will be Shared by Consultant Via Chat</p>
                        <p>• Reminders will be sent before meeting by Consultant</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {/* <button
                    onClick={handleJoinMeeting}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <i className="fa-solid fa-video"></i>
                    Join Meeting
                  </button>
                  
                  <button
                    onClick={handleViewCalendar}
                    className="bg-white border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <i className="fa-solid fa-calendar-plus"></i>
                    View in Calendar
                  </button> */}
                  
                  <button
                    onClick={() => navigate('/user/ConsultationDashboard')}
                    className="bg-gray-800 hover:bg-gray-900 text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <i className="fa-solid fa-list"></i>
                    All Appointments
                  </button>
                </div>

                {/* Additional Info */}
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                  <h4 className="font-semibold mb-2">What happens next?</h4>
                  <ul className="list-disc pl-5 space-y-1 text-gray-600">
                    <li>Meeting invitation Will be sent to your email By consultant</li>
                    <li>Join the meeting 5 minutes before scheduled time</li>
                    <li>Have your DNA report ready for discussion</li>
                    {/* <li>You can reschedule or cancel from "My Appointments" page</li> */}
                  </ul>
                </div>

                {/* Back to Dashboard */}
                <div className="text-center mt-8">
                  <button
                    onClick={() => navigate('/user/dashboard')}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    <i className="fa-solid fa-arrow-left mr-2"></i>
                    Back to Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Booking form page
  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900 font-medium mb-6 flex items-center gap-2"
          >
            <i className="fa-solid fa-arrow-left"></i>
            Back to Time Selection
          </button>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">Confirm Your Appointment</h1>
              <p className="text-blue-100">Review details and book your genetic consultation</p>
            </div>

            <div className="p-6">
              {/* Consultant Info */}
              <div className="flex items-center bg-blue-50 p-4 rounded-xl mb-6">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow">
                  <img
                    src={consultantPhoto}
                    alt={consultantName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="ml-4">
                  <h3 className="text-xl font-bold text-gray-900">{consultantName}</h3>
                  <p className="text-gray-600">{consultantSpecialization}</p>
                </div>
              </div>

              {/* Appointment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="border border-gray-200 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-700 mb-3">Appointment Time</h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <i className="fa-solid fa-calendar text-blue-600 w-5"></i>
                      <span className="ml-3 font-medium">{selectedDate || "Not selected"}</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fa-solid fa-clock text-blue-600 w-5"></i>
                      <span className="ml-3 font-medium">{selectedTime || "Not selected"}</span>
                    </div>
                    <div className="flex items-center">
                      <i className="fa-solid fa-globe text-blue-600 w-5"></i>
                      <span className="ml-3">Your timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-700 mb-3">Meeting Details</h4>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <i className="fa-solid fa-video text-green-600 w-5"></i>
                      <span className="ml-3"> Meet Video Conference</span>
                    </div>
                    {/* <div className="flex items-center">
                      <i className="fa-solid fa-google text-red-500 w-5"></i>
                      <span className="ml-3">Added to Google Calendar</span>
                    </div> */}
                    <div className="flex items-center">
                      <i className="fa-solid fa-envelope text-purple-600 w-5"></i>
                      <span className="ml-3">Calendar invite will be sent by Consultant</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Duration Selection */}
              <div className="mb-6">
                <label className="block font-semibold text-gray-700 mb-2">
                  Consultation Duration
                </label>
                <div className="flex flex-wrap gap-2">
                  {[30, 45, 60, 90].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDuration(mins)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        duration === mins
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {mins} minutes
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="block font-semibold text-gray-700 mb-2">
                  What would you like to discuss? (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl p-4 h-32 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Briefly describe topics you want to cover, questions you have, or specific areas of interest..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  This helps your consultant prepare for the session.
                </p>
              </div>

              {/* Disclaimer */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <div className="flex items-start">
                  <input
                    type="checkbox"
                    id="disclaimer"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                    className="mt-1 mr-3"
                  />
                  <label htmlFor="disclaimer" className="text-gray-700">
                    <span className="font-semibold text-yellow-800">Important Disclaimer:</span>
                    <span className="block mt-1">
                      I understand that this genetic consultation is for educational and lifestyle guidance purposes only. 
                      It is not intended for medical diagnosis, treatment, or to replace professional medical advice. 
                      The consultant will provide insights based on genetic data but cannot provide medical treatment 
                      or diagnosis.
                    </span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-end">
                <button
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium"
                  disabled={loading}
                >
                  Go Back
                </button>
                <button
                  onClick={handleBooking}
                  disabled={loading || !checked}
                  className={`px-8 py-3 rounded-xl font-medium flex items-center justify-center gap-2 ${
                    loading || !checked
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Creating Calendar Event...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-calendar-plus"></i>
                      Book Appointment & Add to Calendar
                    </>
                  )}
                </button>
              </div>

              {/* Note */}
              <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-800">
                  <i className="fa-solid fa-info-circle mr-2"></i>
                  After booking, you'll receive a Google Calendar invitation with the meeting link. 
                  The event will be added to both your and the consultant's calendars automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}