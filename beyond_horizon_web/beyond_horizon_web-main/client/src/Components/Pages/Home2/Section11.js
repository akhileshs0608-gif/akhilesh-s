import React, { useState } from 'react'
import { Form, Button } from "react-bootstrap";
import toast from 'react-hot-toast';
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';

export default function Section11() {

    const [formData, setFormData] = useState({
        fname: "",
        lname: "",
        phone: "",
        email: "",
        message: "",
    });

    const [emailError, setEmailError] = useState('');
     const [errors, setErrors] = useState({});

    const validateField = (name, value) => {
    let error = "";

    if (name === "fname") {
      if (!value.trim()) error = "First name is required";
      else if (!/^[A-Za-z]+$/.test(value)) error = "Only letters allowed";
    }

    if (name === "lname") {
      if (!value.trim()) error = "Last name is required";
      else if (!/^[A-Za-z]+$/.test(value)) error = "Only letters allowed";
    }

    if (name === "phone") {
      if (!value.trim()) error = "Phone number is required";
      else if (!/^\+?\d{10,15}$/.test(value))
        error = "Enter a valid phone number (10–15 digits)";
    }

    if (name === "email") {
      if (!value.trim()) error = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        error = "Invalid email format";
    }

    if (name === "message") {
      if (!value.trim()) error = "Message is required";
      else if (value.length < 10)
        error = "Message should be at least 10 characters";
    }

    return error;
  };


    const handleChange = (e) => {
        const { name, value } = e.target;
         setFormData({ ...formData, [name]: value });
         setErrors({ ...errors, [name]: validateField(name, value) });
        // setFormData({ ...formData, [e.target.name]: e.target.value });
        // if (name === 'email') {
        //     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        //     setEmailError(emailRegex.test(value) ? '' : 'Invalid email format');
        // }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the errors before submitting.");
      return;
    }

        const contactData = {
            name: `${formData.fname} ${formData.lname}`,
            mobile: String(formData.phone),
            email: formData.email,
            message: formData.message,
        };

        console.log("Sending Data:", contactData);

        try {
            const response = await axios.post(`${SERVER_URL}/api/user/contact`, contactData, {
                headers: { "Content-Type": "application/json" },
            });

            if (response.status === 200) {
                toast.success("Message sent successfully! 🎉");
                setFormData({
                    fname: "",
                    lname: "",
                    phone: "",
                    email: "",
                    message: "",
                });
                setErrors({});
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            if (error.response) {
                console.error("Server Response:", error.response.data);
                toast.error(`Error: ${error.response.data.message || "Failed to send message."}`);
            } else {
                toast.error("Network error. Please try again.");
            }
        }
    };

    return (
        <div className='mt-5 position-relative'>
            <h2 className='text-black fs-1 fw-medium text-center mb-5'>GET A <span className='sec5-gradient-text fs-1 fw-semibold py-2'>CONSULTATION NOW</span></h2>
            <section className="consultation-wrapper py-5">
                <div className="container">
                    <div className="row align-items-center form-box rounded-4 p-4">
                        <div className="col-md-6 mb-4 mb-md-0 text-white">
                            <p className="lead fw-semibold">
                                Lets Collaborate to Bring <br />
                                <span className="text-primary">Your Vision To Life</span> <span className="text-danger">!</span>
                            </p>
                            <img
                                src="/assets/images/nurse2.svg"
                                alt="nurse"
                                className="img-fluid mt-3 rounded"
                                style={{ transform: 'scale(1.3)' }}
                            />
                        </div>

                        <div className="col-md-6">
                            <form class="cs_contact_form cs_version_4 row cs_gap_y_24" id="cs_form" onSubmit={handleSubmit}>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="fname" class="bg-white w-100 rounded-2 px-4 py-2 border-0" placeholder='First Name' onChange={handleChange} value={formData.fname} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '')} />
                                      {errors.fname && <small style={{ color: "red" }}>{errors.fname}</small>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="lname" class="bg-white w-100 rounded-2 px-4 py-2 border-0" placeholder='Last Name' onChange={handleChange} value={formData.lname} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '')} />
                                    {errors.lname && <small style={{ color: "red" }}>{errors.lname}</small>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="phone" class="bg-white w-100 rounded-2 px-4 py-2 border-0" placeholder='Phone' onChange={handleChange} value={formData.phone} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^\d+-]/g, '')} />
                                       {errors.phone && <small style={{ color: "red" }}>{errors.phone}</small>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <input type="text" name="email" class="bg-white w-100 rounded-2 px-4 py-2 border-0 mb-2" placeholder='Email Address' onChange={handleChange} value={formData.email} required />
                                    {/* {emailError && <div className='bg-white py-1 px-2 rounded inline'> <small style={{ color: 'red' }}>* {emailError} *</small></div>} */}
                                     {errors.email && <small style={{ color: "red" }}>{errors.email}</small>}
                                </div>
                                <div class="col-md-12 position-relative">
                                    <textarea name="message" rows="3" class="bg-white w-100 rounded-2 px-4 py-2 border-0" placeholder='Message' onChange={handleChange} value={formData.message} required />
                                   {errors.message && (
                                       <small style={{ color: "red" }}>{errors.message}</small>
                                    )}
                                </div>
                                <div class="col-md-12 text-center">
                                    <button type="submit" className='gradient-button-over rounded-pill mt-4' onClick={handleSubmit} style={{ padding: '1px' }}>
                                        <button className='gradient-button px-5 py-2 rounded-pill fw-bold fs-5'>SUBMIT REQUEST</button>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}