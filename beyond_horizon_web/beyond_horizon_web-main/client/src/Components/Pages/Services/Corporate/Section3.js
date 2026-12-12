import React from 'react'
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Slider from 'react-slick';

export default function Section3() {
    const SlickArrowLeft = ({ currentSlide, slideCount, ...props }) => (
        <div
            {...props}
            className="sec-3-arrow-left-corporate position-absolute translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
            style={{ zIndex: 1, cursor: "pointer" }}
        >
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faArrowLeft} className="text-light fs-5" />
            </div>
        </div>
    );

    const SlickArrowRight = ({ currentSlide, slideCount, ...props }) => (
        <div
            {...props}
            className="sec-3-arrow-right-corporate position-absolute translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
            style={{ zIndex: 1, cursor: "pointer" }}
        >
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faArrowRight} className="text-light fs-5" />
            </div>
        </div>
    );

    const settings = {
        dots: false,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: true,
        prevArrow: <SlickArrowLeft />,
        nextArrow: <SlickArrowRight />,
    };
    return (
        <div className='content-view'>
            <div className='flex justify-center lg:w-auto'>
                <h2 className='py-2 text-center corporate-text-gradient text-[40px]/10 fw-semibold uppercase mb-0'>Our Core Services</h2>
            </div>
            <div className='text-white py-4'>
                <Slider {...settings}>
                    <div>
                        <div className='flex flex-col lg:flex-row gap-10 items-center p-7 rounded-3xl bg-gradient-to-bl from-[#48B0E4] from-[50%] via-[#0C4E91]/80 via-90% to-[#EE3239]'>
                            <div className='w-[100%] lg:w-[45%] pl-3'>
                                <h3 className='text-3xl text-white fw-semibold'>Personalized Genetic Counseling</h3>
                                <p className='text-base/10 mb-0'>Gain clarity and confidence with our expert-led <strong className='capitalize'>genetic counseling,</strong> designed for families, individuals, and healthcare providers. Remote, personalized, and compassionate — wherever you are in the UAE.</p>
                            </div>
                            <div className='w-[100%] lg:w-[55%]'>
                                <img src='/assets/images/cs301.svg' className='w-[100%]'></img>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className='flex flex-col lg:flex-row gap-10 items-center p-7 rounded-3xl bg-gradient-to-bl from-[#48B0E4] from-[50%] via-[#0C4E91]/80 via-90% to-[#EE3239]'>
                            <div className='w-[100%] lg:w-[45%] pl-3'>
                                <h3 className='text-3xl text-white fw-semibold'>AI-Powered Genetic Report Customization</h3>
                                <p className='text-base/10 mb-0'>Tired of bulky, technical reports? We simplify science. Our custom <strong className='capitalize'> genetic counseling reports</strong> are built for clarity and clinical relevance — no more 500-page PDFs. Designed for both patients and providers, using the latest<strong className='capitalize'> AI in UAE healthcare</strong> innovations.</p>
                            </div>
                            <div className='w-[100%] lg:w-[55%]'>
                                <img src='/assets/images/cs302.svg' className='w-[100%]'></img>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className='flex flex-col lg:flex-row gap-10 items-center p-7 rounded-3xl bg-gradient-to-bl from-[#48B0E4] from-[50%] via-[#0C4E91]/80 via-90% to-[#EE3239]'>
                            <div className='w-[100%] lg:w-[45%] pl-3'>
                                <h3 className='text-3xl text-white fw-semibold'>Genomic Data Integration for Institutions</h3>
                                <p className='text-base/10 mb-0'>Hospitals, clinics, and labs can enhance their systems with our advanced genomic services adhering to <strong className='capitalize'>genomic data privacy regulations</strong> — from data interpretation and AI-powered dashboards ensuring full compliance with data privacy regulations.</p>
                            </div>
                            <div className='w-[100%] lg:w-[55%]'>
                                <img src='/assets/images/cs303.svg' className='w-[100%]'></img>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className='flex flex-col lg:flex-row gap-10 items-center p-7 rounded-3xl bg-gradient-to-bl from-[#48B0E4] from-[50%] via-[#0C4E91]/80 via-90% to-[#EE3239]'>
                            <div className='w-[100%] lg:w-[45%] pl-3'>
                                <h3 className='text-3xl text-white fw-semibold'>Healthcare Professional Advisory Services</h3>
                                <p className='text-base/10 mb-0'>We support healthcare professionals across the UAE with tailored test selection, co-managed case reviews, and access to specialists — all while keeping you updated on the latest in population genomics and precision healthcare.</p>
                            </div>
                            <div className='w-[100%] lg:w-[55%]'>
                                <img src='/assets/images/cs304.svg' className='w-[100%]'></img>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className='flex flex-col lg:flex-row gap-10 items-center p-7 rounded-3xl bg-gradient-to-bl from-[#48B0E4] from-[50%] via-[#0C4E91]/80 via-90% to-[#EE3239]'>
                            <div className='w-[100%] lg:w-[45%] pl-3'>
                                <h3 className='text-3xl text-white fw-semibold'>End-to-End Genetic Testing Solutions</h3>
                                <p className='text-base/10 mb-0'>We partner with top certified labs to deliver accurate DNA testing across the UAE — from reproductive and prenatal genomics to rare disease diagnostics and ancestry tests — all supporting our ongoing research and personalized healthcare initiatives.</p>
                            </div>
                            <div className='w-[100%] lg:w-[55%]'>
                                <img src='/assets/images/cs305.svg' className='w-[100%]'></img>
                            </div>
                        </div>
                    </div>
                </Slider>
            </div>
        </div>
    )
}
