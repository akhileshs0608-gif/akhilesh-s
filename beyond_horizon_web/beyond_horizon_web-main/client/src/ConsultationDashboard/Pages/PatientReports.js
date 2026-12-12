import React from 'react'

export default function PatientReports() {
  const Reports = [
    { name: 'Blood Report', description: 'Gmail - Request to collect Hardcopy...', image: 'https://www.shutterstock.com/image-photo/hiv-blood-test-tubes-microscope-600nw-2602453873.jpg' },
        { name: 'Blood Report', description: 'Gmail - Request to collect Hardcopy...', image: 'https://www.shutterstock.com/image-photo/hiv-blood-test-tubes-microscope-600nw-2602453873.jpg' },
    { name: 'Blood Report', description: 'Gmail - Request to collect Hardcopy...', image: 'https://www.shutterstock.com/image-photo/hiv-blood-test-tubes-microscope-600nw-2602453873.jpg' },
    { name: 'Blood Report', description: 'Gmail - Request to collect Hardcopy...', image: 'https://www.shutterstock.com/image-photo/hiv-blood-test-tubes-microscope-600nw-2602453873.jpg' },

  ]
  return (
    <div className='bg-white rounded-4 p-4 shadow-md shadow-black/50 flex flex-grow overflow-hidden overflow-y-auto'>
      <div className={`w-full ${Reports?.length > 0 ? 'grid md:grid-cols-2 md:gap-4 lg:gap-0' : ''}`}>
        {Reports.map((report, index) => (
          <div key={index} className="bg-[#EEF4FF] rounded-lg p-4 w-full max-w-[400px] mb-4 mx-auto text-black" style={{ border: '1px solid rgba(0,0,0,0.5)' }}>
            <p className="font-extrabold text-lg mb-1 text-center">{report.name}</p>
            <p className="mb-2 font-medium">{report.description.split(" ").length > 7 ? report.description.split(" ").slice(0, 7).join(" ") + '...' : report.description}</p>
            <div className='rounded-3 mb-4 max-h-[125px] lg:max-h-[200px] overflow-hidden'>
              <img
                src={report.image}
                alt="Report img"
                className="w-full h-full object-fit-cover"
              />
            </div>
            <div className="flex flex-col lg:flex-row gap-2 lg:gap-0 justify-between">
              <button style={{ backgroundImage: 'linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)' }}
                className="text-white rounded-4 px-4 py-1">
                View Report
              </button>
              <button className="bg-white rounded-4 px-4 py-1" style={{ border: '1px solid #0040AB' }}>
                Download
              </button>
            </div>
          </div>
        ))}
        <div className={`${Reports?.length === 0  ? 'min-h-[50vh] text-black font-semibold grid place-content-center': ''}`}>
          {Reports?.length === 0 && 'No reports data !!'}
        </div>
      </div>
    </div>
  )
}
