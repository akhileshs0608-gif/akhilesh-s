import React, { useState,useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faBell, faCog, faEnvelope, faChartBar, faCalendar, faUser, faBars } from '@fortawesome/free-solid-svg-icons';
import DashboardLayout from './DashboardLayout';
import { useNavigate } from 'react-router-dom';
import { SERVER_URL } from '../../config/config';

const MyPatient = ({selectnext}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const patients = Array(8).fill({
    name: 'Zara',
    lastAppointment: '25-10-24',
    age: 23,
    dob: '15-1-2001',
    gender: 'Female',
    avatar: 'https://i.pravatar.cc/150?img=5'
  });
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
  return (
      <div className=" flex flex-col text-black h-full ">
        <main className="p-[20px] ">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <p className="text-lg lg:text-xl font-semibold mb-1 ">My Patient</p>
              <p className="text-black/50 text-sm">All Information in One Place</p>
            </div>


           <div className='flex md:flex-row flex-col items-start gap-5 '>
            <div className="w-full md:w-1/2 flex flex-col gap-3 mb-6">
              <input
                type="text"
                placeholder="Search Patient..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-white rounded-xl border-[1.5px] border-black/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className=' flex gap-3 px-5'>
              <div className=" cursor-pointer px-4 py-1.5 bg-gradient-to-r from-[#0040AB] to-[#5CB2FE] text-white rounded-xl transition font-medium">
                Search
              </div>
              <div className="px-4 py-1.5 bg-white border-[1.5px] border-black/50 rounded-xl transition">
                Filter
              </div>
              </div>
            </div>

            <div className="w-full md:w-1/2 grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-lg p-[15px] text-center border-l-4 border-[#0040AB]">
                <div className="text-5xl font-semibold mb-2">40</div>
                <div className=" font-medium">Total Patients</div>
              </div>
              <div className="bg-white rounded-xl shadow-lg p-[15px] text-center border-l-4 border-[#0040AB]">
                <div className="text-5xl font-semibold mb-2">37</div>
                <div className=" font-medium">Total Consultation</div>
              </div>
            </div>
            </div>

        
            <div className="bg-white rounded-xl shadow-lg ">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse whitespace-nowrap mb-0">
                  <thead className="bg-[#E5E5E5] border border-black rounded-xl">
                    <tr>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">Name</th>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">Last Appointment</th>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">Age</th>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">D.O.B</th>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">Gender</th>
                      <th className="px-6 py-3 text-center text-sm border border-black text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="">
                    {patients.map((patient, index) => (
                      <tr key={index} className=" transition text-center font-medium">
                        <td style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">
                          <div className=" flex-shrink-0 flex justify-center items-center space-x-3">
                            <img
                              src={patient.avatar}
                              alt={patient.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <span className="font-medium ">{patient.name}</span>
                          </div>
                        </td>
                        <td style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">
                          <span className={index === 7 ? 'text-blue-600 underline cursor-pointer' : ''}>
                            {patient.lastAppointment}
                          </span>
                        </td>
                        <td style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">{patient.age}</td>
                        <td style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">{patient.dob}</td>
                        <td style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">{patient.gender}</td>
                        <td onClick={() => selectnext()} style={{ borderRight: '1px solid #000000' }} className=" px-5 py-3">
                          <div className="cursor-pointer bg-gradient-to-r from-[#0040AB] to-[#5CB2FE] underline underline-offset-2 text-transparent bg-clip-text font-semibold">
                            More Details
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
  
  );
};

export default MyPatient;