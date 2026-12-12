// import { faCalendar, faCheck, faChevronLeft, faChevronRight, faClock } from '@fortawesome/free-solid-svg-icons';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import React, { useState } from 'react';

// const GeneticistBooking = () => {
//   const [selectedDate, setSelectedDate] = useState(18);
//   const [selectedTime, setSelectedTime] = useState('11:30 AM');
//   const [currentDate, setCurrentDate] = useState(new Date(2025, 6, 1));

//   const timeSlots = ['10:00 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM'];

//   const getCalendarDays = (date) => {
//     const year = date.getFullYear();
//     const month = date.getMonth();

//     const firstDay = new Date(year, month, 1);
//     const lastDay = new Date(year, month + 1, 0);
//     const daysInMonth = lastDay.getDate();
//     const startingDayOfWeek = firstDay.getDay();

//     const days = [];

//     for (let i = 0; i < startingDayOfWeek; i++) {
//       days.push({ day: '', disabled: true, date: null });
//     }

//     for (let day = 1; day <= daysInMonth; day++) {
//       const currentDay = new Date(year, month, day);
//       const today = new Date();
//       const isPast = currentDay < new Date(today.getFullYear(), today.getMonth(), today.getDate());

//       days.push({
//         day,
//         disabled: isPast,
//         date: currentDay,
//         isToday: currentDay.toDateString() === today.toDateString()
//       });
//     }

//     return days;
//   };

//   const navigateMonth = (direction) => {
//     setCurrentDate(prevDate => {
//       const newDate = new Date(prevDate);
//       newDate.setMonth(prevDate.getMonth() + direction);
//       return newDate;
//     });
//   };

//   const formatMonthYear = (date) => {
//     return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
//   };

//   const calendarDays = getCalendarDays(currentDate);
//   return (
//     <div className=" w-full p-[20px] ">
//       <p className="text-2xl font-semibold text-gray-800 mb-8">Geneticist Counselling Session</p>

//       <div className="w-full flex md:flex-row flex-col gap-8 ">
//         <div className="flex-1">
//           <div className="bg-white border border-[#0C4E91] shadow-md rounded-3 border mb-4 relative ">
//             <div className=' bg-[#0C4E91] h-2 w-full absolute top-0 rounded-t-lg '></div>
//             <div className='p-5'>
//               <div className="flex items-center justify-between mb-4 ">
//                 <p className="text-xl font-semibold text-gray-800 mb-0">Virtual Genetic Counselling</p>
//                 <div className="w-6 h-6 bg-[#0C4E91] rounded-5 flex items-center justify-center">
//                   <FontAwesomeIcon icon={faCheck} className=' text-white ' />
//                 </div>
//               </div>
//               <div className=' w-full flex jusitfy-between items-center gap-10 mb-2 '>
//                 <p className="text-black/50 ">Grab some time with us for an appointment</p>
//                 <button className=" whitespace-nowrap text-[#0C4E91] underline hover:underline text-sm">Read more</button>
//               </div>

//               <div className="flex items-center gap-2 mt-4">
//                 <span className="text-gray-800 font-medium">1 hour</span>
//                 <i class="fa-solid fa-globe"></i>
//               </div>
//             </div>
//           </div>

//           <div className="bg-gray-200 rounded-5 px-5 py-1.5 my-4">
//             <div className="text-center">
//               <p className="mb-0">Booking for <span className="font-semibold text-black">Virtual Genetic Counselling</span></p>
//             </div>
//           </div>

//           <div>
//             <p className=" text-center font-semibold text-black  mt-2">July 18</p>
//           </div>

//           <div className="flex justify-center items-center text-black gap-2 text-sm mt-6 mb-10 ">
//             <FontAwesomeIcon icon={faClock} />
//             <span>All time are in (UTC +04:00 ) Abu Dhabi, Muscat</span>
//           </div>

//           <div className=' flex justify-center '>
//             <button className=" w-[90%] md:w-[70%] mx-auto bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2.5 px-8 rounded-4 transition-all duration-300 transform hover:scale-105  ">
//               Book Now
//             </button>
//           </div>
//         </div>

//         <div className="flex-1 space-y-3 ">
//           <div className="bg-white rounded-3 p-3 ">
//             <div className="flex items-center justify-start mb-2 ">
//               <FontAwesomeIcon icon={faCalendar} className="w-5 h-5 text-gray-600 mr-2" />
//               <span className="font-medium text-gray-800">DATE</span>
//               <div className="w-5"></div>
//             </div>

//             <div className="flex items-center justify-start gap-2 mb-3 ">
//               <button
//                 className="p-1 hover:bg-gray-100 rounded"
//                 onClick={() => navigateMonth(-1)}
//               >
//                 <FontAwesomeIcon icon={faChevronLeft} className=" " />
//               </button>
//               <button
//                 className="p-1 hover:bg-gray-100 rounded"
//                 onClick={() => navigateMonth(1)}
//               >
//                 <FontAwesomeIcon icon={faChevronRight} className=" " />
//               </button>
//               <p className="font-medium ml-3 mb-0 text-black">{formatMonthYear(currentDate)}</p>

//             </div>

//             <div className="grid grid-cols-7 gap-1 ">
//               {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
//                 <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
//                   {day}
//                 </div>
//               ))}
//             </div>

//             <div className="grid grid-cols-7 place-items-center gap-1">
//               {calendarDays.map((date, index) => (
//                 <button
//                   key={index}
//                   onClick={() => date.day && !date.disabled && setSelectedDate(date.day)}
//                   disabled={date.disabled || !date.day}
//                   className={`
//                     h-8 w-8 text-sm text-center rounded-5 flex items-center justify-center transition-colors
//                     ${date.day === selectedDate
//                       ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
//                       : date.disabled || !date.day
//                         ? 'text-gray-300 cursor-not-allowed'
//                         : date.isToday
//                           ? 'bg-gray-200 text-gray-800 font-semibold'
//                           : 'text-gray-700 hover:bg-gray-100'
//                     }
//                   `}
//                 >
//                   {date.day || ''}
//                 </button>
//               ))}
//             </div>
//           </div>


//           <div className="bg-white rounded-3 py-3 px-10  ">
//             <div className="flex items-center justify-start mb-4">
//               <FontAwesomeIcon icon={faClock} className="w-5 h-5 text-gray-600 mr-2" />
//               <span className="font-medium text-gray-800">TIME</span>
//             </div>

//             <div className="grid grid-cols-3 gap-3">
//               {timeSlots.map((time) => (
//                 <button
//                   key={time}
//                   onClick={() => setSelectedTime(time)}
//                   className={`
//                     py-2 px-3 rounded-3 text-sm border transition-all
//                     ${selectedTime === time
//                       ? 'bg-[#48B0E4] text-white '
//                       : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300'
//                     }
//                   `}
//                 >
//                   {time}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default GeneticistBooking;


import { faCalendar, faCheck, faChevronLeft, faChevronRight, faClock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../../config/config';

const GeneticistBooking = ({ category }) => {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [availableSlots, setAvailableSlots] = useState([]);

  const token = localStorage.getItem("token");

  const fetchAvailableSlots = async (date) => {
    try {
      const formattedDate = date.toLocaleDateString('en-CA');
      const res = await axios.get(`${SERVER_URL}/api/user/getAvailableSlots`, {
        params: { category, date: formattedDate },
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log(res.data);
      
      setAvailableSlots(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch available slots');
      console.error(error);
    }
  };

  useEffect(() => {
    if (selectedDate) {
      fetchAvailableSlots(new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate));
    }
  }, [selectedDate]);

  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push({ day: '', disabled: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDay = new Date(year, month, day);
      const today = new Date();
      const isPast = currentDay < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      days.push({
        day,
        disabled: isPast,
        isToday: currentDay.toDateString() === today.toDateString()
      });
    }
    return days;
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const formatMonthYear = (date) => date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) {
      toast.error('Please select date and time');
      return;
    }
    try {
      const appointmentDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate).toLocaleDateString('en-CA');
      const response = await axios.post(
        `${SERVER_URL}/api/user/bookAppointment`,
        {
          category,
          appointment_date: appointmentDate,
          appointment_time: selectedTime,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Appointment booked successfully!");
      console.log("Response:", response.data);
      setSelectedDate(null);
      setSelectedTime(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    }
  };

  const calendarDays = getCalendarDays();

  const convertTo12h = (time) => {
    const [h, m] = time.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hr = h % 12 || 12;
    return `${hr}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  return (
    <div className=" w-full pb-[20px] px-[20px] ">
      <p className="text-2xl font-semibold text-gray-800 mb-8">{category.charAt(0).toUpperCase() + category.slice(1)} Counselling Session</p>

      <div className="w-full flex md:flex-row flex-col gap-8 ">
        <div className="flex-1">
          <div className="bg-white border border-[#0C4E91] shadow-md rounded-3 border mb-4 relative ">
            <div className=' bg-[#0C4E91] h-2 w-full absolute top-0 rounded-t-lg '></div>
            <div className='p-5'>
              <div className="flex items-center mb-4">
                <p className="text-xl font-semibold text-gray-800 mb-0">Virtual {category.charAt(0).toUpperCase() + category.slice(1)} Counselling</p>
                <div className="">
                  <FontAwesomeIcon icon={faCheck} className=' text-white ' />
                </div>
              </div>
              <div className=' w-full flex jusitfy-between items-center gap-10 mb-2 '>
                <p className="text-black/50 ">Grab some time with us for an appointment</p>
                <button className=" whitespace-nowrap text-[#0C4E91] underline hover:underline text-sm">Read more</button>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <span className="text-gray-800 font-medium">1 hour</span>
                <i class="fa-solid fa-globe"></i>
              </div>
            </div>
          </div>

          <div className="bg-gray-200 rounded-5 px-5 py-1.5 my-4">
            <div className="text-center">
              <p className="mb-0">Booking for <span className="font-semibold text-black">Virtual {category.charAt(0).toUpperCase() + category.slice(1)} Counselling</span></p>
            </div>
          </div>

          <div>
            <p className=" text-center font-semibold text-black  mt-2">{selectedDate ? `${currentDate.toLocaleString('default', { month: 'long' })} ${selectedDate}` : 'Select a date'}</p>
          </div>

          <div className="flex justify-center items-center text-black gap-2 text-sm mt-6 mb-10 ">
            <FontAwesomeIcon icon={faClock} />
            <span>All time are in (UTC +04:00 ) Abu Dhabi, Muscat</span>
          </div>

          <div className=' flex justify-center '>
            <button onClick={handleBook} className=" w-[90%] md:w-[70%] mx-auto bg-gradient-to-r from-[#48B0E4] via-[#0A4E92] to-[#EE3238] text-white font-semibold py-2.5 px-8 rounded-4 transition-all duration-300 transform hover:scale-105  ">
              Book Now
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 ">
          <div className="bg-white rounded-3 p-3 ">
            <div className="flex items-center justify-start mb-2 ">
              <FontAwesomeIcon icon={faCalendar} className="w-5 h-5 text-gray-600 mr-2" />
              <span className="font-medium text-gray-800">DATE</span>
              <div className="w-5"></div>
            </div>

            <div className="flex items-center justify-start gap-2 mb-3 ">
              <button
                className="p-1 hover:bg-gray-100 rounded"
                onClick={() => navigateMonth(-1)}
              >
                <FontAwesomeIcon icon={faChevronLeft} className=" " />
              </button>
              <button
                className="p-1 hover:bg-gray-100 rounded"
                onClick={() => navigateMonth(1)}
              >
                <FontAwesomeIcon icon={faChevronRight} className=" " />
              </button>
              <p className="font-medium ml-3 mb-0 text-black">{formatMonthYear(currentDate)}</p>

            </div>

            <div className="grid grid-cols-7 gap-1 ">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 place-items-center gap-1">
              {calendarDays.map((date, index) => (
                <button
                  key={index}
                  onClick={() => date.day && !date.disabled && setSelectedDate(date.day)}
                  disabled={date.disabled || !date.day}
                  className={`
                    h-8 w-8 text-sm text-center rounded-5 flex items-center justify-center transition-colors
                    ${date.day === selectedDate
                      ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
                      : date.disabled || !date.day
                        ? 'text-gray-300 cursor-not-allowed'
                        : date.isToday
                          ? 'bg-gray-200 text-gray-800 font-semibold'
                          : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  {date.day || ''}
                </button>
              ))}
            </div>
          </div>


          <div className="bg-white rounded-3 p-3 ">
            <div className="flex items-center justify-start mb-4">
              <FontAwesomeIcon icon={faClock} className="w-5 h-5 text-gray-600 mr-2" />
              <span className="font-medium text-gray-800">TIME</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {availableSlots.map((slot) => (
                <button
                  key={slot.appointment_time}
                  onClick={() => setSelectedTime(slot.appointment_time)}
                  className={`
                    py-2 px-3 rounded-3 text-sm border transition-all
                    ${selectedTime === slot.appointment_time
                      ? 'bg-[#48B0E4] text-white '
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300'
                    }
                  `}
                >
                  {convertTo12h(slot.appointment_time)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneticistBooking;