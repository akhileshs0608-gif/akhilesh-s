import React from 'react'

export default function PatientDetails() {
    const profileData = {
  fullName: "Zara",
  email: "zarafazid@gmail.com",
  phone: "6548212354",
  referralCode: "BH154687",
  country: "India",
  state: "Kerala",
  birthDate: "11/5/2001",
  createdAt: "12/5/2024, 3:23 PM",
};
  return (
    <div className='bg-white rounded-4 p-4 shadow-md shadow-black/50'>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-20 gap-y-3 md:gap-y-8 max-w-4xl mx-auto mb-6 text-black">
        <div>
          <p className="mb-1">Full Name</p>
          <p className="font-extrabold text-lg">{profileData.fullName}</p>
        </div>
        <div>
          <p className="mb-1">Email</p>
          <p className="font-extrabold text-lg">{profileData.email}</p>
        </div>

        <div>
          <p className="mb-1">Phone</p>
          <p className="font-extrabold text-lg">{profileData.phone}</p>
        </div>
        <div>
          <p className="mb-1">Referral code</p>
          <p className="font-extrabold text-lg">{profileData.referralCode}</p>
        </div>

        <div>
          <label className="block mb-1">WhatsApp Number</label>
          <input
            type="text"
            className="border border-gray-300 rounded-lg px-3 py-2 w-full max-w-xs"
            placeholder="Enter WhatsApp Number"
          />
        </div>
        <div>
          <p className="mb-1">Country</p>
          <p className="font-extrabold text-lg">{profileData.country}</p>
        </div>

        <div>
          <p className="mb-1">State</p>
          <p className="font-extrabold text-lg">{profileData.state}</p>
        </div>
        <div>
          <p className="mb-1">Birth Date</p>
          <p className="font-extrabold text-lg">{profileData.birthDate}</p>
        </div>

        <div>
          <label className="block mb-1">Kit Number</label>
          <input
            type="text"
            className="border border-gray-300 rounded-lg px-3 py-2 w-full max-w-xs"
            placeholder="Enter Kit Number"
          />
        </div>
        <div>
          <p className="mb-1">Created At</p>
          <p className="font-extrabold text-lg">{profileData.createdAt}</p>
        </div>
      </div>
      <div className="flex justify-end max-w-4xl mx-auto">
        <button style={{backgroundImage:'linear-gradient(229.38deg, #5CB2FE 15.42%, #0040AB 83.74%)'}} 
        className="text-white py-2 px-6 rounded-4 font-semibold">
          Save
        </button>
      </div>
    </div>
  )
}
