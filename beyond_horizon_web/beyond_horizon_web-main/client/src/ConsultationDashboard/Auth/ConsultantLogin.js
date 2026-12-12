import axios from 'axios';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../config/config';

export default function ConsultantLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      if (!email || !password) {
        toast.error("Please fill in all fields.");
        return;
      }

      const response = await axios.post(`${SERVER_URL}/api/consultant/login`, { email, password });
      if (response.status === 200) {
        localStorage.setItem('consultantToken', response.data.token);
        if(response.data.admin.password_status === 'old'){
          navigate('/consultant-update-password');
        }else{
        navigate('/consultation-dashboard');
        }
      }
    } catch (error) {
      console.error("Login Error:", error);
      toast.error(error.response?.data?.message || "Login failed. Please try again.");
    }
  };

  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center">
      <div
        className="row w-100"
        style={{
          maxWidth: '900px',
          border: '1px solid rgba(0,0,0,0.1)',
          borderRadius: '25px',
          boxShadow: '2px 2px 5px rgba(0,0,0,0.2)',
        }}
      >
        <div className="col-md-6 d-none d-md-block p-0">
          <div className="h-100 w-100">
            <img
              src="/assets/images/Admin.svg"
              alt="Admin"
              className="img-fluid h-100 w-100"
              style={{ objectFit: 'cover', borderRadius: '25px' }}
            />
          </div>
        </div>

        <form className="col-md-6 bg-white p-5" onSubmit={handleLogin} style={{ borderRadius: '25px' }}>
          <div className="text-center mb-4">
            <h2 className="fw-bold">Consultant Login</h2>
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="d-grid">
            <button
              type="submit"
              className="w-100 border-0 text-white py-2 fw-semibold behond-button"
              style={{ borderRadius: '100px', cursor: 'pointer' }}
            >
              Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
