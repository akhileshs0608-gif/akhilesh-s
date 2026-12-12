import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useState } from 'react'
import Slider from 'react-slick'

export default function Section4() {

    const cards = [
        {
            bg_image: '/assets/images/ausec401.svg',
            sec4para: 'Make precision wellness accessible to families, professionals, and communities.'
        },
        {
            bg_image: '/assets/images/ausec402.svg',
            sec4para: 'Reduce disease risks through early detection and predictive modeling.'
        },
        {
            bg_image: '/assets/images/ausec403.svg',
            sec4para: 'Deliver tailored care solutions using genomic and biomarker data.'
        },
        {
            bg_image: '/assets/images/ausec404.svg',
            sec4para: 'Partner with clinics, corporates, and governments for regional health transformation.'
        },
        {
            bg_image: '/assets/images/ausec405.svg',
            sec4para: 'Lead scientific innovation in wellness tech and genetic longevity.'
        },
    ]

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
        slidesToShow: 5,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: false,
        prevArrow: <SlickArrowLeft />,
        nextArrow: <SlickArrowRight />,
        beforeChange: (oldIndex, newIndex) => setActiveSlide(newIndex),
        responsive: [
            {
                breakpoint: 1055,
                settings: {
                    slidesToShow: 3,
                    arrows: true,
                },
            },
            {
                breakpoint: 955,
                settings: {
                    slidesToShow: 2,
                    arrows: true,
                },
            },
            {
                breakpoint: 728,
                settings: {
                    slidesToShow: 1,
                    arrows: true,
                },
            },
        ]
    };

    const centerIndex = (activeSlide + Math.floor(settings.slidesToShow / 2)) % cards.length;
    const leftIndex = (centerIndex - 1 + cards.length) % cards.length;
    const rightIndex = (centerIndex + 1) % cards.length;



    const [screenWidth, setScreenWidth] = useState(window.innerWidth);

    useEffect(() => {
        const handleResize = () => setScreenWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className='content-view text-black'>
            <div className='flex justify-center'>
                <h2 className='fs-1 mb-0 fw-normal'>Our <span className='aboutus-text-gradient py-2 font-semibold'> Goal</span></h2>
            </div>
            <Slider className='sec4-margin-top' {...settings}>
                {cards.map((item, index) => (
                    <div key={index} className='py-5'>
                        <div className='rounded-xl relative bg-white'
                            style={{
                                position: 'relative',
                                minHeight: '375px',
                                transform: screenWidth > 1055 ? index === centerIndex ? 'scale(1.2)'
                                    : index === leftIndex || index === rightIndex ? 'scale(1.1)' : 'scale(1)' : 'scale(1)',
                                transition: 'transform 0.3s ease',
                                zIndex: index === centerIndex ? 3 : index === leftIndex || index === rightIndex ? 2 : 1,
                            }}
                        >
                            <img src={item.bg_image}></img>
                            <div className='absolute bottom-0 left-0 rounded-b-xl px-6 py-3 text-white text-center bg-gradient-to-b from-[#00000040] via-[#48B0E4CC] to-[#0C4E91]'>
                                {item.sec4para}
                            </div>
                        </div>
                    </div>
                ))}
            </Slider>
        </div>
    )
}
