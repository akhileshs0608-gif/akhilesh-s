import React, { useState } from "react";

const CalendarPopup = ({ onClose, onSelectDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const daysOfWeek = ["S", "M", "T", "W", "T", "F", "S"];

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  const handleDateClick = (day) => {
    if (!day) return;
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const date = String(day).padStart(2, "0");
    const formatted = `${year}-${month}-${date}`;

    setSelectedDate(formatted);
    onSelectDate(formatted); // pass selected date back to parent
    onClose(); // close popup
  };
   const hanldeClearDate = () => {
    setSelectedDate(null);
    onSelectDate(null);
    onClose();
  }
  const days = getDaysInMonth(currentDate);
  const currentMonth = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-5 w-full border-2 border-black">
      {/* Header */}
      <div className="flex justify-between items-center mb-3">
        <button onClick={handlePrevMonth}>
          <i className="fa-solid fa-chevron-left"></i>
        </button>
        <h2 className="font-semibold">
          {currentMonth} {currentYear}
        </h2>
        <button onClick={handleNextMonth}>
          <i className="fa-solid fa-chevron-right"></i>
        </button>
      </div>

      {/* Days of week */}
      <div className="grid grid-cols-7 text-center font-semibold text-sm mb-1">
        {daysOfWeek.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, i) => (
          <div
            key={i}
            onClick={() => handleDateClick(day)}
            className={`w-8 h-8 flex items-center justify-center rounded-full cursor-pointer transition-all
              ${!day ? "invisible" : ""}
              ${selectedDate?.endsWith(String(day).padStart(2, "0"))
                ? "bg-[#0B214C] text-white"
                : "hover:bg-gray-200"
              }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Close Button */}
      <div className="flex justify-center mt-4">
        <button
          onClick={onClose}
          className="px-6 py-1.5 rounded-lg text-white font-medium"
          style={{
            background:
              "linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)",
          }}
        >
          Close
        </button>
        <div className="px-6 py-1.5 rounded-lg text-white font-medium ml-4 cursor-pointer"
          style={{
            background:
              "linear-gradient(243.25deg, #888888 24.55%, #444444 74.14%)",
          }}
          onClick={hanldeClearDate}
        >
          Clear
        </div>
      </div>
    </div>
  );
};

export default CalendarPopup;
