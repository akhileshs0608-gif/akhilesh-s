import { faCalendar, faChevronLeft, faChevronRight, faClock, faPlus, faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import { SERVER_URL } from '../../../config/config';
import TimeZone from '../../../config/TimeZone.json';
import toast from 'react-hot-toast';

export default function GeneticConsultation() {

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showAddAppointment, setShowAddAppointment] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);

    const [name, setName] = useState(null);
    const [email, setEmail] = useState(null);

    const [appointments, setAppointments] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);

    const browserTZ = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', []);
    const [appointmentDate, setAppointmentDate] = useState('');
    const [appointmentTime, setAppointmentTime] = useState('');
    const [appointmentTZ, setAppointmentTZ] = useState(browserTZ);
    const [meetingLink, setMeetingLink] = useState('');
    const [cancelReason, setCancelReason] = useState('');

    const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    const timeOptions = useMemo(() => {
        const pad = (n) => String(n).padStart(2, '0');
        const to12h = (h, m) => {
            const ampm = h >= 12 ? 'PM' : 'AM';
            const hr = h % 12 || 12;
            return `${hr}:${pad(m)} ${ampm}`;
        };
        const build = (startH, startM, endH, endM) => {
            const out = [];
            let h = startH, m = startM;
            while (h < endH || (h === endH && m <= endM)) {
                out.push({ label: to12h(h, m), value: `${pad(h)}:${pad(m)}` });
                m += 30;
                if (m >= 60) { h++; m -= 60; }
            }
            return out;
        };
        return [...build(9, 0, 11, 30), ...build(17, 0, 18, 30)];
    }, []);

    const convertTo12h = (time) => {
        const [h, m] = time.split(':').map(Number);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hr = h % 12 || 12;
        return `${hr}:${String(m).padStart(2, '0')} ${ampm}`;
    };

    const getTzAbbr = (tzValue) => {
        const tz = TimeZone.find(({ value }) => value === tzValue);
        return tz ? tz.label.split(')')[0] + ')' : 'UTC';
    };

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
                weekDays.push(current.getMonth() === month ? current.getDate() : null);
                current.setDate(current.getDate() + 1);
            }
            calendarDays.push(weekDays);
        }
        return calendarDays;
    };

    const calendarDays = getCalendarData();

    const navigateMonth = (direction) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + direction);
        setCurrentDate(newDate);
    };

    const formatMonthYear = () =>
        currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const isSelectedDate = (day) => {
        if (!day) return false;
        const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        return dateToCheck.toDateString() === selectedDate.toDateString();
    };

    const handleDateClick = (day) => {
        if (!day) return;
        const clicked = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(clicked);
    };

    const formatSelectedDate = () =>
        selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

    const fetchDayAppointments = async (dateObj) => {
        try {
            let category = 'genetic'
            const res = await axios.get(`${SERVER_URL}/api/admin/getAppointments?category=${category}`);
            console.log(res);

            const formattedDate = dateObj.toLocaleDateString('en-CA');
            const rows = res.data.data || [];
            const filtered = rows
                .filter(r => r.appointment_date === formattedDate && r.category === category)
                .map(appointment => ({
                    ...appointment,
                    status: new Date(`${appointment.appointment_date}T${appointment.appointment_time}`) < new Date() && appointment.status === 'available' ? 'expired' : appointment.status
                }));
            setAppointments(filtered);
        } catch (e) {
            console.error('Failed to fetch appointments', e);
            setAppointments([]);
        }
    };

    useEffect(() => {
        fetchDayAppointments(selectedDate);
        setAppointmentDate(selectedDate.toLocaleDateString('en-CA'));
    }, [selectedDate]);

    const getSelectedDayTimes = () => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const isToday = selectedDate.toDateString() === today.toDateString();

        let filteredAppointments = appointments;

        if (isToday) {
            filteredAppointments = appointments.filter(a => {
                const slotTime = new Date(`${a.appointment_date}T${a.appointment_time}`);
                return slotTime >= now || a.status !== 'available';
            });
        }

        return filteredAppointments.map(a => ({
            label: `${convertTo12h(a.appointment_time)} ${getTzAbbr(a.timezone)}`,
            value: a.appointment_time.slice(0, 5),
            status: a.status
        }));
    };

    const handleAddAppointment = async (e) => {
        e.preventDefault();

        // ✅ Frontend validation
        if (!name.trim()) {
            toast.error("Name is required");
            return;
        }

        if (!email.trim()) {
            toast.error("Email is required");
            return;
        }

        // ✅ Email format check
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            toast.error("Please enter a valid email");
            return;
        }

        if (!appointmentDate) {
            toast.error("Please select a date");
            return;
        }

        if (!appointmentTime) {
            toast.error("Please select a time");
            return;
        }

        if (!appointmentTZ) {
            toast.error("Please select a timezone");
            return;
        }

        if (!meetingLink.trim()) {
            toast.error("Meeting link is required");
            return;
        }

        try {
            await axios.post(`${SERVER_URL}/api/admin/createAppointment`, {
                name,
                email,
                appointment_date: appointmentDate,
                appointment_time: appointmentTime,
                timezone: appointmentTZ,
                meeting_link: meetingLink,
                category: "genetic",
            });

            toast.success("Appointment slot created");

            // ✅ Reset form
            setShowAddAppointment(false);
            setAppointmentTime("");
            setMeetingLink("");
            setName("");
            setEmail("");
            fetchDayAppointments(selectedDate);
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to create appointment";
            toast.error(msg);
            console.error(error);
        }
    };

    const handleEditAppointment = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`${SERVER_URL}/api/admin/editAppointment/${selectedSlot.id}`, {
                appointment_date: appointmentDate,
                appointment_time: appointmentTime
            });
            toast.success('Appointment updated');
            setShowEditModal(false);
            fetchDayAppointments(selectedDate);
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to update appointment';
            toast.error(msg);
        }
    };

    const handleCancelAppointment = async () => {
        if (!cancelReason) {
            toast.error('Please provide a cancellation reason');
            return;
        }
        try {
            await axios.put(`${SERVER_URL}/api/admin/cancelAppointment/${selectedSlot.id}`, {
                reason: cancelReason
            });
            toast.success("Appointment canceled");
            setShowEditModal(false);
            setCancelReason('');
            fetchDayAppointments(selectedDate);
        } catch (e) {
            toast.error("Failed to cancel appointment");
        }
    };

    const handleDeleteAppointment = async () => {
        try {
            await axios.delete(`${SERVER_URL}/api/admin/deleteAppointment/${selectedSlot.id}`);
            toast.success("Appointment deleted");
            setShowEditModal(false);
            fetchDayAppointments(selectedDate);
        } catch (e) {
            toast.error("Failed to delete appointment");
        }
    };

    const minDateForPicker = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toLocaleDateString('en-CA');
    }, []);

    return (
        <div className="text-black">

            <Modal show={showAddAppointment} onHide={() => setShowAddAppointment(false)} centered style={{ borderRadius: '10px' }}>
                <Modal.Header style={{
                    borderBottom: "none",
                }} closeButton>
                    <Modal.Title style={{ fontSize: "18px", fontWeight: "600", color: '#292D32' }}>Add Appointment</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <form onSubmit={handleAddAppointment}>
                        <div className="mb-3">
                            <label className="form-label text-black font-medium">Name</label>
                            <input
                                type="text"
                                className="form-control ring-0 px-3 focus:outline-none py-1 text-sm placeholder:text-sm"
                                placeholder="Enter name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label text-black font-medium">Email</label>
                            <input
                                type="text"
                                className="form-control ring-0 px-3 focus:outline-none py-1 text-sm placeholder:text-sm"
                                placeholder="Enter email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label text-black font-medium">Date</label>
                            <input
                                type="date"
                                className="form-control ring-0 px-3 focus:outline-none py-1 text-sm placeholder:text-sm"
                                value={appointmentDate}
                                min={minDateForPicker}
                                onChange={(e) => setAppointmentDate(e.target.value)}
                                required
                                style={{ fontSize: '14px' }}
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label text-black font-medium">Time</label>
                            <select
                                className="form-select ring-0 px-3 focus:outline-none py-1 text-sm"
                                value={appointmentTime}
                                onChange={(e) => setAppointmentTime(e.target.value)}
                                required
                                style={{ fontSize: "14px" }}
                            >
                                <option value="" disabled>
                                    Select a time
                                </option>
                                {timeOptions.map(({ label, value }) => (
                                    <option key={value} value={value} className="text-sm">
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>


                        <select
                            className="form-select ring-0 px-3 focus:outline-none py-1 text-sm placeholder:text-sm mb-3 "
                            value={appointmentTZ}
                            onChange={(e) => setAppointmentTZ(e.target.value)}
                            required
                            style={{ fontSize: '14px' }}
                        >
                            {TimeZone.map(({ label, value }, index) => (
                                <option key={`${value}-${index}`} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>


                        <div className="mb-3">
                            <label className="form-label text-black font-medium">Meeting Link</label>
                            <input
                                type="url"
                                className="form-control ring-0 px-3 focus:outline-none py-1 text-sm placeholder:text-sm"
                                placeholder="https://…"
                                value={meetingLink}
                                onChange={(e) => setMeetingLink(e.target.value)}
                                required
                            />
                        </div>
                        <div className=' d-flex justify-content-center align-items-center '>
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={!email || new Date(appointmentDate) <= new Date()}
                                style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto' }}
                            >
                                Add Appointment
                            </Button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>

            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Modal.Header style={{
                    borderBottom: "none",
                }} closeButton><Modal.Title style={{ fontSize: "18px", fontWeight: "600", color: '#292D32' }}>Edit Appointment</Modal.Title></Modal.Header>
                <Modal.Body>
                    {selectedSlot && (
                        <>
                            <p><strong>User:</strong> {selectedSlot.name ? selectedSlot.name : "Not Booked"}</p>
                            <p><strong>Time:</strong> {convertTo12h(selectedSlot.appointment_time)} {getTzAbbr(selectedSlot.timezone)}</p>
                            <p><strong>Status:</strong> {selectedSlot.status}</p>
                            {selectedSlot.status === 'available' && (
                                <form onSubmit={handleEditAppointment}>
                                    <div className="mb-3">
                                        <label className="form-label">New Date</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={appointmentDate}
                                            min={minDateForPicker}
                                            onChange={(e) => setAppointmentDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">New Time</label>
                                        <select
                                            className="form-select"
                                            value={appointmentTime}
                                            onChange={(e) => setAppointmentTime(e.target.value)}
                                            required
                                        >
                                            <option value="" disabled>Select a time</option>
                                            {timeOptions.map(({ label, value }) => (
                                                <option key={value} value={value}>{label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto', padding: '1px' }}>
                                        <Button type="submit" style={{ background: 'white', fontSize: '15px', fontWeight: '500', margin: 'auto' }} >
                                            Update Appointment
                                        </Button>
                                    </div>
                                    <Button onClick={handleDeleteAppointment} className="ml-2" style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto' }}>
                                        Delete Appointment
                                    </Button>
                                </form>
                            )}

                            {selectedSlot.status === 'booked' && (
                                <>
                                    <div className="mb-3">
                                        <label className="form-label">Cancel Reason</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={cancelReason}
                                            onChange={(e) => setCancelReason(e.target.value)}
                                            placeholder="Enter cancellation reason"
                                            required
                                        />
                                    </div>
                                    <Button style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto' }} onClick={handleCancelAppointment}>
                                        Cancel Appointment
                                    </Button>
                                </>
                            )}

                            {selectedSlot.status === 'cancelled' && (
                                <>
                                    <p><strong>Cancel Reason:</strong> {selectedSlot.cancel_reason}</p>
                                    <Button variant="secondary" style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto' }} onClick={() => setShowEditModal(false)}>
                                        Close
                                    </Button>
                                </>
                            )}
                            {selectedSlot.status === 'expired' && (
                                <Button variant="secondary" style={{ background: 'linear-gradient(to right, #48B0E4, #0C4E91)', fontSize: '15px', fontWeight: '500', margin: 'auto' }} onClick={() => setShowEditModal(false)}>
                                    Close
                                </Button>
                            )}
                        </>
                    )}
                </Modal.Body>
            </Modal>

            <div className="px-3 py-6 relative">
                <div className="flex justify-between items-center">
                    <div className="rounded-2xl md:overflow-hidden">
                        <div className="relative">
                            <img src="/assets/images/geneticist2.svg" alt="Geneticist" className="w-full min-h-40 h-full object-cover" />
                            <div className="absolute top-8 left-8">
                                <p className="mb-0 text-base md:text-xl font-medium text-black">Book appointments in your schedule</p>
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
                            <div key={index} className="w-8 h-8 flex items-center justify-center text-sm font-medium text-gray-600">{day}</div>
                        ))}
                        {calendarDays.flat().map((day, index) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const cellDate = day ? new Date(currentDate.getFullYear(), currentDate.getMonth(), day) : null;
                            const isPast = day && cellDate < today;
                            return (
                                <div
                                    key={index}
                                    onClick={() => day && handleDateClick(day)}
                                    className={`w-8 h-8 flex items-center justify-center text-sm rounded-full transition-colors 
                                        ${isSelectedDate(day) ? 'bg-[#47ADE1] border-2 border-[#1484BE] text-white'
                                            : day ? (isPast ? 'text-gray-400 cursor-pointer hover:bg-gray-100' : 'text-gray-700 cursor-pointer hover:bg-gray-100')
                                                : 'text-gray-300 cursor-default'}`}
                                >
                                    {day}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="md:w-1/2">
                    <div className="bg-white p-4 h-full rounded-xl shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <FontAwesomeIcon icon={faClock} className="text-gray-600" />
                                <span className="text-lg font-medium text-gray-900">Added Slots</span>
                            </div>
                        </div>

                        <div>
                            <p className="text-lg font-medium text-gray-900 mb-3">
                                {formatSelectedDate()}
                            </p>

                            {getSelectedDayTimes().length === 0 && (
                                <p className="text-gray-500 italic">No slots added for this date.</p>
                            )}

                            {getSelectedDayTimes().length !== 0 && (
                                <div className="flex md:flex-row flex-col gap-4 items-center py-3 mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="bg-green-600 w-3 h-3 rounded-full" />
                                        <p className="text-sm mb-0">Available</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="bg-[#EE3239] w-3 h-3 rounded-full" />
                                        <p className="text-sm mb-0">Booked</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="bg-orange-400 w-3 h-3 rounded-full" />
                                        <p className="text-sm mb-0">Cancelled</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-3">
                                {getSelectedDayTimes().map(({ label, value, status }) => {
                                    const isClickable =
                                        status === "available" ||
                                        status === "booked" ||
                                        status === "cancelled";

                                    return (
                                        <div
                                            key={value}
                                            onClick={() => {
                                                const found = appointments.find(a =>
                                                    a.appointment_time.startsWith(value)
                                                );
                                                if (found && found.status !== "expired") {
                                                    setSelectedSlot(found);
                                                    setAppointmentDate(found.appointment_date);
                                                    setAppointmentTime(found.appointment_time.slice(0, 5));
                                                    setCancelReason("");
                                                    setShowEditModal(true);
                                                }
                                            }}
                                            className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors
                                                ${status === "available"
                                                    ? "bg-white border-green-400 text-green-600 cursor-pointer hover:bg-green-50"
                                                    : status === "booked"
                                                        ? "bg-white border-[#EE3239] text-[#EE3239] cursor-pointer hover:bg-red-50"
                                                        : status === "cancelled"
                                                            ? "bg-white border-orange-400 text-orange-500 cursor-pointer hover:bg-orange-50"
                                                            : "bg-white border-gray-400 text-gray-500 opacity-75 cursor-not-allowed"
                                                }`}
                                        >
                                            {label}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}