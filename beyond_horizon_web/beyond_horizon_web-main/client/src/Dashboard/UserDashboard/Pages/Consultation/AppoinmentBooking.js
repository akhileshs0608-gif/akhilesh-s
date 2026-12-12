import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowLeft, Bell } from 'lucide-react';
import DashboardLayout from '../../DashboardLayout';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../../../config/config';

export default function AppointmentBooking() {
  const navigate = useNavigate();
  const { id: consultantId } = useParams();

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [dates, setDates] = useState([]);
  const [times, setTimes] = useState([]);
  const [consultant, setConsultant] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch consultant + 14-day availability
  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${SERVER_URL}/api/user/getConsultantAvailabilityById/${consultantId}`
        );
        const availableDates = res.data.data || [];
        setDates(availableDates);
        setConsultant(res.data);
        
        // Find the first date with available slots
        const firstAvailableDate = availableDates.find(date => date.slots > 0);
        if (firstAvailableDate) {
          setSelectedDate(firstAvailableDate.date);
        } else if (availableDates.length > 0) {
          setSelectedDate(availableDates[0].date);
        }
      } catch (error) {
        console.error(error);
        toast.error("Failed to load availability.");
      } finally {
        setLoading(false);
      }
    };
    fetchAvailability();
  }, [consultantId]);

  // ✅ Fetch slots for a selected date (YYYY-MM-DD)
  useEffect(() => {
    const fetchTimeSlots = async () => {
      if (!selectedDate) return;

      // ✅ Clear previous times immediately before fetching new ones
      setTimes([]);
      setSelectedTime('');

      try {
        const res = await axios.get(
          `${SERVER_URL}/api/user/getConsultantAvailabilityById/${consultantId}?date=${selectedDate}`
        );

        const availableTimes = res.data.data || [];
        setTimes(availableTimes);

        // ✅ Only set default if new slots exist
        if (availableTimes.length > 0) {
          setSelectedTime(availableTimes[0]);
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to load time slots.');
      }
    };

    fetchTimeSlots();
  }, [consultantId, selectedDate]);

  // ✅ Handle date selection
  const handleDateSelect = (date) => {
    // Only allow selection if there are slots available
    const selectedDateInfo = dates.find(d => d.date === date.date);
    if (selectedDateInfo && selectedDateInfo.slots > 0) {
      setSelectedDate(date.date);
    } else {
      toast.error("No available slots for this date");
    }
  };

  // ✅ Continue button handler
  const handleContinue = () => {
    if (!selectedDate || !selectedTime) {
      toast.error("Please select both date and time.");
      return;
    }
    
    // Check if selected date has slots
    const selectedDateInfo = dates.find(d => d.date === selectedDate);
    if (!selectedDateInfo || selectedDateInfo.slots === 0) {
      toast.error("No available slots for the selected date.");
      return;
    }
    
    navigate("/online-meeting", {
      state: { consultantId, selectedDate, selectedTime },
    });
  };

  if (loading)
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen text-lg font-medium">
          Loading availability...
        </div>
      </DashboardLayout>
    );

  return (
    <DashboardLayout>
      <div className="min-h-screen p-6 text-black">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate(`/user/consultant-profile/${consultantId}`)}
            className="flex items-center gap-2 text-black font-medium hover:opacity-80 transition-opacity"
          >
            <ArrowLeft size={24} />
            Back to Profile
          </button>
          <div className="relative">
            <Bell size={24} className="text-blue-600 cursor-pointer hover:opacity-80" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[11px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
              3
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-lg">
          <div className="flex sm:flex-row flex-col-reverse justify-between items-start">
            <div className="p-[20px]">
              <p className="text-xl md:text-2xl font-semibold mb-1">Choose a Time</p>
              <p className="mb-6 text-[#808080] md:text-base text-sm font-medium">
                All times shown in your local time zone
              </p>
            </div>
            <div className="flex sm:mb-8 mb-3">
              <div className="flex items-center bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] rounded-bl-2xl rounded-tr-2xl overflow-hidden">
                <img
                  src={
                    consultant?.profile_picture
                      ? `${SERVER_URL}${consultant.profile_picture}`
                      : `https://i.pravatar.cc/150?img=${consultantId}`
                  }
                  alt={consultant?.fullName || 'Consultant'}
                  className="w-24 h-24 md:w-28 md:h-28 rounded-tr-2xl object-cover"
                />
                <div className="px-3 py-2 md:px-6 md:py-4 text-white">
                  <p className="text-2xl md:text-3xl font-semibold mb-0">
                    {consultant?.fullName || 'Consultant'}
                  </p>
                  <p className="md:text-base text-sm mb-0">{consultant?.specialty || 'Wellness & Lifestyle'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Date Section */}
          <div className="px-[20px]">
            <div className="mb-6">
              <div className="flex items-center justify-start mb-3">
                <p className="text-base md:text-xl font-medium mb-0">Select Date</p>
                <div className="flex items-center gap-1 md:gap-2 ml-4">
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <ChevronLeft size={24} />
                  </button>
                  <button className="text-gray-400 hover:text-gray-600 transition-colors">
                    <ChevronRight size={24} />
                  </button>
                  <span className="text-lg font-semibold">November</span>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 lg:gap-4 mb-5">
                {dates.map((date) => {
                  const hasSlots = date.slots > 0;
                  const isSelected = selectedDate === date.date;
                  const isToday = date.date === new Date().toISOString().split('T')[0];
                  
                  return (
                    <div
                      key={date.date}
                      onClick={() => handleDateSelect(date)}
                      className={`rounded-2xl p-1 text-center border-2 transition-all relative ${
                        hasSlots 
                          ? 'cursor-pointer hover:scale-[1.02] hover:shadow-md transition-transform duration-200' 
                          : 'cursor-not-allowed opacity-60'
                      } ${
                        isSelected
                          ? 'border-[#0040AB] bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white shadow-lg'
                          : hasSlots
                          ? 'border-gray-300 bg-[#EDF6FF] hover:border-[#0040AB]'
                          : 'border-gray-200 bg-gray-100'
                      }`}
                    >
                      {/* Today indicator */}
                      {isToday && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
                      )}
                      
                      {/* No slots indicator */}
                      {!hasSlots && (
                        <div className="absolute top-1 right-1">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        </div>
                      )}
                      
                      <div
                        className={`text-xs mb-1 ${
                          isSelected 
                            ? 'text-white/90' 
                            : hasSlots 
                            ? 'text-black/60' 
                            : 'text-gray-400'
                        }`}
                      >
                        {date.month || 'November'}
                      </div>
                      <div className="flex justify-center items-center gap-1">
                        <div className="text-3xl font-bold mb-1">{date.day}</div>
                        <div
                          className={`text-sm mb-1 ${
                            isSelected 
                              ? 'text-white' 
                              : hasSlots 
                              ? 'text-black' 
                              : 'text-gray-400'
                          }`}
                        >
                          {date.weekday}
                        </div>
                      </div>
                      <div 
                        className={`text-xs font-medium mx-auto w-16 rounded-full border ${
                          isSelected
                            ? 'bg-white/20 text-white border-white/50'
                            : hasSlots
                            ? 'bg-white text-black border-black'
                            : 'bg-gray-200 text-gray-500 border-gray-300'
                        }`}
                      >
                        {date.slots} {date.slots === 1 ? 'slot' : 'slots'}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Legend */}
              <div className="flex flex-wrap gap-4 items-center text-sm text-gray-600 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span>Today</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span>No slots</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#0040AB]"></div>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full border-2 border-gray-300 bg-[#EDF6FF]"></div>
                  <span>Available</span>
                </div>
              </div>
            </div>

            {/* Time Section */}
            <div>
              <p className="text-xl font-semibold mb-4">Select Time</p>
              {times.length === 0 ? (
                <div className="flex items-center gap-3">
                  <p className="text-gray-500">No time slots available for this date.</p>
                  {selectedDate && dates.find(d => d.date === selectedDate)?.slots === 0 && (
                    <button 
                      onClick={() => {
                        // Find next available date
                        const nextAvailable = dates.find(d => d.slots > 0);
                        if (nextAvailable) {
                          setSelectedDate(nextAvailable.date);
                          toast.success(`Selected next available date: ${nextAvailable.day} ${nextAvailable.weekday}`);
                        }
                      }}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm underline"
                    >
                      View next available date
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {times.map((time) => (
                    <div
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`cursor-pointer border-2 rounded-2xl px-5 py-1.5 font-medium transition-all hover:scale-105 ${
                        selectedTime === time
                          ? 'border-[#0040AB] bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white shadow-lg'
                          : 'border-gray-300 bg-white hover:border-[#0040AB]'
                      }`}
                    >
                      {time}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Continue Button */}
          <div className="flex justify-end">
            <button
              onClick={handleContinue}
              disabled={!selectedDate || !selectedTime || times.length === 0}
              style={{
                background:
                  'linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)',
              }}
              className={`cursor-pointer text-white font-medium text-lg m-[25px] px-12 py-3 rounded-xl transition-all ${
                (!selectedDate || !selectedTime || times.length === 0)
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:opacity-90 hover:shadow-lg'
              }`}
            >
              Continue
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}