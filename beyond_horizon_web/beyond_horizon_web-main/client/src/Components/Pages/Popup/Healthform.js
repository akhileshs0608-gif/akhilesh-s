import React, { useState } from 'react'
import axios from "axios";
import { toast } from "react-hot-toast";
import { SERVER_URL } from '../../../config/config';
import '../../Styles/App.css';

export default function Healthform({ handleOpenpopup }) {

    const [formData, setFormData] = useState({
        Name: "",
        Email: "",
        Country: "",
        Phonenumber: "",
        Health: "",
        Mode: "",
        Message: "",
    });
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();

        const consultationData = { ...formData };

        console.log("Sending Data:", consultationData);

        try {
            const response = await axios.post(`${SERVER_URL}/api/user/consultation`, consultationData, {
                headers: { "Content-Type": "application/json" },
            });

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
                    <div className='d-lg-flex'>
                        <div className='col-lg-5'>
                            <img src='/assets/images/popup1.svg' className="img-fluid logo-white"></img>
                        </div>
                        <div className='col-lg-7'>
                            <div className='d-flex justify-content-end px-4 pt-4'><i onClick={handleOpenpopup} style={{ cursor: 'pointer' }} className='fa-solid fa-xmark'></i></div>
                            <h2 class="cs_appointment_title cs_bold cs_fs_45 mb-0 px-4">Get Your Genetic Consultation</h2>
                            <div class="cs_height_60 cs_height_lg_40"></div>
                            <form class="cs_contact_form-2 cs_version_4 row cs_gap_y_24 px-4 pb-3" id="cs_form" onSubmit={handleSubmit}>
                                <div class="col-md-6 position-relative">
                                    <input type="text" name="Name" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Name} required />
                                    <label>Name</label>
                                </div>
                                <div class="col-md-6 position-relative">
                                    <input type="email" name="Email" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Email} required />
                                    <label>Email Address</label>
                                </div>
                                <div class="col-md-6 position-relative">
                                    <input type="text" name="Country" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Country} required />
                                    <label>Country</label>
                                </div>
                                <div class="col-md-6 position-relative">
                                    <input type="text" name="Phonenumber" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Phonenumber} required
                                        onInput={(e) => e.target.value = e.target.value.replace(/[^0-9+]/g, '')} />
                                    <label>Phone number</label>
                                </div>
                                <div class="col-md-6 position-relative">
                                    <input type="text" name="Health" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Health} required />
                                    <label> Health Concern</label>
                                </div>
                                <div className='col-md-6 position-relative'>
                                    <select name='Mode' className="cs_form_field cs_radius_5" style={{ height: '100%' }} onChange={handleChange} value={formData.Mode} required>
                                        <option value="">Select</option>
                                        <option value="Direct">Direct</option>
                                        <option value="Online">Online</option>
                                    </select>
                                    <label>Consultation Mode</label>
                                </div>
                                <div class="col-md-12 position-relative">
                                    <textarea name="Message" rows="3" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.Message} required></textarea>
                                    <label>Message</label>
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
