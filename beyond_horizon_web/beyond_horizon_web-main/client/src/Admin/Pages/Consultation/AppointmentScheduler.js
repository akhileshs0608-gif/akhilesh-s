// import { faCalendar, faChevronLeft, faChevronRight, faClock, faPlus } from '@fortawesome/free-solid-svg-icons';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { useState } from 'react';

// export default function AppointmentScheduler() {
//   const [currentDate, setCurrentDate] = useState(new Date());
//   const [selectedDate, setSelectedDate] = useState(new Date());
//   const [selectedTime, setSelectedTime] = useState('11:00 AM');

//   const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
//   const getCalendarData = () => {
//     const year = currentDate.getFullYear();
//     const month = currentDate.getMonth();
    
//     const firstDay = new Date(year, month, 1);
//     const lastDay = new Date(year, month + 1, 0);
//     const startDate = new Date(firstDay);
//     startDate.setDate(startDate.getDate() - firstDay.getDay());
    
//     const calendarDays = [];
//     const current = new Date(startDate);
    
//     for (let week = 0; week < 6; week++) {
//       const weekDays = [];
//       for (let day = 0; day < 7; day++) {
//         if (current.getMonth() === month) {
//           weekDays.push(current.getDate());
//         } else {
//           weekDays.push(null);
//         }
//         current.setDate(current.getDate() + 1);
//       }
//       calendarDays.push(weekDays);
//     }
    
//     return calendarDays;
//   };

//   const navigateMonth = (direction) => {
//     const newDate = new Date(currentDate);
//     newDate.setMonth(newDate.getMonth() + direction);
//     setCurrentDate(newDate);
//   };

//   const formatMonthYear = () => {
//     return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
//   };

//   const isSelectedDate = (day) => {
//     if (!day) return false;
//     const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
//     return dateToCheck.toDateString() === selectedDate.toDateString();
//   };

//   const handleDateClick = (day) => {
//     if (!day) return;
//     const newSelectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
//     setSelectedDate(newSelectedDate);
//   };

//   const formatSelectedDate = () => {
//     return selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
//   };

//   const calendarDays = getCalendarData();

//   const morningTimes = ['9:00 AM', '10:00 AM', '10:30 AM', '10:40 AM', '11:00 AM', '11:30 AM', '12:00 PM'];
//   const eveningTimes = ['5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM'];

//   const TimeSlot = ({ time, isSelected, onClick }) => (
//     <div
//       onClick={() => onClick(time)}
//       className={`px-3 py-1.5 cursor-pointer rounded-lg border text-sm font-medium transition-colors ${
//         isSelected
//           ? 'bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] border-[#48B0E4] text-white'
//           : 'bg-white border-black/50 text-black/60 '
//       }`}
//     >
//       {time}
//     </div>
//   );


//   return (
//     <div className=" text-black ">
//       <div className=" px-3 py-6 relative">
//         <div className="flex justify-between items-center">
//           <div>
//             <p className="text-2xl font-semibold  mb-2">Nutrition Genetic</p>

//                <div className=" rounded-2xl   md:overflow-hidden">
//                 <div className="relative ">
//                   <img
//                     src="/assets/images/geneticist2.svg"
//                     alt="Geneticist"
//                     className="w-full min-h-40 h-full object-cover"
//                   />
//                   <div className="absolute top-8 left-8 ">
//                     <p className="mb-0 text-base md:text-xl font-medium text-black">
//                       Add slot in your schedule now
//                     </p>
//                     <div className="mt-[20px] cursor-pointer text-center w-52 bg-gradient-to-r from-[#48B0E4] to-[#0C4E91]  text-white px-3 py-2 rounded-lg flex justify-center items-center text-sm font-medium gap-2 transition-colors">
//               <FontAwesomeIcon icon={faPlus} />
//               Add Appointment
//               </div>  
//                   </div>                            
//                 </div>
//               </div>       
//           </div>
//         </div>
//       </div>

//       <div className="flex md:flex-row flex-col gap-3 py-[10px] px-[20px] ">
//         <div className="md:w-1/2 bg-white h-full p-[20px]  border-r border-gray-200">
//           <div className="flex items-center gap-2 mb-3">
//             <FontAwesomeIcon icon={faCalendar} className="text-gray-600" />
//             <span className="text-lg font-medium text-gray-900">DATE</span>
//           </div>

//           <div className="flex items-center mb-3 gap-3">
//             <button   onClick={() => navigateMonth(-1)} className="p-1 ">
//               <FontAwesomeIcon icon={faChevronLeft} className="text-gray-600" />
//             </button>
//               <button onClick={() => navigateMonth(1)} className="p-1">
//               <FontAwesomeIcon icon={faChevronRight} className="text-gray-600" />
//             </button>
//             <p className="text-lg font-medium mb-0 ml-4 ">{formatMonthYear()}</p>
//           </div>


//           {/* <div className="grid grid-cols-7 gap-1 ">
//             {daysOfWeek.map((day, index) => (
//               <div key={index} className="w-8 h-8 flex items-center justify-center text-sm font-medium text-gray-600 ">
//                 {day}
//               </div>
//             ))}
//             {calendarDays.flat().map((day, index) => (
//               <div
//                 key={index}
//                 onClick={() => day && setSelectedDate(day)}
//                 className={` w-8 h-8 flex items-center justify-center text-sm rounded-full transition-colors ${
//                   day === selectedDate
//                     ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
//                     : day
//                     ? 'text-gray-700 hover:bg-gray-100'
//                     : 'text-transparent'
//                 }`}
//               >
//                 {day}
//               </div>
//             ))}
//           </div> */}

//            <div className="grid grid-cols-7 gap-1 mb-4">
//             {daysOfWeek.map((day, index) => (
//               <div key={index} className="w-8 h-8 flex items-center justify-center text-sm font-medium text-gray-600">
//                 {day}
//               </div>
//             ))}
//             {calendarDays.flat().map((day, index) => (
//               <div
//                 key={index}
//                 onClick={() => handleDateClick(day)}
//                 className={`w-8 h-8 cursor-pointer flex items-center justify-center text-sm rounded-full transition-colors ${
//                   isSelectedDate(day)
//                     ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
//                     : day
//                     ? 'text-gray-700 hover:bg-gray-100'
//                     : 'text-transparent'
//                 }`}
//               >
//                 {day}
//               </div>
//             ))}
//           </div>
//         </div>


//         <div className="md:w-1/2">
//         <div className=' bg-white p-[20px]  '>
//           <div className=" flex items-center justify-between mb-2 ">
//             <div className="flex items-center gap-2 ">
//               <FontAwesomeIcon icon={faClock} className="text-gray-600" />
//               <span className="text-lg font-medium text-gray-900">Time</span>
//             </div>
//             <div className="text-[#0C4E91] cursor-pointer text-sm font-medium flex items-center gap-1">
//               <FontAwesomeIcon icon={faPlus} />
//               Add Slot
//             </div>
//           </div>

//           <div className='flex md:flex-row flex-col gap-3 items-center py-[15px] '>
//              <div className='flex items-center gap-2'>
//               <div className='bg-[#1ECB4F] w-3 h-3 rounded-full'/>
//               <p className='text-sm mb-0 '>Available</p>
//              </div>
//              <div className='flex items-center gap-2 opacity-50'>
//               <div className='bg-[#EE3239] w-3 h-3 rounded-full'/>
//               <p className='text-sm mb-0 '>Book</p>
//              </div>

//           </div>

//           <div className=" mb-2 ">
//             <p className="text-lg font-medium text-gray-900 mb-2">Morning</p>
//             <p className="text-sm text-gray-600 mb-2">9:00 Am to 12:00 Pm</p>
//             <div className="flex flex-wrap gap-3">
//               {morningTimes.map((time) => (
//                 <TimeSlot
//                   key={time}
//                   time={time}
//                   isSelected={selectedTime === time}
//                   onClick={setSelectedTime}
//                 />
//               ))}
//             </div>
//           </div>

//           <div className=" mb-2 ">
//             <p className="text-lg font-medium text-gray-900 mb-2">Evening</p>
//             <p className="text-sm text-gray-600 mb-4">5:00 Pm to 07:00 Pm</p>
//            <div className="flex flex-wrap gap-3">
//               {eveningTimes.map((time) => (
//                 <TimeSlot
//                   key={time}
//                   time={time}
//                   isSelected={selectedTime === time}
//                   onClick={setSelectedTime}
//                 />
//               ))}
//             </div>
//           </div>
//           </div>

//         <div className=' flex flex-col justify-end items-center py-3 '>
//            <div className="text-right mb-2">
//             <span className="text-lg font-medium text-gray-900">{formatSelectedDate()}</span>
//           </div>

//           <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
//             <FontAwesomeIcon icon={faClock} className="text-gray-600" />
//             <span>All time are in (UTC +04:00 ) Abu Dhabi, Muscat</span>
//           </div>

//           <div className="flex md:flex-row flex-col justify-end gap-3">
//             <div className="bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-7 py-1.5 rounded-xl font-medium transition-all duration-200 transform ">
//               Edit
//             </div>
//             <div className="bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white px-7 py-1.5 rounded-xl font-medium transition-all duration-200 transform ">
//               Save
//             </div>
//           </div>
//         </div>
//         </div>
//       </div>
//     </div>
//   );
// }







import { faCalendar, faChevronLeft, faChevronRight, faClock, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { SERVER_URL } from '../../../config/config';
import toast from 'react-hot-toast';

export default function AppointmentScheduler() {
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddSlot, setShowAddSlot] = useState(false);
  const [showAddAppointment, setShowAddAppointment] = useState(false);
  const [selectedTime, setSelectedTime] = useState('11:00 AM');
  const [slotStatus, setSlotStatus] = useState('available'); // 'available', 'booked', 'selected'
     const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [endTime, setEndTime] = useState();
  const [startTime, setStartTime] = useState();
  
  const [viewMode, setViewMode] = useState('editing'); // 'available', 'booking', 'editing'

const defaultMorningTimes = ['9:00 AM','9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM'];
const defaultEveningTimes = ['5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM'];

const [morningTimes, setMorningTimes] = useState(defaultMorningTimes);
const [eveningTimes, setEveningTimes] = useState(defaultEveningTimes);
const [slotStatuses, setSlotStatuses] = useState({});
const [appointmentDate, setAppointmentDate] = useState('');
const [appointmentTime, setAppointmentTime] = useState('');



  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
  const getCalendarData = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const calendarDays = [];
    const current = new Date(startDate);
    
    for (let week = 0; week < 6; week++) {
      const weekDays = [];
      for (let day = 0; day < 7; day++) {
        if (current.getMonth() === month) {
          weekDays.push(current.getDate());
        } else {
          weekDays.push(null);
        }
        current.setDate(current.getDate() + 1);
      }
      calendarDays.push(weekDays);
    }
    
    return calendarDays;
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const formatMonthYear = () => {
    return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const isSelectedDate = (day) => {
    if (!day) return false;
    const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return dateToCheck.toDateString() === selectedDate.toDateString();
  };

  const handleDateClick = (day) => {
    if (!day) return;
    const newSelectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(newSelectedDate);
  };

  const formatSelectedDate = () => {
    return selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  };

  const handleTimeClick = (time) => {
    if (viewMode === 'available') {
      // In editing mode, allow toggling between available and selected
      if (slotStatuses[time] === 'available') {
        setSlotStatuses(prev => ({ ...prev, [time]: 'selected' }));
      } else if (slotStatuses[time] === 'selected') {
        setSlotStatuses(prev => ({ ...prev, [time]: 'available' }));
      }
    } else {
      // In normal mode, only allow selecting available slots
      if (slotStatuses[time] === 'available') {
        setSelectedTime(time);
      }
    }
  };

  const toggleSlotStatus = (time) => {
    const currentStatus = slotStatuses[time];
    let newStatus;
    
    if (currentStatus === 'available') {
      newStatus = 'booked';
    } else if (currentStatus === 'booked') {
      newStatus = 'available';
    } else {
      newStatus = 'available';
    }
    
    setSlotStatuses(prev => ({ ...prev, [time]: newStatus }));
  };

  const calendarDays = getCalendarData();



  const TimeSlot = ({ time, status, onClick }) => {
    const getSlotStyles = () => {
      switch (status) {
        case 'selected':
          return 'bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] border-[#48B0E4] text-white';
        case 'booked':
          return 'bg-white border-red-400 text-red-500  opacity-75';
        case 'available':
        default:
          if (viewMode === 'editing') {
            return 'bg-white border-green-400 text-green-600 cursor-pointer hover:bg-green-50';
          }
          return 'bg-white border-gray-300 text-gray-600 cursor-pointer hover:bg-gray-50';
      }
    };

    const getSlotIcon = () => {
      if (viewMode === 'editing' && status !== 'booked') {
        return status === 'selected' ? '●' : '○';
      }
      return null;
    };

    return (
      <div
        onClick={() => onClick(time)}
        className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors flex items-center gap-1 ${getSlotStyles()}`}
      >
        {getSlotIcon() && <span className="text-xs">{getSlotIcon()}</span>}
        {time}
      </div>
    );
  };
// const handleAddSlot = async () => {
//   await axios.post('/api/slots', {
//     slot_date: selectedDate.toISOString().split('T')[0],
//     start_time: selectedTime,
//     end_time: selectedTime,
//   });
//   setShowAddSlot(false);
// };
const handleAddAppointment = async (e) => {
  e.preventDefault();

  if (!selectedUser) {
    toast.error('Please select a user');
    return;
  }

  try {
    const response = await axios.post(`${SERVER_URL}/api/admin/bookAppointment`, {
      user_id: selectedUser.id,
      appointment_date: appointmentDate, // use local modal state
      appointment_time: appointmentTime, // use local modal state
    });

    console.log('Appointment added:', response.data);
    toast.success('Appointment added successfully');

    // Refresh slots for the selected date
    if (appointmentDate) {
      getSlotsForDate(new Date(appointmentDate));
    }

    // Reset modal fields
    setAppointmentDate('');
    setAppointmentTime('');
    setSelectedUser(null);
    setQuery('');
    setShowAddAppointment(false);
  } catch (error) {
    console.error('Error adding appointment:', error);
    toast.error(error.response?.data?.message || 'Failed to add appointment');
  }
};


const handleAddSlot = async (e) => {
  e.preventDefault();
  try {
    const response = await axios.post(`${SERVER_URL}/api/admin/addSlot`, {
      slot_date: selectedDate.toLocaleDateString('en-CA'), // ✅ Fix timezone issue
      start_time: e.target[0].value,
      end_time: e.target[1].value,
      status: 'available'
    });
    console.log('Slot added:', response.data);
    toast.success('Slot added successfully');
    getSlotsForDate(selectedDate); // ✅ Refresh slots after adding
  } catch (error) {
    console.error('Error adding slot:', error);
    toast.error(error.response?.data?.message || 'Failed to add slot');
  } finally {
    setShowAddSlot(false);
  }
};

const getSlotsForDate = async (date) => {
  try {
    const formattedDate = date .toLocaleDateString('en-CA');
    const response = await axios.get(`${SERVER_URL}/api/admin/getSlots?date=${formattedDate}`);
    const slots = response.data;

    const updatedStatuses = {};
    let updatedMorning = [...defaultMorningTimes]; // always start fresh
    let updatedEvening = [...defaultEveningTimes]; // always start fresh

    // Set default slots as available first
    defaultMorningTimes.concat(defaultEveningTimes).forEach((time) => {
      updatedStatuses[time] = 'available';
    });

    // Process slots from API
    slots.forEach((slot) => {
      // Convert DB time (24hr) to 12hr format
      const [hours, minutes] = slot.start_time.split(':');
      const hour = parseInt(hours, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = hour % 12 || 12;
      const formattedTime = `${formattedHour}:${minutes} ${ampm}`;

      // Mark status from DB
      updatedStatuses[formattedTime] = slot.status;

      // If slot not in default lists, add it only for this date
      if (!updatedMorning.includes(formattedTime) && !updatedEvening.includes(formattedTime)) {
        if (hour < 12) {
          updatedMorning.push(formattedTime);
        } else {
          updatedEvening.push(formattedTime);
        }
      }
    });

    // Helper: Sort times chronologically
    const sortTimes = (times) => {
      return times.sort((a, b) => {
        const toMinutes = (t) => {
          const [h, mPart] = t.split(':');
          const m = parseInt(mPart);
          const ampm = mPart.split(' ')[1];
          let hours = parseInt(h);
          if (ampm === 'PM' && hours !== 12) hours += 12;
          if (ampm === 'AM' && hours === 12) hours = 0;
          return hours * 60 + m;
        };
        return toMinutes(a) - toMinutes(b);
      });
    };

    updatedMorning = sortTimes(updatedMorning);
    updatedEvening = sortTimes(updatedEvening);

    // Update states
    setMorningTimes(updatedMorning);
    setEveningTimes(updatedEvening);
    setSlotStatuses(updatedStatuses);

  } catch (error) {
    console.error('Error fetching slots:', error);
    toast.error('Failed to fetch slots');
  }
};



useEffect(() => {
    getSlotsForDate(selectedDate);
  }, [selectedDate]);

  // Fetch suggestions when query changes
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = setTimeout(() => {
      axios
        .get(`${SERVER_URL}/api/admin/users/suggestions?query=${query}`)
        .then((res) => setSuggestions(res.data.data))
        .catch(() => setSuggestions([]));
    }, 300); // debounce API call

    return () => clearTimeout(fetchSuggestions);
  }, [query]);

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setQuery(user.full_name || user.email);
    setSuggestions([]);
  };

  const handleSaveSlots = async () => {
  try {
    const formattedDate = selectedDate.toLocaleDateString('en-CA');;

    // Find selected slots
    const selectedSlots = Object.keys(slotStatuses).filter(
      (time) => slotStatuses[time] === 'selected'
    );

    if (selectedSlots.length === 0) {
      toast.info('No slots selected to update');
      return;
    }

    // Update each selected slot
    for (const time of selectedSlots) {
      await axios.put(`${SERVER_URL}/api/admin/updateSlot`, {
        date: formattedDate,
        start_time: convertTo24Hour(time), // Convert to DB format
        status: slotStatus, // Or 'booked', based on your UI logic
      });
    }

    toast.success('Slots updated successfully');

    // Refresh slot list after saving
    getSlotsForDate(selectedDate);

    // Exit editing mode
  setViewMode('editing')
  } catch (error) {
    console.error('Error updating slots:', error);
    toast.error(error.response?.data?.message || 'Failed to update slots');
  }
};
const convertTo24Hour = (time) => {
  const [hourMin, period] = time.split(' ');
  let [hours, minutes] = hourMin.split(':');
  hours = parseInt(hours, 10);

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${minutes}:00`;
};

  return (
    <div className="text-black">
 <Modal
      show={showAddAppointment}
      onHide={() => setShowAddAppointment(false)}
      centered
    >
      <Modal.Header closeButton>
        <Modal.Title>Add Appointment</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={(e) => handleAddAppointment(e, selectedUser)}>
          {/* User Search Input */}
          <div className="mb-3 position-relative">
            <label className="form-label">Select User</label>
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, or phone..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedUser(null);
              }}
              required
            />

            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <ul
                className="list-group position-absolute w-100"
                style={{
                  maxHeight: "200px",
                  overflowY: "auto",
                  zIndex: 1000,
                }}
              >
                {suggestions.map((user) => (
                  <li
                    key={user.id}
                    className="list-group-item list-group-item-action"
                    onClick={() => handleSelectUser(user)}
                    style={{ cursor: "pointer" }}
                  >
                    <strong>{user.full_name || "Unnamed User"}</strong>
                    <br />
                    <small className="text-muted">{user.email}</small>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Appointment Date */}
<div className="mb-3">
  <label className="form-label">Date</label>
  <input
    type="date"
    className="form-control"
    value={appointmentDate}
    onChange={(e) => setAppointmentDate(e.target.value)}
    required
  />
</div>

{/* Appointment Time */}
<div className="mb-3">
  <label className="form-label">Time</label>
  <input
    type="time"
    className="form-control"
    value={appointmentTime}
    onChange={(e) => setAppointmentTime(e.target.value)}
    required
  />
</div>

          <Button
            variant="primary"
            type="submit"
            disabled={!selectedUser} // prevent submission if user not selected
          >
            Add Appointment
          </Button>
        </form>
      </Modal.Body>
    </Modal>

      {/* Add Slot Modal */}
      <Modal show={showAddSlot} onHide={() => setShowAddSlot(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Slot</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleAddSlot}>
            <div className="mb-3">
              <label className="form-label">Start Time</label>
              <input type="time" className="form-control" required />
            </div>
            <div className="mb-3">
              <label className="form-label">End Time</label>
              <input type="time" className="form-control" required />
            </div>
            <Button variant="primary" type="submit">Add Slot</Button>
          </form>
        </Modal.Body>
      </Modal>

      <div className="px-3 py-6 relative">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-semibold mb-2">Nutrition Genetic</p>
            <div className="rounded-2xl md:overflow-hidden">
              <div className="relative">
                <img
                  src="/assets/images/geneticist2.svg"
                  alt="Geneticist"
                  className="w-full min-h-40 h-full object-cover"
                />
                <div className="absolute top-8 left-8">
                  <p className="mb-0 text-base md:text-xl font-medium text-black">
                    Add slot in your schedule now
                  </p>
                  <div
                  onClick={() => setShowAddAppointment(true)}
                   className="mt-[20px] cursor-pointer text-center w-52 bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-3 py-2 rounded-lg flex justify-center items-center text-sm font-medium gap-2 transition-colors">
                    <FontAwesomeIcon icon={faPlus} />
                    Add Appointment
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  
      <div className="flex md:flex-row flex-col gap-3 py-[10px] px-[20px]">
        <div className="md:w-1/2 bg-white h-full p-[20px] border-r border-gray-200">
          <div className="flex items-center gap-2 mb-3">
            <FontAwesomeIcon icon={faCalendar} className="text-gray-600" />
            <span className="text-lg font-medium text-gray-900">DATE</span>
          </div>

          <div className="flex items-center mb-3 gap-3">
            <button onClick={() => navigateMonth(-1)} className="p-1">
              <FontAwesomeIcon icon={faChevronLeft} className="text-gray-600" />
            </button>
            <button onClick={() => navigateMonth(1)} className="p-1">
              <FontAwesomeIcon icon={faChevronRight} className="text-gray-600" />
            </button>
            <p className="text-lg font-medium mb-0 ml-4">{formatMonthYear()}</p>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4">
            {daysOfWeek.map((day, index) => (
              <div key={index} className="w-8 h-8 flex items-center justify-center text-sm font-medium text-gray-600">
                {day}
              </div>
            ))}
            {calendarDays.flat().map((day, index) => (
              <div
                key={index}
                onClick={() => handleDateClick(day)}
                className={`w-8 h-8 cursor-pointer flex items-center justify-center text-sm rounded-full transition-colors ${
                  isSelectedDate(day)
                    ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
                    : day
                    ? 'text-gray-700 hover:bg-gray-100'
                    : 'text-transparent'
                }`}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div className="md:w-1/2">
          <div className="bg-white p-[20px]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FontAwesomeIcon icon={faClock} className="text-gray-600" />
                <span className="text-lg font-medium text-gray-900">Time</span>
              </div>
              <div
              onClick={() => setShowAddSlot(true)}
               className="text-[#0C4E91] cursor-pointer text-sm font-medium flex items-center gap-1">
                <FontAwesomeIcon icon={faPlus} />
                Add Slot
              </div>
            </div>

            {viewMode !== 'editing' && (
              <div className="flex md:flex-row flex-col gap-3 items-center py-[15px]">
                <div className="flex items-center gap-2">
                  <div className="bg-[#1ECB4F] w-3 h-3 rounded-full" />
                  <p className="text-sm mb-0">Available</p>
                </div>
                <div className="flex items-center gap-2 opacity-50">
                  <div className="bg-[#EE3239] w-3 h-3 rounded-full" />
                  <p className="text-sm mb-0">Book</p>
                </div>
              </div>
            )}

            <div className="mb-2">
  <p className="text-lg font-medium text-gray-900 mb-2">Morning</p>
  <p className="text-sm text-gray-600 mb-2">9:00 AM to 12:00 PM</p>
  <div className="flex flex-wrap gap-3">
    {morningTimes.map((time) => (
      <TimeSlot
        key={time}
        time={time}
        status={slotStatuses[time] || 'available'}  // Dynamic status
        onClick={handleTimeClick}
      />
    ))}
  </div>
</div>

<div className="mb-2">
  <p className="text-lg font-medium text-gray-900 mb-2">Evening</p>
  <p className="text-sm text-gray-600 mb-4">5:00 PM to 07:00 PM</p>
  <div className="flex flex-wrap gap-3">
    {eveningTimes.map((time) => (
      <TimeSlot
        key={time}
        time={time}
        status={slotStatuses[time] || 'available'}  // Dynamic status
        onClick={handleTimeClick}
      />
    ))}
  </div>
</div>

          </div>

          <div className="flex flex-col justify-end items-center py-3">
            <div className="text-right mb-2">
              <span className="text-lg font-medium text-gray-900">{formatSelectedDate()}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <FontAwesomeIcon icon={faClock} className="text-gray-600" />
              <span>All time are in (UTC +04:00) Abu Dhabi, Muscat</span>
            </div>

            {viewMode === 'editing' ? (
              <div className="flex md:flex-row flex-col justify-end ">
                <div 
                  onClick={() => setViewMode('available')}
                  className="cursor-pointer bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-7 py-1.5 rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
                >
                  Edit slot
                </div>
                
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex md:flex-row flex-col justify-center gap-3 mb-2">
                  <div 
                    onClick={() => setSlotStatus('available')}
                    className={`cursor-pointer px-6 py-2 rounded-xl font-medium transition-all ${
                      slotStatus === 'available' 
                        ? 'bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Available
                  </div>
                  <div 
                    onClick={() => setSlotStatus('booked')}
                    className={`cursor-pointer px-6 py-2 rounded-xl font-medium transition-all ${
                      slotStatus === 'booked' 
                        ? 'bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white' 
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Booked
                  </div>
                </div>
                <div className="flex justify-center flex-wrap gap-3">
                  <div 
                    onClick={() => setViewMode('available')}
                    className="cursor-pointer bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] text-white px-7 py-1.5 rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
                  >
                    Back to Edit
                  </div>
                 <div
  onClick={handleSaveSlots}
  className="cursor-pointer bg-gradient-to-r from-[#48B0E4] via-[#0C4E91] to-[#EE3239] text-white px-7 py-1.5 rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
>
  Save
</div>

                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
