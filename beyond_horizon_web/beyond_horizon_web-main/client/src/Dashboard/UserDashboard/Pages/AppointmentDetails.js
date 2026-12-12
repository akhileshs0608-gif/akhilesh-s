import React, { useEffect, useState } from 'react';
import DashboardLayout from '../DashboardLayout';
import axios from 'axios';
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../../config/config';
import { useParams, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCalendarAlt, faClock, faUser, faFileAlt, faVideo, faEye, faDownload,faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment-timezone';

const AppointmentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  // ✅ Handle View Report
  const handleViewReport = async (report) => {
    console.log(report);

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${SERVER_URL}/api/user/files/${report.file_id}/download`,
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
      console.error("Error fetching PDF:", error);
      toast.error("Unable to open PDF.");
    }
  };

  // ✅ Handle Download Report
  const handleDownload = async (reportId, originalName) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${SERVER_URL}/api/user/files/${reportId}/download`,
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
      link.remove();
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download report.");
    }
  };

  // ✅ Helper function to update appointment status
  const getUpdatedStatus = (appointment) => {
    if (!appointment) return null;
    const { appointment_date, appointment_time, status } = appointment;
    if (['completed', 'cancelled'].includes(status)) return status;

    const appointmentDateTime = new Date(`${appointment_date}T${appointment_time}`);
    const currentTime = new Date();

    if (status === 'available' && currentTime >= appointmentDateTime) {
      return 'expired';
    }
    return status;
  };

  const fetchAppointmentDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${SERVER_URL}/api/user/getAppointmentDetails/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const appointmentData = res.data.appointment;
      const updatedAppointment = {
        ...appointmentData,
        status: getUpdatedStatus(appointmentData),
      };
      setAppointment(updatedAppointment);
      setReport(res.data.report);
    } catch (error) {
      toast.error('Failed to fetch appointment details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointmentDetails();
  }, [id]);

  const getDisplayStatus = (status) => {
    const statusMap = {
      'available': 'Available',
      'booked': 'Confirmed',
      'completed': 'Completed',
      'cancelled': 'Cancelled',
      'expired': 'Expired'
    };
    return statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusColor = (status) => {
    const colors = {
      'available': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'booked': 'bg-blue-100 text-blue-800 border-blue-200',
      'completed': 'bg-green-100 text-green-800 border-green-200',
      'cancelled': 'bg-red-100 text-red-800 border-red-200',
      'expired': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr) => {
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${m} ${ampm}`;
  };

  const getMeetingStatus = (appointment) => {
    const { appointment_date, appointment_time, timezone, status } = appointment;

    if (status === 'completed') {
      return { text: 'Consultation Completed', linkActive: true, color: 'text-green-600' };
    }
    if (status === 'cancelled') {
      return { text: 'Consultation Cancelled', linkActive: false, color: 'text-red-600' };
    }
    if (status === 'expired') {
      return { text: 'Appointment Expired', linkActive: false, color: 'text-gray-600' };
    }
    if (status === 'available') {
      return { text: 'Waiting for Confirmation', linkActive: false, color: 'text-yellow-600' };
    }

    try {
      const appointmentDateTime = moment.tz(
        `${appointment_date} ${appointment_time}`,
        'YYYY-MM-DD HH:mm',
        timezone || moment.tz.guess()
      );
      const currentTime = moment.tz(timezone || moment.tz.guess());
      const startWindow = moment(appointmentDateTime).subtract(15, 'minutes');
      const endWindow = moment(appointmentDateTime).add(90, 'minutes');

      if (currentTime.isBefore(startWindow)) {
        return { text: 'Meeting not yet available', linkActive: false, color: 'text-blue-600' };
      } else if (currentTime.isBetween(startWindow, endWindow)) {
        return { text: 'Meeting Available - Join Now', linkActive: true, color: 'text-green-600' };
      } else {
        return { text: 'Meeting Window Expired', linkActive: false, color: 'text-gray-600' };
      }
    } catch (error) {
      console.error('Error calculating meeting status:', error);
      return { text: 'Unable to determine meeting status', linkActive: false, color: 'text-gray-600' };
    }
  };

  const handleJoin = (meetingLink) => {
    if (meetingLink) {
      window.open(meetingLink, '_blank');
    } else {
      toast.error('Meeting link not available');
    }
  };

  const canShowReport = (appointment, report) => {
    return report && report.visible;
  };

  const getConsultationType = (category) => {
    const types = {
      'genetic': 'Genetic Consultation',
      'genetics': 'Genetic Consultation',
      'nutrition': 'Nutrition Consultation',
      'cardiology': 'Cardiology Consultation',
      'dermatology': 'Dermatology Consultation'
    };
    return types[category] || 'Consultation';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <p className="text-gray-600">Loading appointment details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!appointment) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <p className="text-gray-600">Appointment Not Found</p>
        </div>
      </DashboardLayout>
    );
  }

  const meetingStatus = getMeetingStatus(appointment);

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        {/* Back Button */}
        <div className="flex items-center mb-4">
          <button
            onClick={() => navigate('/user/ConsultationDashboard')}
            className="text-[#0C4E91] hover:text-blue-700 mr-4 p-2 rounded-full hover:bg-blue-50 transition"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="text-lg" />
          </button>
          <p className="text-lg font-semibold text-black mb-0 ml-2">Appointment Details</p>
        </div>

        {/* Appointment Info */}
        <div className="bg-white rounded-4 p-6 shadow-lg border max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h5 className="text-2xl font-bold text-gray-800">
              {getConsultationType(appointment.category)}
            </h5>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(appointment.status)}`}>
              {getDisplayStatus(appointment.status)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-black">
            <div className="space-y-8">

              <div className="flex items-center space-x-3">
                <div>
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon icon={faCalendarAlt} className="text-[#0C4E91]" />
                    <p className="text-sm text-gray-600 mb-0">Date</p>
                  </div>
                  <p className="font-medium pl-6 mt-2 mb-0">{formatDate(appointment.appointment_date)}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div>
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon icon={faClock} className="text-[#0C4E91]" />
                    <p className="text-sm text-gray-600 mb-0">Time</p>
                  </div>
                  <div className="font-medium flex  gap-2 items-end pl-6 mt-2">
                    <p className="font-medium mb-0">{formatTime(appointment.appointment_time)}</p>
                    <p className="text-xs text-gray-500 mb-1">{appointment.timezone || 'Local Time'}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div>
                  <div className="flex items-center space-x-3">
                    <FontAwesomeIcon icon={faUser} className="text-[#0C4E91]" />
                    <p className="text-sm text-gray-600 mb-0">Consultant</p>
                  </div>
                  <div className="font-medium flex  gap-2 items-end pl-6 mt-2">
                    <p className="font-medium mb-0">{appointment.name}</p>
                    <p className="text-xs text-gray-500 mb-1">{appointment.email}</p>
                  </div>
                </div>
              </div>

            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <FontAwesomeIcon icon={faVideo} className="text-[#0C4E91] mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Meeting Status</p>
                  <p className={`font-medium ${meetingStatus.color}`}>{meetingStatus.text}</p>
                  
  <span className={`mt-2 text-white px-4 py-1 rounded-3 text-sm ${
    appointment.status === 'available' ? 'bg-gradient-to-r from-green-500 to-emerald-600' :
    appointment.status === 'booked' ? 'bg-gradient-to-r from-blue-500 to-indigo-600' :
    appointment.status === 'completed' ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
    appointment.status === 'cancelled' ? 'bg-gradient-to-r from-red-400 to-red-600' :
    'bg-gradient-to-r from-amber-500 to-orange-600'
  }`}>
    {appointment.status === 'available' ? 'Available' :
     appointment.status === 'booked' ? 'Booked' :
     appointment.status === 'completed' ? 'Completed' :
     appointment.status === 'cancelled' ? 'Cancelled' :
     'Expired'}
  </span>
{appointment.status === 'cancelled' && appointment.cancel_reason && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <FontAwesomeIcon icon={faExclamationTriangle} className="text-red-500 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800 mb-1">Cancellation Reason:</p>
              <p className="text-sm text-red-700">{appointment.cancel_reason}</p>
            </div>
          </div>
        </div>
      )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Report Section */}
        <div className="bg-white rounded-4 p-6 shadow-lg border max-w-6xl mx-auto">
          <div className="flex items-center space-x-2 mb-4">
            <FontAwesomeIcon icon={faFileAlt} className="text-[#0C4E91]" />
            <h5 className="text-lg font-semibold text-black mb-0">Consultation Report</h5>
          </div>
          <div className="bg-gray-50 rounded-3 p-4">
            {canShowReport(appointment, report) ? (
              <div className="space-y-3">
                <p className="font-medium text-green-600">Report Available</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleViewReport(report)}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-3 py-1 rounded-3 text-sm hover:opacity-90 transition"
                  >
                    <FontAwesomeIcon icon={faEye} />
                    View Report
                  </button>
                  <button
                    onClick={() => handleDownload(report.file_id, 'ConsultationReport.pdf')}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#44A9DE] to-[#0D4F8F] text-white px-3 py-1 rounded-3 text-sm hover:opacity-90 transition"
                  >
                    <FontAwesomeIcon icon={faDownload} />
                    Download Report
                  </button>
                </div>
                {report.notes && (
                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600 mb-1">Notes:</p>
                    <p className="text-sm text-gray-700">{report.notes}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No report available yet</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AppointmentDetails;
