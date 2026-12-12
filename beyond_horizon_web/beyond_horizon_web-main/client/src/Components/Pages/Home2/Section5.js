import React, { useState } from 'react';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default function Section5() {
    const [currentSlide, setCurrentSlide] = useState(0);

    const backgrounds = [
        "https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s501.svg",
        "https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s502.svg",
        "https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s503.png",
    ];

    const SlickArrowLeft = ({ ...props }) => (
        <div {...props} className="sec-5-arrow-left position-absolute top-50 start-10 translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer" style={{ zIndex: 1 }}>
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faArrowLeft} className="text-light fs-5" />
            </div>
        </div>
    );

    const SlickArrowRight = ({ ...props }) => (
        <div {...props} className="sec-5-arrow-right position-absolute top-50 end-0 translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer" style={{ zIndex: 1 }}>
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faArrowRight} className="text-light fs-5" />
            </div>
        </div>
    );

    const settings = {
        dots: false,
        infinite: true,
        speed: 500,
        slidesToShow: 3,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: true,
        prevArrow: <SlickArrowLeft />,
        nextArrow: <SlickArrowRight />,
        afterChange: index => setCurrentSlide(index),
        responsive: [
            {
                breakpoint: 992,
                settings: {
                    slidesToShow: 1,
                },
            },
        ]
    };

    return (
        <div className='section5-bg' style={{
            backgroundImage: `url('${backgrounds[currentSlide % backgrounds.length]}')`,
            transition: 'background-image 0.5s ease-in-out'
        }}>
            <div className='content-view' style={{ background: 'linear-gradient(to bottom right, #ffffff,transparent,transparent )' }}>
                <h4 className='text-black fs-1 fw-medium mb-0 grid'>OUR BUSINESS <div className='inline'><span className='sec5-gradient-text fs-1 fw-semibold py-2'>VERTICALS</span></div></h4>
                <div className='slider-margin d-flex d-lg-flex flex-column flex-lg-row justify-content-center' >
                    <div className='col-lg-3'></div>
                    <div className='col-lg-9'>
                        <Slider {...settings}>
                            <div className='p-3 rounded'>
                                <div className='sec5-img-border'>
                                    <img src='https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s501.svg' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className='gradient-button py-2 mt-2 rounded-2 '>
                                <h6 className='text-white fw-medium text-center fs-7 mb-0'>Business & Enterprises</h6>
                            </div>
                            </div>
                            <div className='p-3 rounded'>
                                <div className='sec5-img-border'>
                                    <img src='https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s502.svg' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className='gradient-button py-2 mt-2 rounded-2 '>
                                <h6 className='text-white fw-medium text-center fs-7 mb-0'>Government & Public health</h6>
                            </div>
                            </div>
                            <div className='p-3 rounded'>
                                <div className='sec5-img-border'>
                                    <img src='https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/s503.png' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div className='gradient-button py-2 mt-2 rounded-2 '>
                                <h6 className='text-white fw-medium text-center fs-7 mb-0'>Individuals & Consumers</h6>
                            </div>
                            </div>
                        </Slider>
                    </div>
                </div>
            </div>
        </div>
    )
}
