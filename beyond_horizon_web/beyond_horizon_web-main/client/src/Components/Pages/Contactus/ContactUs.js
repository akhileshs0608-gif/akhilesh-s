import React, { useState } from 'react';
import Header from '../../Layout/Header';
import Footer from '../../Layout/Footer2';
import './Contactus.css';
import toast, { Toaster } from 'react-hot-toast';
import { Helmet } from 'react-helmet';
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';

const ContactUs = () => {

  const [errors, setErrors] = useState({});
const validateForm = (data) => {
  const newErrors = {};

  // Name validation
  if (!data.Name.trim()) {
    newErrors.Name = "Name is required";
  } else if (data.Name.length < 2) {
    newErrors.Name = "Name must be at least 2 characters long";
  }

  // Email validation
  if (!data.Email.trim()) {
    newErrors.Email = "Email is required";
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.Email)) {
      newErrors.Email = "Invalid email format";
    }
  }

  // Phone validation
  if (!data.Phone.trim()) {
    newErrors.Phone = "Phone number is required";
  } else {
    const phoneRegex = /^[0-9]{10,15}$/; // adjust length
    if (!phoneRegex.test(data.Phone)) {
      newErrors.Phone = "Phone number must be 10–15 digits";
    }
  }

  // Message validation
  if (!data.Message.trim()) {
    newErrors.Message = "Message is required";
  } else if (data.Message.length < 10) {
    newErrors.Message = "Message must be at least 10 characters long";
  }

  // File validation (optional if required)
  if (data.File && data.File.size > 5 * 1024 * 1024) {
    newErrors.File = "File size must be less than 5MB";
  }

  return newErrors;
};

  const [formData, setFormData] = useState({
    Name: "",
    Email: "",
    Phone: "",
    Message: "",
    file: null,
  });

  const [emailError, setEmailError] = useState('');

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    console.log(e)
    if (name === "file") {
      setFormData({ ...formData, File: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
      if (name.toLowerCase() === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        setEmailError(emailRegex.test(value) ? '' : 'Invalid email format');
      }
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
  setErrors({}); // clear old errors

  const submission = new FormData();
  submission.append("name", formData.Name);
  submission.append("email", formData.Email);
  submission.append("phone", formData.Phone);
  submission.append("message", formData.Message);
  if (formData.File) {
    submission.append("file", formData.File);
  }

  try {
    const response = await axios.post(`${SERVER_URL}/api/user/contact_file`, submission, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    if (response.status === 200) {
      toast.success("Message sent successfully! 🎉");
      setFormData({
        Name: "",
        Email: "",
        Phone: "",
        Message: "",
        File: null,
      });
    }
  } catch (error) {
    console.error("Error submitting form:", error);
    toast.error("Submission failed. Please try again.");
  }
};


  console.log(formData)

  return (
    <div className="" style={{ fontFamily: 'Poppins' }}>
      <Helmet>
        <title>Contact Us | Beyond Horizon Genomic Healthcare UAE</title>
        <meta name="description"
          content="Get in touch with Beyond Horizon, the UAE’s leading provider of genomic healthcare and DNA testing. Book a consultation or ask our team a question today." />
        <meta name="keywords"
          content="Contact Beyond Horizon, DNA testing UAE, genomic healthcare Dubai, precision medicine UAE, genetic wellness support, corporate health consultation, longevity coaching UAE" />
      </Helmet>
      <Header />

      <div className="bg-img">
        <div className="bdr">
          <form className="form" onSubmit={handleSubmit}>
            <input type="text" name="Name" placeholder="Name" className="input-field" onChange={handleChange} value={formData.Name} required onInput={(e) => e.target.value = e.target.value.replace(/[^a-zA-Z]/g, '')} />
            {errors.Name && <p className="text-red-500 text-sm">{errors.Name}</p>}
            <div className='relative flex flex-col'>
              <input type="email" name="Email" placeholder="E-Mail" className="input-field" onChange={handleChange} value={formData.Email} required />
              {errors.Email && <p className="text-red-500 text-sm">{errors.Email}</p>}
            </div>
            <input type="tel" name="Phone" placeholder="Phone" className="input-field" onChange={handleChange} value={formData.Phone} required onInput={(e) => e.target.value = e.target.value.replace(/[^\d+-]/g, '')} />
           {errors.Phone && <p className="text-red-500 text-sm">{errors.Phone}</p>}
            <textarea name="Message" placeholder="Message" className="input-field textarea" rows="4" onChange={handleChange} value={formData.Message} required></textarea>
            {errors.Message && <p className="text-red-500 text-sm">{errors.Message}</p>}

            <div className="form-actions">
              <label className="upload-label">
                <i className="fa-solid fa-cloud-arrow-up"></i>
                <input type="file" name="file" className="file-input" onChange={handleChange}/>
                {errors.File && <p className="text-red-500 text-sm">{errors.File}</p>}

                UPLOAD FILE
              </label>
              <button type="submit" className="submit-button">
                SEND MESSAGE <span className="arrow"><i className="fa-solid fa-arrow-right"></i></span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ContactUs;
