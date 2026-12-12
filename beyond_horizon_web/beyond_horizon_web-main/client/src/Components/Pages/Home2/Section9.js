import React, { useEffect, useState } from 'react';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';
import './home.css'

export default function Section9() {

    const [blogs, setBlogs] = useState([]);

    useEffect(() => {
        axios
            .get(`${SERVER_URL}/api/user/blogs`)
            .then((response) => {
                setBlogs(response.data);
            })
            .catch((error) => {
                console.error('There was an error fetching the blogs:', error);
            });
    }, []);

    const [activeSlide, setActiveSlide] = useState(0);

    const SlickArrowLeft = ({ currentSlide, slideCount, ...props }) => (
        <div
            {...props}
            className="sec-9-arrow-left position-absolute translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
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
            className="sec-9-arrow-right position-absolute translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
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
        slidesToShow: 3,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: true,
        prevArrow: <SlickArrowLeft />,
        nextArrow: <SlickArrowRight />,
        beforeChange: (oldIndex, newIndex) => setActiveSlide(newIndex),
        responsive: [
            {
                breakpoint: 992,
                settings: {
                    slidesToShow: 1,
                },
            },
        ]
    };

    const centerIndex = (activeSlide + Math.floor(settings.slidesToShow / 2)) % blogs.length;


    const [screenWidth, setScreenWidth] = useState(window.innerWidth);

    useEffect(() => {
        const handleResize = () => setScreenWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);


    return (
        <div className='section-9-bg' style={{ backgroundImage: 'url("/assets/images/sec9bg.jpg")' }}>
            <div className='content-view backdrop-blur-[3px]' style={{ background: 'linear-gradient(to bottom right, #ffffff,transparent,transparent )' }}>
                <h4 className='text-black fs-1 fw-medium mb-5'>OUR <span className='sec5-gradient-text fs-1 fw-semibold py-2'>BLOG UPDATE</span></h4>
                <div className=''>
                    {blogs.length > 2 ? (
                        <Slider {...settings}>
                            {blogs.map((blog, index) => (
                                <div key={index} className='sec-9-slider'>
                                    <div
                                        className='bg-white rounded-4 p-3'
                                        style={{
                                            position: 'relative',
                                            minHeight: '320px',
                                            boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                            transform: screenWidth > 1055 && index === centerIndex ? 'scale(1.2)' : 'scale(1)',
                                            transition: 'transform 0.3s ease',
                                            zIndex: index === centerIndex ? 3 : index === (centerIndex + 1) % blogs.length ? 2 : 1
                                        }}
                                    >
                                        <div className='p-3 rounded-3' style={{ background: 'linear-gradient(to bottom right, #FFFFFFCC,#48B0E4E5,#0C4E91,#EE3239E5)' }}>
                                            <div className='mb-3'>
                                                <img src='/assets/images/icononly.svg' alt='icon' />
                                            </div>
                                            <p className='fw-bold text-white fs-6'>{blog.blogTitle}</p>
                                            <p className='text-white small'>
                                                {blog.shortSummary.split(" ").slice(0, 12).join(" ")}
                                                {blog.shortSummary.split(" ").length > 12 ? "..." : ""}
                                            </p>
                                        </div>
                                        <div className='d-flex align-items-center mt-3'>
                                            <div className='me-2'>
                                                <span className='border rounded-3 px-2 py-1 text-dark d-flex gap-1 align-items-center small text-muted'>
                                                    <img src='/assets/images/calender.svg'></img> {new Date(blog.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className='border rounded-3 p-1 ms-auto d-none d-sm-block'><img src='/assets/images/read.svg'></img></div>
                                            <div className='ms-auto'>
                                                <a href={`/blog/${blog.slug}`} className='border rounded-3 px-2 py-1 d-flex gap-1 align-items-center bg-white small text-black'><img src='/assets/images/readmore.svg'></img> Learn More</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    ) : blogs.length > 0 ? (
                        <div className='d-flex d-lg-flex flex-column flex-lg-row gap-4'>
                            {blogs.map((blog, index) => (
                                <div key={index} className='col-lg-4 hover-scale'>
                                    <div
                                        className='bg-white rounded-4 p-3'
                                        style={{
                                            position: 'relative',
                                            minHeight: '320px',
                                            boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                            transition: 'transform 0.3s ease',
                                        }}
                                    >
                                        <div className='p-3 rounded-3' style={{ background: 'linear-gradient(to bottom right, #FFFFFFCC,#48B0E4E5,#0C4E91,#EE3239E5)' }}>
                                            <div className='mb-3'>
                                                <img src='/assets/images/icononly.svg' alt='icon' />
                                            </div>
                                            <p className='fw-bold text-white fs-6'>{blog.blogTitle}</p>
                                            <p className='text-white small'>
                                                {blog.shortSummary.split(" ").slice(0, 12).join(" ")}
                                                {blog.shortSummary.split(" ").length > 12 ? "..." : ""}
                                            </p>
                                        </div>
                                        <div className='d-flex align-items-center mt-3'>
                                            <div className='me-2'>
                                                <span className='border rounded-3 px-2 py-1 text-dark d-flex gap-1 align-items-center small text-muted'>
                                                    <img src='/assets/images/calender.svg'></img>  {new Date(blog.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div className='border rounded-3 p-1 ms-auto'><img src='/assets/images/read.svg'></img></div>
                                            <div className='ms-auto'>
                                                <a href={`/blog/${blog.slug}`} className='border rounded-3 px-2 py-1 d-flex gap-1 align-items-center bg-white small text-black'><img src='/assets/images/readmore.svg'></img> Learn More</a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className='blur-blog d-flex justify-content-center align-items-center text-black fw-bold cs_fs_45 border rounded' style={{ padding: '200px 0' }}>
                            Comming Soon
                        </div>
                    )}


                </div>
            </div>
        </div>
    );
}
