import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight, faArrowUp } from '@fortawesome/free-solid-svg-icons';
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';
import Header from '../../Layout/Header';
import Footer2 from '../../Layout/Footer2';

export default function BlogPanel() {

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
        <div>
            <Helmet>
                <title>Insights & Articles | Genomic Health & Precision Medicine Blog | Beyond Horizon UAE</title>
                <meta name="description"
                    content="Explore expert articles and insights on DNA testing, longevity, precision medicine, and corporate wellness in the UAE from Beyond Horizon." />
                <meta name="keywords"
                    content="genomic health blog, DNA testing UAE, precision medicine insights, longevity blog, personalized wellness, genetic science articles, corporate wellness tips, UAE healthcare innovation" />
            </Helmet>
            <Header />
            <div className='mt-20 lg:mt-16 content-view'>
                <p className='text-black inline fs-1 fw-medium'>OUR <span className='sec5-gradient-text fs-1 fw-semibold py-2'>BLOG</span></p>
                <div className=' mt-5'>
                    {blogs.length > 0 ? (
                        <div className='grid md:grid-cols-2 gap-10 lg:gap-20'>
                            {blogs.map((blog, index) => (
                                <div key={index} className='hover-scale'>
                                    <a href={`/blog/${blog.id}`}>
                                        <div className="cs_post_thumb cs_radius_5 cs_zoom position-relative overflow-hidden h-[250px] lg:h-[500px]">
                                            <img src={`${SERVER_URL}/api/uploads/${blog.featuredImage}`} alt="Post Thumb" className="cs_zoom_in h-full object-cover w-full" />
                                            <div className='text-white w-full absolute bottom-0 left-0 flex justify-between px-4 py-3 bg-gradient-to-r from-[#48B0E459] to-[#0000008C] border-t-2 border-[#48B0E4] backdrop-blur-sm'>
                                                <div>
                                                    <p className='font-semibold mb-0'>By Beyond Horizon</p>
                                                    <p className='font-medium mb-0'>{new Date(blog.createdAt).toLocaleDateString()}</p>
                                                </div>
                                                <p className='font-bold'>Health</p>
                                            </div>
                                        </div>
                                        <div>
                                            <p className='mt-3 font-medium text-black text-xl mb-0'>
                                                {blog.blogTitle.split(" ").slice(0, 10).join(" ")}
                                                {blog.blogTitle.split(" ").length > 10 ? "..." : ""}
                                            </p>
                                            <p className='mt-2 text-black'>
                                                {blog.shortSummary.split(" ").slice(0, 12).join(" ")}
                                                {blog.shortSummary.split(" ").length > 12 ? "..." : ""}
                                            </p>
                                            <button className='text-black'>Read more <FontAwesomeIcon icon={faArrowUp} className='rotate-45' /></button>
                                        </div>
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className='blur-blog d-flex justify-content-center align-items-center text-black fw-bold cs_fs_45 border rounded' style={{ padding: '200px 0' }}>
                            Loading Blogs...
                        </div>
                    )}
                </div>
            </div>
            <Footer2 />
        </div>
    );
}
