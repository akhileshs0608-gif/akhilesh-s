import React, { useRef, useState, useEffect } from 'react'
import Footer from '../../Layout/Footer'
import Header from '../../Layout/Header'
import SliderTestimonial from '../Slider/SliderTestimonial'
import SliderPlans from '../Slider/SliderPlans'
import CountUp from 'react-countup';
import Section1 from './Section1'
import '../../Styles/App.css';
import '../../Styles/Event.css';
import axios from "axios";
import { toast } from "react-hot-toast";
import { SERVER_URL } from '../../../config/config';
import Healthform from '../Popup/Healthform'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot, faLocationPin, faXmarkCircle } from '@fortawesome/free-solid-svg-icons'
import { Link } from 'react-router-dom'
import Section8 from './Section8'
import Section7 from './Section7'

export default function Home() {

  const [isOpenpopup, setOpenpopup] = useState(false);
  const [showEvent, setshowEvent] = useState(true);

  const sectionform = useRef(null);

  const handletoScrollform = () => {
    sectionform.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleOpenpopup = () => {
    setOpenpopup(!isOpenpopup)
  }


  const [formData, setFormData] = useState({
    fname: "",
    lname: "",
    phone: "",
    email: "",
    message: "",
  });
  const [email, setEmail] = useState({

    mail: "",

  });
  const handleChange1 = (e) => {
    setEmail({ ...email, [e.target.name]: e.target.value });
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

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
  const handleSubmit1 = async (e) => {
    e.preventDefault();

    const emailData = {


      mail: email.mail,
    };

    console.log("Sending Data:", emailData);

    try {
      const response = await axios.post(`${SERVER_URL}/api/user/email`, emailData, {
        headers: { "Content-Type": "application/json" },
      });

      if (response.status === 200) {
        toast.success("Message sent successfully! 🎉");
        setEmail({

          mail: "",

        });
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
    <div>
      <Header />
      <div className='position-relative'>
        <Section1 />

        {/*{showEvent && (
          <div className='event-hold fade-animate position-fixed text-white' style={{ left: '3%', bottom: '7%' }}>
            <div className='d-flex justify-content-end' style={{ transform: 'translateX(10px)', cursor: 'pointer' }}>
              <FontAwesomeIcon icon={faXmarkCircle} onClick={() => { setshowEvent(false) }} />
            </div>
            <div className='event-maker position-relative' style={{ background: '#00173E' }}>
              <div className='event-content text-center'>
                <a href='https://d5art.com/event/next-gen' target='_blank' className='text-white event-button'>Claim Your VIP Pass</a>
                <p className=' mt-1 mb-0'>For</p>
                <div className='scale-up'>
                <p className='fw-bold mb-0' style={{ fontSize: '18px' }}>April 22, 2025 </p>
                <p className='fw-semibold mt-1' style={{ color: '#FF2587' }}>Limited Seats Available</p>
                </div>
                <div className='event-address' style={{ background: '#022A70' }}>
                  At Fintech Hive <FontAwesomeIcon icon={faLocationDot} className='ms-1' />
                </div>
              </div>
              <img src='/assets/images/star-left.svg' className='event-star-left'></img>
              <img src='/assets/images/star-right.svg' className='event-star-right'></img>
              <img src='/assets/images/event-dna.svg' className='event-dna'></img>
              <img src='/assets/images/Vectorstar.svg' className='event-bg-star'></img>
            </div>
          </div>)}*/}
        <section class="cs_about cs_style_1" id="about">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="row cs_gap_y_40 align-items-xl-center">
              <div class="col-lg-5">
                <div class="cs_about_thumb cs_version_4 position-relative wow fadeInLeft d-flex justify-content-center">
                  <video src="https://fish-nft.s3.ap-south-1.amazonaws.com/Section2.mp4" style={{ height: '600px' }} autoPlay muted loop playsInline controls={false} alt="About Thumb" ></video>
                </div>
              </div>
              <div class="col-lg-7 cs_pl_30">
                <div class="cs_section_heading cs_style_1">
                  <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0">Your Genetic Blueprint for Optimal Wellness</h2>
                </div>
                <div class="cs_height_17 cs_height_lg_10"></div>
                <p class="cs_about_text cs_type_2">Beyond Horizon is a UAE-based <strong>longevity and wellness</strong> platform transforming health, chronic disease management, and wellness. We provide personalized health solutions through <strong>genomic analysis</strong>, predictive insights, and precision healthcare strategies. We offer <strong>genomic intelligence and wellness</strong> insights that enhance employee health, improve outcomes, and drive corporate innovation.</p>
                <p class="cs_about_text cs_type_2">We support genomics programs, public health initiatives, and precision medicine by collaborating with government entities. Our personalized genetic plans empower you with fitness, nutrition, and longevity insights based on your unique DNA. Beyond Horizon’s holistic approach goes beyond traditional healthcare, offering predictive health insights to optimize wellness, prevent diseases, and improve longevity.</p>
                <div class="cs_author_card cs_version_4 position-relative d-flex align-items-center">
                  <div class="cs_author_thumb cs_center">
                    <img src="assets/images/Founder.svg" alt="Author" />
                  </div>
                  <div class="cs_author_info">
                    <p class="cs_author_title cs_fs_20 cs_semibold" style={{ color: '#002935' }}>Majed Ali Almansoori</p>
                    <p class="mb-0">Director</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="cs_height_120 cs_height_lg_80"></div>
        </section>

        <section class="cs_counting cs_version_4 cs_bg_filed cs_primary_bg position-relative"
          style={{ backgroundImage: 'url("https://fish-nft.s3.ap-south-1.amazonaws.com/banner3.gif")' }}>
          <div class="cs_counting_overlay"></div>
          <div class="cs_height_133 cs_height_lg_80"></div>
          <div class="container text-center">
            <div class="row cs_gap_y_40 align-items-center justify-content-between">
              <div class="col-xl-3 col-md-6">
                <div class="cs_funfact cs_style_1 cs_version_4">
                  <div class="cs_funfact_text">
                    <p class="cs_counter_number cs_fs_65 cs_white_color d-flex align-items-center cs_semibold">
                      <CountUp end={25} duration={10}></CountUp> + M</p>
                    <p class="cs_counter_title cs_fs_24 cs_semibold cs_white_color mb-0">Scientific publications Monitored</p>
                  </div>
                </div>
              </div>
              <div class="col-xl-3 col-md-6">
                <div class="cs_funfact cs_style_1 cs_version_4">
                  <div class="cs_funfact_text">
                    <p class="cs_counter_number cs_fs_65 cs_white_color d-flex align-items-center cs_semibold"><CountUp end={16} duration={11}></CountUp> + M</p>
                    <p class="cs_counter_title cs_fs_24 cs_semibold cs_white_color mb-0">Polymorphisms & Mutations Analyzed</p>
                  </div>
                </div>
              </div>
              <div class="col-xl-3 col-md-6">
                <div class="cs_funfact cs_style_1 cs_version_4">
                  <div class="cs_funfact_text">
                    <p class="cs_counter_number cs_fs_65 cs_white_color d-flex align-items-center cs_semibold"><CountUp end={40} duration={12}></CountUp>+ M</p>
                    <p class="cs_counter_title cs_fs_24 cs_semibold cs_white_color mb-0">Genetic <br /> markers</p>
                  </div>
                </div>
              </div>
              <div class="col-xl-3 col-md-6">
                <div class="cs_funfact cs_style_1 cs_version_4">
                  <div class="cs_funfact_text">
                    <p class="cs_counter_number cs_fs_65 cs_white_color d-flex align-items-center cs_semibold"><CountUp end={98} duration={13}></CountUp>%</p>
                    <p class="cs_counter_title cs_fs_24 cs_semibold cs_white_color mb-0">Accuracy with <br /> Results</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="cs_height_135 cs_height_lg_80"></div>
        </section>

        <section class="cs_services cs_accent_v4_light position-relative" id="services">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="row cs_gap_y_24 align-items-xl-center">
              <div class="col-xl-6 wow fadeInUp">
                <div class="cs_section_heading cs_style_1">
                  <h2 class="cs_section_title_up cs_ternary_font cs_accent_color_v4 cs_semibold cs_fs_24">Our Services</h2>
                  <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0">Genomic Healthcare for Enterprises</h2>
                  <div class="cs_height_37 cs_height_lg_20"></div>
                  <a class="cs_btn cs_style_1 cs_radius_0 cs_fs_18 cs_semibold cs_white_color cs_accent_bg_v4 cs_size_md behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }} onClick={handleOpenpopup}>Book For Genomic Consultation</a>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_center">
                    <img src="assets/images/service-1.png" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Corporate Wellness Program</h3>
                  <p class="cs_iconbox_subtitle mb-0">Experts boost workplace performance with precision genomic testing for healthier environments.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_center">
                    <img src="assets/images/service-2.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Genomic Solutions</h3>
                  <p class="cs_iconbox_subtitle mb-0">Precision medicine improves patient care via genomic diagnostics and personalized treatments.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/service-3.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Predictive Healthcare Analytics</h3>
                  <p class="cs_iconbox_subtitle mb-0">Our genomic platform helps insurers predict risk and optimize claims using DNA insights.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/service-4.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Clinical Research Collaborations</h3>
                  <p class="cs_iconbox_subtitle mb-0">We bridge genomics and pharma innovation, advancing drug discovery, trials, and biomarker research</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/service-5.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Government Healthcare Initiatives</h3>
                  <p class="cs_iconbox_subtitle mb-0">Strategic collaborations with governments through MoUs, supporting genomics programs and public health</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center cs_thumb">
                  <img src="https://fish-nft.s3.ap-south-1.amazonaws.com/our-services.gif" style={{ height: '395px' }} className='rounded' alt="Service Image" />
                </div>
              </div>
            </div>
          </div>
          <div class="cs_service_shape1 position-absolute">
            <img src="assets/images/service_shape2.svg" alt="Shape" />
          </div>
          <div class="cs_service_shape3 position-absolute">
            <img src="assets/images/service_shape2.svg" alt="Shape" />
          </div>
          <div class="cs_height_120 cs_height_lg_80"></div>
        </section>

        {isOpenpopup && (<Healthform handleOpenpopup={handleOpenpopup} />)}


        <section className='container'>
          <div className='py-5'>
            <h3 class="cs_section_title cs_semibold cs_fs_45 mb-5 wow fadeInUp text-center">Our Business Sectors</h3>
            <div className='d-lg-flex justify-content-center gap-5'>
              <div className='col-lg-3'>
                <div class="flip-card mx-auto">
                  <div class="flip-card-inner">
                    <div class="flip-card-front d-flex align-items-center justify-content-center">
                      <div style={{ position: 'relative' }}>
                        <img src="assets/images/business.svg" className='w-100' alt="Avatar" />
                        <div className='w-100 business-sector'>
                          <p class="cs_iconbox_title cs_fs_22 my-3 cs_semibold text-white">Businesses & Enterprises</p>
                        </div>
                      </div>
                    </div>
                    <div class="flip-card-back p-3 d-flex align-items-center justify-content-center">
                      <ul style={{ listStyle: 'disc', textAlign: 'start' }}>
                        <li>Corporate Organizations </li>
                        <li>Healthcare Providers </li>
                        <li>Insurance Companies</li>
                        <li>Pharmaceuticals & Research</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className='col-lg-3 our-busi'>
                <div class="flip-card mx-auto">
                  <div class="flip-card-inner">
                    <div class="flip-card-front d-flex align-items-center justify-content-center">
                      <div style={{ position: 'relative' }}>
                        <img src="assets/images/Public_Health.svg" className='w-100' alt="Avatar" />
                        <div className='w-100 business-sector'>
                          <p class="cs_iconbox_title cs_fs_22 my-3 cs_semibold text-white">Government & Public Health</p>
                        </div>
                      </div>
                    </div>
                    <div class="flip-card-back p-3 d-flex align-items-center justify-content-center">
                      <ul style={{ listStyle: 'disc', textAlign: 'start' }}>
                        <li>National Genomics Programs </li>
                        <li>Population Health Risk Assessments </li>
                        <li>Public Health & Policy Initiatives</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className='col-lg-3 our-busi'>
                <div class="flip-card mx-auto">
                  <div class="flip-card-inner">
                    <div class="flip-card-front d-flex align-items-center justify-content-center">
                      <div style={{ position: 'relative' }}>
                        <img src="assets/images/Individual.svg" className='w-100' alt="Avatar" />
                        <div className='w-100 business-sector'>
                          <p class="cs_iconbox_title cs_fs_22 my-3 cs_semibold text-white">Individuals & Consumers</p>
                        </div>
                      </div>
                    </div>
                    <div class="flip-card-back p-3 d-flex align-items-center justify-content-center">
                      <ul style={{ listStyle: 'disc', textAlign: 'start' }}>
                        <li>Fitness Enthusiasts & Athletes</li>
                        <li>Patients with Chronic Conditions</li>
                        <li>Anti-Aging & Longevity Seekers</li>
                        <li>Mental Health Advocates</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="cs_services cs_accent_v4_light position-relative" id="services">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="row cs_gap_y_24 align-items-xl-center">
              <div class="col-xl-6 wow fadeInUp">
                <div class="cs_section_heading cs_style_1">
                  <h2 class="cs_section_title_up cs_ternary_font cs_accent_color_v4 cs_semibold cs_fs_24">Our Solutions</h2>
                  <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0"> Personalized Genomic Wellness for Individuals</h2>
                  <div class="cs_height_37 cs_height_lg_20"></div>
                  <a onClick={handletoScrollform} class="cs_btn cs_style_1 cs_radius_0 cs_fs_18 cs_semibold cs_white_color cs_accent_bg_v4 cs_size_md behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }}>Get Your DNA-Based Health Plan</a>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_center">
                    <img src="assets/images/solution-1.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Longevity & <br /> Anti-Aging</h3>
                  <p class="cs_iconbox_subtitle mb-0">Our experts decode your genes to enhance health, prevent disease, and optimize longevity.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_center">
                    <img src="assets/images/solution-2.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Chronic Disease Management</h3>
                  <p class="cs_iconbox_subtitle mb-0">Our genomic screening platform enables predictive healthcare, helping individuals identify genetic risks.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/solution-3.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Sports & Performance Optimization</h3>
                  <p class="cs_iconbox_subtitle mb-0">Beyond Horizon boosts performance with genetic profiling for training & injury prevention.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/solution-4.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Beauty & <br /> Skin Health</h3>
                  <p class="cs_iconbox_subtitle mb-0">Experts provide personalized skincare using DNA, revolutionizing beauty with genetics.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center">
                  <div class="cs_iconbox_icon cs_radius_15 cs_center">
                    <img src="assets/images/solution-5.svg" alt="Featured Icon" />
                  </div>
                  <h3 class="cs_iconbox_title cs_fs_22 cs_semibold">Mental Health & <br /> Wellness</h3>
                  <p class="cs_iconbox_subtitle mb-0">Genetic experts provide personalized strategies for mental health, stress, anxiety, and well-being.</p>
                </div>
              </div>
              <div class="col-xl-3 col-lg-4 col-md-6">
                <div class="cs_iconbox cs_style_6 text-center cs_thumb">
                  <img src="https://fish-nft.s3.ap-south-1.amazonaws.com/our-solution.gif" style={{ height: '380px' }} className='rounded' alt="Service Image" />
                </div>
              </div>
            </div>
          </div>
          <div class="cs_service_shape1 position-absolute">
            <img src="assets/images/service_shape2.svg" alt="Shape" />
          </div>
          <div class="cs_service_shape3 position-absolute">
            <img src="assets/images/service_shape2.svg" alt="Shape" />
          </div>
          <div class="cs_height_120 cs_height_lg_80"></div>
        </section>

        <section id="doctors">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="cs_section_heading cs_style_1 text-center">
              <h4 class="cs_section_title cs_semibold cs_fs_45 mb-0 wow fadeInUp">Latest Research Highlights :<br /> Advancing Genomic Healthcare</h4>
            </div>
            <div class="cs_height_60 cs_height_lg_40"></div>
            <div class="row cs_gap_y_24 d-lg-flex justify-content-center">
              <div class="col-lg-4 col-md-6">
                <div class="cs_doctor cs_style_3 cs_white_bg">
                  <div class="cs_doctor_thumb position-relative healthcare-content">
                    <img src="assets/images/precision.svg" alt="Doctor Thumb" />
                    <div className='healthcare-hidden-content'>
                      New breakthroughs in <strong>genomics testing UAE</strong> are enabling real-time health predictions based on individual DNA, revolutionizing preventive care and personalized medicine.
                    </div>
                  </div>
                  <div class="cs_doctor_info">
                    <h5 class="cs_doctor_title cs_fs_24 cs_semibold mb-0">
                      <a href="#">Advanced Genomic Insights for Personalized Health</a>
                    </h5>
                  </div>
                </div>
              </div>
              <div class="col-lg-4 col-md-6">
                <div class="cs_doctor cs_style_3 cs_white_bg">
                  <div class="cs_doctor_thumb position-relative healthcare-content">
                    <img src="assets/images/health.svg" alt="Doctor Thumb" />
                    <div className='healthcare-hidden-content'>
                      Recent advancements in genomics have demonstrated the ability of genetic sequencing to identify early risk factors for chronic conditions like cardiovascular disease, diabetes, and metabolic disorders.
                    </div>
                  </div>
                  <div class="cs_doctor_info">
                    <h5 class="cs_doctor_title cs_fs_24 cs_semibold mb-0">
                      <a href="#">Genomics & Chronic Disease Prevention</a>
                    </h5>
                  </div>
                </div>
              </div>
              <div class="col-lg-4 col-md-6">
                <div class="cs_doctor cs_style_3 cs_white_bg">
                  <div class="cs_doctor_thumb position-relative healthcare-content w-100">
                    <img src="assets/images/UAE.svg" alt="Doctor Thumb" />
                    <div className='healthcare-hidden-content'>
                      With the UAE’s focus on precision medicine, cutting-edge <strong>genomic research</strong> is shaping national healthcare policies, ensuring customized treatments based on regional genetic variations and environmental factors.
                    </div>
                  </div>
                  <div class="cs_doctor_info">
                    <h5 class="cs_doctor_title cs_fs_24 cs_semibold mb-0">
                      <a href="#">Genomic Innovation in the UAE Healthcare Sector</a>
                    </h5>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/*
        <section class="cs_slider cs_style_1" id="pricing">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="cs_slider_heading d-flex align-items-center justify-content-between">
              <div class="cs_section_heading cs_style_1">
                <h3 class="cs_section_title_up cs_semibold cs_fs_24 cs_accent_color_v4">Our Pricing Plan</h3>
                <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0">Our High Quality Easy Price</h2>
              </div>
            </div>
            <div class="cs_height_60 cs_height_lg_40"></div>
            <div class="cs_slider_container" data-autoplay="0" data-loop="1" data-speed="600" data-center="0"
              data-slides-per-view="responsive" data-xxs-slides="1" data-xs-slides="1" data-sm-slides="2" data-md-slides="2" data-lg-slides="3" data-add-slides="3">
              <SliderPlans />
              <div class="cs_slider_arrows cs_style_1 cs_hide_desktop">
                <div class="cs_left_arrow cs_slider_arrow cs_version_4 cs_center slick-arrow"><i
                  class="fa-solid fa-chevron-left"></i>
                </div>
                <div class="cs_right_arrow cs_slider_arrow cs_version_4 cs_center slick-arrow"><i
                  class="fa-solid fa-chevron-right"></i>
                </div>
              </div>
            </div>
          </div>
          <div class="cs_height_120 cs_height_lg_80"></div>
        </section>

        <section class="cs_accent_v4_light position-relative" id="gallery">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="cs_section_heading cs_style_1 text-center">
              <h3 class="cs_section_title_up cs_accent_color_v4 cs_medium cs_fs_24">Latest Projects</h3>
              <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0 wow fadeInUp">Let's Checkout Our Recently <br /> Completed Work</h2>
            </div>
            <div class="cs_height_60 cs_height_lg_40"></div>
            <div class="cs_gallery_list cs_version_4">
              <a href="assets/images/gallery_12.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_12.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
              <a href="assets/images/gallery_13.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_13.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
              <a href="assets/images/gallery_14.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_14.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
              <a href="assets/images/gallery_15.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_15.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
              <a href="assets/images/gallery_16.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_16.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
              <a href="assets/images/gallery_17.jpeg" class="cs_gallery_item cs_zoom position-relative">
                <img src="assets/images/gallery_17.jpeg" alt="Gallery Image" class="cs_zoom_in" />
                <div class="cs_gallery_icon cs_accent_bg_v4 cs_center position-absolute">
                  <img src="assets/images/icons/plus_icon.svg" alt="Icon" />
                </div>
                <div class="cs_gallery_overlay position-absolute"></div>
              </a>
            </div>
          </div>
          <div class="cs_gallery_shape1 position-absolute wow fadeInDown">
            <img src="assets/images/gallery_shape1.svg" alt="Shape" />
          </div>
          <div class="cs_gallery_shape2 position-absolute wow fadeInUp">
            <img src="assets/images/gallery_shape2.svg" alt="Shape" />
          </div>
          <div class="cs_height_120 cs_height_lg_80"></div>
        </section>
        
        <section class="cs_slider cs_style_1 cs_testimonial_slider cs_accent_v4_light position-relative overflow-hidden">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container position-relative z-2">
            <div class="cs_slider_heading d-flex align-items-center justify-content-between">
              <div class="cs_section_heading cs_style_1">
                <h3 class="cs_section_title_up cs_semibold cs_fs_24 cs_accent_color_v4">Our Testimonial</h3>
                <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0">What Our Clients Says</h2>
              </div>
            </div>
            <div class="cs_height_40 cs_height_lg_20"></div>
            <div class="cs_slider_container" data-autoplay="0" data-loop="1" data-speed="600" data-center="0"
              data-slides-per-view="responsive" data-xxs-slides="1" data-xs-slides="1" data-sm-slides="2" data-md-slides="2" data-lg-slides="3" data-add-slides="3">
              <SliderTestimonial />
            </div>
          </div>
          <div class="cs_testimonial_shape3 position-absolute wow fadeInLeft">
            <img src="assets/images/testimonial_shape3.svg" alt="Shape Image" />
          </div>
          <div class="cs_testimonial_shape4 position-absolute">
            <img src="assets/images/testimonial_shape3.svg" alt="Shape Image" />
          </div>
          <div class="cs_height_100 cs_height_lg_60"></div>
        </section>
        
        <section class="cs_bg_filed" id="contact">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="container">
            <div class="row">
              <div class="col-12">
                <div class="cs_appointment_thumb cs_bg_filed cs_radius_5">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3722692.1995969643!2d51.305555339327846!3d24.331105301784973!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5e48dfb1ab12bd%3A0x33d32f56c0080aa7!2sUnited%20Arab%20Emirates!5e0!3m2!1sen!2sin!4v1744116273163!5m2!1sen!2sin" referrerpolicy="no-referrer-when-downgrade">

                  </iframe>
                </div>
              </div>
            </div>
          </div>
          <div class="cs_height_120 cs_height_lg_50"></div>
        </section>*/}
        <Section7 />
        <div class="cs_height_120 cs_height_lg_80"></div>
        <Section8 />
        <div class="cs_height_120  cs_height_lg_80"></div>
        <section className='cs_accent_v4_light py-5' id="appointment">
          <div class="container" ref={sectionform}>
            <div class="row cs_gap_y_30 align-items-center">
              <div class="col-lg-6">
                <div class="cs_section_heading cs_style_1">
                  <h2 class="cs_section_title cs_semibold cs_fs_35 mb-0">Why Beyond Horizon ?</h2>
                </div>
                <div class="cs_height_40 cs_height_lg_30"></div>
                <p class="cs_about_text cs_type_2">Beyond Horizon is <strong>UAE’s genomic health platform</strong>, redefining personalized wellness. Using <strong>advanced genomic intelligence</strong>, we go beyond traditional diagnostics to deliver tailored genomic <strong>health insights</strong>. Our services integrate comprehensive genetic analysis, and holistic health strategies across six critical domains: <strong>corporate wellness</strong>, longevity, chronic disease management, sports performance, beauty, and mental health. </p>
                <p class="cs_about_text cs_type_2">Beyond Horizon goes beyond generic DNA tests, offering a dynamic, gene-tailored health roadmap. We host an Annual Precision Health Conference for experts to explore genomic advancements and provide Capacity Building Programs to equip healthcare professionals with precision health strategies.</p>
              </div>
              <div class="col-lg-6 wow fadeInRight">
                <div class="cs_appointment_wrap cs_accent_bg_v4 cs_version_4 position-relative">
                  <div class="cs_contact_shape position-absolute" style={{ zIndex: -2 }}>
                    <img src="assets/images/contact_shape.svg" alt="Shape" />
                  </div>
                  <div class="cs_section_heading cs_style_1">
                    <h3 class="cs_section_title_up cs_white_color cs_medium cs_fs_20">New Patient</h3>
                    <h2 class="cs_section_title cs_semibold cs_fs_35 cs_white_color mb-0" >Book An Appointment</h2>
                  </div>
                  <div class="cs_height_40 cs_height_lg_30"></div>
                  <form class="cs_contact_form cs_version_4 row cs_gap_y_24" id="cs_form" onSubmit={handleSubmit}>
                    <div class="col-md-6 position-relative">
                      <input type="text" name="fname" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.fname} required />
                      <label>First Name</label>
                    </div>
                    <div class="col-md-6 position-relative">
                      <input type="text" name="lname" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.lname} required />
                      <label>Last Name</label>
                    </div>
                    <div class="col-md-6 position-relative">
                      <input type="text" name="phone" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.phone} required />
                      <label>Phone</label>
                    </div>
                    <div class="col-md-6 position-relative">
                      <input type="text" name="email" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.email} required />
                      <label>Email Address</label>
                    </div>
                    <div class="col-md-12 position-relative">
                      <textarea name="message" rows="3" class="cs_form_field cs_radius_5" onChange={handleChange} value={formData.message} required />
                      <label>Message</label>
                    </div>
                    <div class="col-md-12 text-center">
                      <button type="submit" onClick={handleSubmit}
                        class="cs_btn cs_style_1 cs_radius_2 cs_size_md bg-white cs_white_color cs_fs_18 cs_semibold">Submit Request</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      {/*
      <div class="cs_newsletter_1_wrap cs_version_4" style={{ transform: 'translateY(50%)', zIndex: 1 }}>
        <div class="container">
          <div class="cs_newsletter cs_style_1 cs_accent_bg_v4 wow fadeIn">
            <div class="cs_newsletter_left d-flex gap-4">
              <div class="cs_newsletter_icon">
                <img src="assets/images/icons/envelop_icon.png" alt="Icon" />
              </div>
              <h4 class="cs_newsletter_title cs_fs_20 cs_semibold mb-0 cs_white_color">Empowering enterprises & individuals with precision<br /> healthcare through genomic solutions.</h4>
            </div>
            <form action="home-v11.html#" class="cs_newsletter_form" onSubmit={handleSubmit1}>
              <input type="text" name="mail" class="cs_newsletter_form_field cs_radius_2" placeholder="Enter your Email" onChange={handleChange1} value={email.mail} required />
              <button type="submit" class="cs_btn cs_style_1 cs_fs_18 cs_medium cs_white_bg cs_accent_color_v4" onClick={handleSubmit1}>Submit</button>
            </form>
          </div>
        </div>
      </div>*/}
      <div class="Whats-app-section cs_newsletter_1_wrap cs_version_4">
        <div class="container">
          <div class="cs_newsletter cs_style_1 cs_accent_bg_v4 wow fadeIn">
            <div class="cs_newsletter_left d-flex flex-column cs_white_color">
              <p class="cs_newsletter_title cs_fs_20 cs_semibold mb-0 cs_white_color">Want Personalised Health Advice?</p>
              <p className='mb-0 text-center'>Message our team directly on WhatsApp and get started in minutes.</p>
            </div>
            <a href="https://wa.me/971543627222"
              target="_blank"
              rel="noopener noreferrer"
              className='Chat-whatsapp fw-bold fs-2 cs_white_color d-flex gap-4 align-items-center justify-content-center'>
              <i class="fa-brands fa-whatsapp "></i>
              <p className='mb-0 '>Chat on WhatsApp</p>
            </a>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
