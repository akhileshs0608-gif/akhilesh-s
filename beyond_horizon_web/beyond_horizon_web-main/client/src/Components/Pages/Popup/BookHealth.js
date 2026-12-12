import React, { useState } from 'react'
import axios from "axios";
import { toast } from "react-hot-toast";
import { SERVER_URL } from '../../../config/config';
import '../../Styles/App.css';

export default function BookHealth({ handleOpenpopup }) {

    const [formData, setFormData] = useState({
        Name: "",
        Email: "",
        Country: "",
        Phonenumber: "",
        Health: "",
        Mode: "",
        Message: "",
    });
    const [emailError, setEmailError] = useState('');
    const [errors, setErrors] = useState({});

const validateForm = (data) => {
  const errors = {};

  // Name validation
  if (!data.Name.trim()) {
    errors.Name = "Name is required";
  } else if (data.Name.length < 2) {
    errors.Name = "Name must be at least 2 characters long";
  }

  // Email validation
  if (!data.Email.trim()) {
    errors.Email = "Email is required";
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.Email)) {
      errors.Email = "Invalid email format";
    }
  }

  // Country validation
  if (!data.Country.trim()) {
    errors.Country = "Country is required";
  }

  // Phone number validation
  if (!data.Phonenumber.trim()) {
    errors.Phonenumber = "Phone number is required";
  } else {
    const phoneRegex = /^[0-9]{10,15}$/; // adjust length if needed
    if (!phoneRegex.test(data.Phonenumber)) {
      errors.Phonenumber = "Enter a valid phone number (10–15 digits)";
    }
  }

  // Health validation
  if (!data.Health.trim()) {
    errors.Health = "Health field is required";
  }

  // Mode validation
  if (!data.Mode.trim()) {
    errors.Mode = "Mode is required";
  }

  // Message validation
  if (!data.Message.trim()) {
    errors.Message = "Message cannot be empty";
  } else if (data.Message.length < 10) {
    errors.Message = "Message must be at least 10 characters long";
  }

  return errors;
};

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (name.toLowerCase() === 'email') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            setEmailError(emailRegex.test(value) ? '' : 'Invalid email format');
        }
    };
  const handleSubmit = async (e) => {
  e.preventDefault();

  const validationErrors = validateForm(formData);
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    toast.error("Please fix the errors before submitting.");
    return;
  }

  setErrors({}); // clear errors if all good

  try {
    const response = await axios.post(
      `${SERVER_URL}/api/user/consultation`,
      formData,
      { headers: { "Content-Type": "application/json" } }
    );

    if (response.status === 200) {
      toast.success("Message sent successfully! 🎉");
      setFormData({
        Name: "",
        Email: "",
        Country: "",
        Phonenumber: "",
        Health: "",
        Mode: "",
        Message: "",
      });
    }
  } catch (error) {
    console.error("Error submitting form:", error);
    if (error.response) {
      toast.error(`Error: ${error.response.data.message || "Failed to send message."}`);
    } else {
      toast.error("Network error. Please try again.");
    }
  }
};

    return (
        <div className='Popup-background-view'>
            <div className='Popup-box-view'>
                <div>
                    <div className='d-lg-flex rounded-4 align-items-center'
                        style={{
                            backgroundImage: 'url("/assets/images/bookhealth.svg")',
                            backgroundPosition: 'center',
                            backgroundSize: 'cover',
                            backgroundRepeat: 'no-repeat',
                        }}>
                        <div className='col-lg-5'>
                            <p className='text-center text-white fs-2 fw-semibold py-3 mb-0'
                                style={{
                                    lineHeight: '3rem',
                                    textShadow: '2px 2px 4px rgba(0, 0, 0, 0.4)'
                                }}>YOUR <br /> CONSULTATION <br /> FORM</p>
                        </div>
                        <div className='col-lg-7'>
                            <div className='d-flex justify-content-end px-4 pt-4 text-white'><i onClick={handleOpenpopup} style={{ cursor: 'pointer' }} className='fa-solid fa-xmark'></i></div>
                            <form class="bg-white book-health-form px-4 py-3 mb-3 mx-5" id="cs_form" onSubmit={handleSubmit}>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="Name" class="input-form-health" placeholder='Name' onChange={handleChange} value={formData.Name} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '')} />
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="email" name="Email" class="input-form-health mb-2" placeholder='Email-Address' onChange={handleChange} value={formData.Email} required />
                                   {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="Country" class="input-form-health" placeholder='Country' onChange={handleChange} value={formData.Country} required />
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="Phonenumber" class="input-form-health" placeholder='Phone number' onChange={handleChange} value={formData.Phonenumber} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^0-9+-]/g, '')} />
                                        {errors.Phonenumber && <p className="text-red-500 text-sm">{errors.Phonenumber}</p>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="Health" class="input-form-health" placeholder='Health Concern' onChange={handleChange} value={formData.Health} required />
                                    {errors.Health && <p className="text-red-500 text-sm">{errors.Health}</p>}
                                </div>
                                <div className='col-md-12 position-relative'>
                                    <select name='Mode' className="input-form-health px-2" onChange={handleChange} value={formData.Mode} required>
                                        <option value="">Consultation Mode</option>
                                        <option value="Direct">Direct</option>
                                        <option value="Online">Online</option>
                                    </select>
                                    {errors.Mode && <p className="text-red-500 text-sm">{errors.Mode}</p>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <textarea name="Message" rows="2" class="input-form-health" placeholder='Message' onChange={handleChange} value={formData.Message} required></textarea>
                                {errors.Message && <p className="text-red-500 text-sm">{errors.Message}</p>}
                                </div>
                                <div class="col-md-12 text-center">
                                    <button type="submit"
                                        class="cs_btn cs_style_1 cs_radius_2 cs_size_md cs_accent_bg_v4 cs_white_color cs_fs_18 cs_semibold behond-button" style={{ borderRadius: '100px' }} onClick={handleSubmit}>Submit</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
