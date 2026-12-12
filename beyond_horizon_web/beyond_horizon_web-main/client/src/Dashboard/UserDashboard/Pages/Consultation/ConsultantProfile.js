import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell, Star, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import DashboardLayout from '../../DashboardLayout';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../../../../config/config';
import toast from 'react-hot-toast';

const ConsultantProfile = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [consultant, setConsultant] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [nextAvailableDate, setNextAvailableDate] = useState(null);
  const [totalSlotsNextWeek, setTotalSlotsNextWeek] = useState(0);

  // Fetch consultant details
  useEffect(() => {
    const fetchConsultant = async () => {
      try {
        const { data } = await axios.get(`${SERVER_URL}/api/user/getConsultantById/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setConsultant(data.data);
      } catch (error) {
        console.error(error);
        toast.error("Failed to load consultant profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchConsultant();
  }, [id]);

  // Fetch 14-day availability
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!id) return;
      
      try {
        setAvailabilityLoading(true);
        const { data } = await axios.get(
          `${SERVER_URL}/api/user/getConsultantAvailabilityById/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`,
            },
          }
        );
        
        const availableDates = data.data || [];
        setAvailability(availableDates);
        
        // Calculate next available date and slots for next week
        calculateAvailabilityInfo(availableDates);
      } catch (error) {
        console.error("Error fetching availability:", error);
        toast.error("Failed to load availability.");
      } finally {
        setAvailabilityLoading(false);
      }
    };

    if (consultant) {
      fetchAvailability();
    }
  }, [id, consultant]);

  // Calculate availability information
  const calculateAvailabilityInfo = (dates) => {
    if (!dates || !Array.isArray(dates)) return;
    
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    const twoWeeks = new Date();
    twoWeeks.setDate(today.getDate() + 14);
    
    // Find next available date
    const upcomingDates = dates
      .filter(date => date.slots > 0)
      .map(date => new Date(date.date))
      .filter(date => date >= today)
      .sort((a, b) => a - b);
    
    setNextAvailableDate(upcomingDates.length > 0 ? upcomingDates[0] : null);
    
    // Count total slots in next week
    const slotsInNextWeek = dates.reduce((total, date) => {
      const slotDate = new Date(date.date);
      if (slotDate >= today && slotDate <= nextWeek) {
        return total + (date.slots || 0);
      }
      return total;
    }, 0);
    
    setTotalSlotsNextWeek(slotsInNextWeek);
  };

  // Format date for display
  const formatDateDisplay = (date) => {
    if (!date) return 'No upcoming slots';
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      const options = { weekday: 'short', month: 'short', day: 'numeric' };
      return date.toLocaleDateString('en-US', options);
    }
  };

  // Get day of week abbreviation
  const getDayAbbreviation = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Get month abbreviation
  const getMonthAbbreviation = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short' });
  };

  // Get day number
  const getDayNumber = (dateString) => {
    const date = new Date(dateString);
    return date.getDate();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-lg font-medium text-gray-500">Loading profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!consultant) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <div className="text-center">
            <p className="text-lg font-medium text-gray-500">Consultant not found</p>
            <button
              onClick={() => navigate("/user/consultant-finder")}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
            >
              Back to Search
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const areasOfFocus = consultant.area_of_focus
    ? consultant.area_of_focus.split(',').map((a) => a.trim())
    : [];

  const randomRating = (3.7 + Math.random() * 0.6).toFixed(1);

  // Filter availability for next 14 days
  const today = new Date();
  const twoWeeksFromNow = new Date();
  twoWeeksFromNow.setDate(today.getDate() + 14);
  
  const upcomingAvailability = availability
    .filter(date => {
      const dateObj = new Date(date.date);
      return dateObj >= today && dateObj <= twoWeeksFromNow;
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#f8fafc] text-black">
        {/* Header with Navigation */}
        <div className="bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex justify-between items-center">
              <button
                onClick={() => navigate("/user/consultant-finder")}
                className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors group"
              >
                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                <span className="font-medium">Back to Search</span>
              </button>
              <div className="relative">
                <Bell className="w-6 h-6 text-blue-500 cursor-pointer hover:text-blue-600 transition-colors" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold shadow-sm">
                  1
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Main Profile Card */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 border border-gray-100">
            <div className="p-8">
              <div className="flex flex-col lg:flex-row gap-8">
                {/* Profile Image */}
                <div className="lg:w-1/3">
                  <div className="relative">
                    <img
                      src={
                        consultant.profile_picture
                          ? `${SERVER_URL}${consultant.profile_picture}`
                          : `https://ui-avatars.com/api/?name=${consultant.full_name}&background=0040AB&color=fff&size=256`
                      }
                      alt={consultant.full_name}
                      className="w-64 h-64 rounded-2xl object-cover shadow-xl mx-auto lg:mx-0 border-4 border-white ring-4 ring-blue-50"
                    />
                    
                    {/* Availability Badge */}
                    <div className="absolute -bottom-2 right-6 lg:right-auto lg:left-1/2 lg:-translate-x-1/2">
                      <div className={`px-4 py-2 rounded-full shadow-lg flex items-center gap-2 ${
                        totalSlotsNextWeek > 0 
                          ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                          : 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                      }`}>
                        {totalSlotsNextWeek > 0 ? (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-semibold text-sm">
                              {totalSlotsNextWeek} slots available
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            <span className="font-semibold text-sm">Fully booked</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile Info */}
                <div className="lg:w-2/3">
                  <div className="mb-6">
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                      {consultant.full_name}
                    </h1>
                    <p className="text-xl text-gray-600 font-medium mb-6">
                      {consultant.specialization || consultant.category || 'Wellness Consultant'}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-3 mb-8">
                      {consultant.languages?.split(',').map((lang, i) => (
                        <span
                          key={i}
                          className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-100 capitalize"
                        >
                          {lang.trim()}
                        </span>
                      ))}
                      <span className="px-4 py-2 bg-gray-50 text-gray-700 rounded-full text-sm font-medium border border-gray-200">
                        {consultant.experience || '8+'} Years Experience
                      </span>
                      <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full text-sm font-medium flex items-center gap-2">
                        <Star className="w-4 h-4 fill-white" />
                        <span>{consultant.rating || randomRating}</span>
                        <span className="text-blue-100">•</span>
                        <span>{Math.floor(Math.random() * 100) + 20} reviews</span>
                      </div>
                    </div>

                    {/* Next Available Info */}
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-5 mb-6 border border-gray-200">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Calendar className="w-6 h-6 text-blue-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 font-medium">Next Available</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {formatDateDisplay(nextAvailableDate)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white rounded-lg shadow-sm">
                            <Clock className="w-6 h-6 text-blue-500" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 font-medium">Slots Next Week</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {totalSlotsNextWeek} available
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => navigate(`/user/appointment-booking/${consultant.id}`)}
                          style={{
                            background: 'linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)',
                          }}
                          className="px-6 py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all hover:scale-[1.02] min-w-[200px]"
                        >
                          Check Availability
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - About & Areas of Focus */}
            <div className="space-y-8">
              {/* About Section */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">i</span>
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">About</h2>
                </div>
                <p className="text-gray-700 leading-relaxed text-lg">
                  {consultant.bio || 'No bio available for this consultant.'}
                </p>
              </div>

              {/* Areas of Focus */}
              <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-green-50 rounded-lg">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">✓</span>
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Areas of Focus</h2>
                </div>
                <div className="flex flex-wrap gap-3">
                  {areasOfFocus.length > 0 ? (
                    areasOfFocus.map((area, index) => (
                      <span
                        key={index}
                        className="px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200 rounded-xl font-medium hover:shadow-md transition-shadow"
                      >
                        {area}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500">No specific areas of focus listed.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - 14-Day Availability Calendar */}
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg">
                    <Calendar className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">14-Day Availability</h2>
                    <p className="text-gray-500 text-sm">Click on any available slot to book</p>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  Showing {upcomingAvailability.length} days
                </div>
              </div>

              {availabilityLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-3"></div>
                    <p className="text-gray-500">Loading availability...</p>
                  </div>
                </div>
              ) : upcomingAvailability.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-500 mb-2">No availability in next 14 days</p>
                  <p className="text-gray-400">Check back later for new slots</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {upcomingAvailability.map((date, index) => (
                    <div
                      key={index}
                      onClick={() => navigate(`/user/appointment-booking/${consultant.id}`, {
                        state: { presetDate: date.date }
                      })}
                      className={`
                        rounded-xl p-4 border-2 cursor-pointer transition-all
                        ${date.slots > 0 
                          ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 hover:border-blue-400 hover:shadow-md hover:scale-[1.02]' 
                          : 'bg-gray-50 border-gray-200 cursor-not-allowed'
                        }
                      `}
                    >
                      <div className="text-center">
                        <div className="text-xs text-gray-500 font-medium mb-1">
                          {getDayAbbreviation(date.date)}
                        </div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">
                          {getDayNumber(date.date)}
                        </div>
                        <div className="text-xs text-gray-500 mb-3">
                          {getMonthAbbreviation(date.date)}
                        </div>
                        
                        <div className={`
                          px-3 py-1.5 rounded-full text-xs font-semibold
                          ${date.slots > 0 
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                            : 'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
                          }
                        `}>
                          {date.slots > 0 ? `${date.slots} slots` : 'Fully booked'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Availability Legend */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-sm text-gray-600">Available slots</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                    <span className="text-sm text-gray-600">Fully booked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-gray-600">Click to book</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Consultation Info Footer */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-700 mb-2">30 min</div>
                <div className="text-gray-600 font-medium">Consultation Duration</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-700 mb-2">Video Call</div>
                <div className="text-gray-600 font-medium">Consultation Method</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-700 mb-2">24/7</div>
                <div className="text-gray-600 font-medium">Support Available</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ConsultantProfile;