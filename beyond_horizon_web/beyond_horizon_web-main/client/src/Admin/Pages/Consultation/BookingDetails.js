import React, { useState } from 'react';
import SideBar from '../../Layout/Sidebar';
import Header from '../../Layout/Header';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar, faDownload, faEdit, faFileText } from '@fortawesome/free-solid-svg-icons';

export default function BookingDetails() {
  const [rescheduleOption, setRescheduleOption] = useState('cancel');

  return (
   <div className="d-flex flex-column vh-100">
        <Header />
        <div className="d-lg-flex view-content">
          <SideBar />
    <div className="w-full h-full overflow-y-auto bg-[#edf3ff] p-3 md:p-5 text-black">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm md:p-6 p-3 ">
          <div className="flex items-center justify-between mb-6">
            <div className="flex flex-col items-start">
              <p className="text-xl font-medium mb-0 text-gray-800">Booking Details</p>
              <div className=" w-20 h-1 bg-gradient-to-r from-[#0694E0] via-[#0C4E91] to-[#EE3239] rounded"></div>
            </div>
            <div className=' text-sm bg-gradient-to-b from-[#48B0E4] to-[#0C4E91] rounded-md'>
            <button className="flex items-center gap-2 text-white px-4 py-1.5  transition-colors">
              <FontAwesomeIcon icon={faEdit} />
              Edit
            </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-black/50 ">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium  mb-2">
                  Booking ID
                </label>
                <input
                  type="text"
                  value="#1234"
                  className="w-full px-3 py-2 border border-[#999999B2] rounded-md focus:outline-none"
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Date
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value="22 July 2025"
                    className="focus:outline-none w-full px-3 py-2 border border-[#999999B2] rounded-md bg-gray-50 "
                    readOnly
                  />
                  <FontAwesomeIcon icon={faCalendar} className="absolute right-3 top-2.5 h-5 w-5 text-gray-400"/>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Payment
                </label>
                <input
                  type="text"
                  value="Paid"
                  className="focus:outline-none w-full px-3 py-2 border border-[#999999B2] rounded-md "
                  readOnly
                />
              </div>

              <div className="flex justify-start items-center gap-10 ">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="reschedule"
                    name="booking-action"
                    value="reschedule"
                    checked={rescheduleOption === 'reschedule'}
                    onChange={(e) => setRescheduleOption(e.target.value)}
                    className="h-4 w-4 text-[#0C4E91] focus:ring-[#0C4E91] border-[#0C4E91] "
                  />
                  <label htmlFor="reschedule" className="ml-2 ">
                    Reschedule
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="cancel"
                    name="booking-action"
                    value="cancel"
                    checked={rescheduleOption === 'cancel'}
                    onChange={(e) => setRescheduleOption(e.target.value)}
                    className="h-4 w-4 text-[#48B0E4] border-[#0C4E91] "
                  />
                  <label htmlFor="cancel" className="ml-2 ">
                    Cancel
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Consent Form
                </label>
                <input
                  type="text"
                  value="Signed"
                  className="w-full px-3 py-2 border border-[#999999B2] rounded-md  mb-3 focus:outline-none "
                  readOnly
                />
                <div className="flex justify-end gap-3 text-sm ">
                  <div className=" cursor-pointer flex items-center py-1 px-2 rounded gap-2 transition-colors bg-[#E4E4E4CC] ">
                    <FontAwesomeIcon icon={faFileText} />
                    View PDF
                  </div>
                  <div className=" cursor-pointer  border border-black/70 rounded-md px-2 py-1 ">
                    Replace Form
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6 ">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blood Report
                </label>
                <input
                  type="text"
                  value="Uploaded (20 Jul)"
                  className="w-full px-3 py-2 border border-[#999999B2] focus:outline-none rounded-md mb-2"
                  readOnly
                />
                <input
                  type="text"
                  value="Dr. Smith"
                  className="w-full px-3 py-2 border border-[#999999B2] rounded-md focus:outline-none "
                  readOnly
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nutrition Chart
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value="Weight Loss (21 Jul - 28 Jul)"
                    className="w-full px-3 py-2 border border-[#999999B2] rounded-md focus:outline-none pr-12"
                    readOnly
                  />
                </div>
                <div className=' w-48 ml-auto text-center bg-[#48B0E4] mt-3 text-sm rounded-md'>
                <button className=" text-white px-2 py-1  transition-colors text-sm">
                  <span className=' pr-2 '><FontAwesomeIcon icon={faDownload} /></span>
                  Download Chart
                </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lifestyle Form
                </label>
                <input
                  type="text"
                  value="Submitted 21 Jul"
                  className="w-full px-3 py-2 border border-[#999999B2] rounded-md focus:outline-none "
                  readOnly
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
    </div>
  );
}