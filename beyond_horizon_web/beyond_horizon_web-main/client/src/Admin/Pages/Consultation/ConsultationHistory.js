import React from "react";

const ConsultationHistory = ({onClose}) => {
  return (
    <div className="w-100 container my-4">
      <div className="mb-8 w-100 d-flex justify-content-start align-items-center gap-5 ">
      <div className="cursor-pointer" onClick={onClose}><i class="fa-solid fa-arrow-left"></i></div>
      <p className="mb-0 text-dark">My Consultations</p>
      </div>

      <div className="px-md-5 px-2">
      {/* Upcoming Consultations */}
      <p className="mb-2 text-dark">Upcoming Consultations</p>
      <div className="card border-0 w-100 bg-white shadow-md mb-4">
        <div className="card-body text-dark ">
          <p className="card-title mb-1">Dr. Smith <small className="text-muted">(Geneticist)</small></p>
          <p className="mb-2">Aug 23 · 11:00 AM · Video</p>
          <div className="mb-2 d-flex align-items-center gap-3">
            <p className="mb-0">Status:</p>{" "}
            <span className="text-[#00B600]">Confirmed</span>
          </div>
          <div className="mb-0 d-flex align-items-center gap-3">
            <p className="mb-0">Actions:</p>{" "}
            <div className="cursor-pointer btn border border-[#0C4E91] btn-sm">Join Call</div>
          </div>
        </div>
      </div>

      {/* Past Consultations */}
      <p className="mb-2 text-dark">Past Consultations</p>
      <div className="card border-0 w-100 bg-white shadow-md mb-4">
        <div className="card-body">
          <p className="card-title mb-1">Ms. Rao <small className="text-muted">(Nutritionist)</small></p>
           <p className="mb-2">Aug 23 · 11:00 AM · Video</p>
          <div className="mb-2 d-flex align-items-center gap-3">
             <p className="mb-0">Status:</p>{" "}
            <span className="text-success">Completed</span>
          </div>
         <div className="mb-2 d-flex align-items-center gap-2">
             <p className="mb-0">Recommendations:</p>{" "}
            <div className=" cursor-pointer bg-[#0C4E91] text-light rounded-1 px-2 py-1 text-sm btn-sm me-2">View PDF</div>
            <div className=" cursor-pointer bg-gradient-to-r from-[#48B0E4] to-[#0C4E91] btn btn-info btn-sm text-white">Download</div>
          </div>
        </div>
      </div>
      </div>

    </div>
  );
};

export default ConsultationHistory;
