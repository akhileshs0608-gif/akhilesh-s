import React from 'react'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";

export default function SliderTestimonial() {
    const SlickArrowLeft = ({ currentSlide, slideCount, ...props }) => (
        <div
            {...props}
            className="position-absolute top-50 start-0 translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
            style={{ width: "40px", height: "40px", left: "-25px", zIndex: 1, cursor: "pointer" }}
        >
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faChevronLeft} className="text-dark fs-5" />
            </div>
        </div>
    );

    const SlickArrowRight = ({ currentSlide, slideCount, ...props }) => (
        <div
            {...props}
            className="position-absolute top-50 end-0 translate-middle-y bg-white rounded-circle p-2 shadow-sm cursor-pointer"
            style={{ width: "40px", height: "40px", right: "-25px", cursor: "pointer" }}
        >
            <div className="d-flex justify-content-center align-items-center h-100">
                <FontAwesomeIcon icon={faChevronRight} className="text-dark fs-5" />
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
        responsive: [
            {
                breakpoint: 1200,
                settings: {
                    slidesToShow: 3,
                },
            },
            {
                breakpoint: 992,
                settings: {
                    slidesToShow: 2,
                },
            },
            {
                breakpoint: 768,
                settings: {
                    slidesToShow: 1,
                },
            },
        ],

    };
    return (
        <div>
            <Slider {...settings}>
                <div class="slick_slide_in">
                    <div class="cs_testimonial cs_style_3 cs_white_bg cs_radius_2 position-relative">
                        <div class="cs_avatar">
                            <div class="cs_avatar_thumb cs_radius_50 overflow-hidden">
                                <img src="assets/images/avatar_13.jpeg" alt="Avatar" />
                            </div>
                            <div class="cs_avatar_info">
                                <h3 class="cs_avatar_title cs_fs_24 cs_semibold">Dr. Luiz Frank</h3>
                                <p class="cs_avatar_subtitle cs_medium mb-0">Dental Surgery</p>
                            </div>
                        </div>
                        <blockquote>Dialect is excellent - short and sweet and effective lessons and great quick review which is key to remembering. I love it! I’m learning Dutch!! I enjoy the dialogues and scenarios, which include helpful phrases that can be used in various situations.</blockquote>
                        <hr />
                        <div class="cs_quote_shape position-absolute">
                            <img src="assets/images/icons/quote_icon2.svg" alt="Icon" />
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_testimonial cs_style_3 cs_white_bg cs_radius_2 position-relative">
                        <div class="cs_avatar">
                            <div class="cs_avatar_thumb cs_radius_50 overflow-hidden">
                                <img src="assets/images/avatar_1.jpeg" alt="Avatar" />
                            </div>
                            <div class="cs_avatar_info">
                                <h3 class="cs_avatar_title cs_fs_24 cs_semibold">Dr. Selina Gomez</h3>
                                <p class="cs_avatar_subtitle cs_medium mb-0">Neouro Surgery</p>
                            </div>
                        </div>
                        <blockquote>Dialect is excellent - short and sweet and effective lessons and great quick review which is key to remembering. I love it! I’m learning Dutch!! I enjoy the dialogues and scenarios, which include helpful phrases that can be used in various situations.</blockquote>
                        <hr />
                        <div class="cs_quote_shape position-absolute">
                            <img src="assets/images/icons/quote_icon2.svg" alt="Icon" />
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_testimonial cs_style_3 cs_white_bg cs_radius_2 position-relative">
                        <div class="cs_avatar">
                            <div class="cs_avatar_thumb cs_radius_50 overflow-hidden">
                                <img src="assets/images/avatar_14.jpeg" alt="Avatar" />
                            </div>
                            <div class="cs_avatar_info">
                                <h3 class="cs_avatar_title cs_fs_24 cs_semibold">Dr. Michel Jhonson</h3>
                                <p class="cs_avatar_subtitle cs_medium mb-0">Cardiologist</p>
                            </div>
                        </div>
                        <blockquote>Dialect is excellent - short and sweet and effective lessons and great quick review which is key to remembering. I love it! I’m learning Dutch!! I enjoy the dialogues and scenarios, which include helpful phrases that can be used in various situations.</blockquote>
                        <hr />
                        <div class="cs_quote_shape position-absolute">
                            <img src="assets/images/icons/quote_icon2.svg" alt="Icon" />
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_testimonial cs_style_3 cs_white_bg cs_radius_2 position-relative">
                        <div class="cs_avatar">
                            <div class="cs_avatar_thumb cs_radius_50 overflow-hidden">
                                <img src="assets/images/avatar_11.jpeg" alt="Avatar" />
                            </div>
                            <div class="cs_avatar_info">
                                <h3 class="cs_avatar_title cs_fs_24 cs_semibold">Dr. Nadim Kamal</h3>
                                <p class="cs_avatar_subtitle cs_medium mb-0">Dry Eye Surgery</p>
                            </div>
                        </div>
                        <blockquote>Dialect is excellent - short and sweet and effective lessons and great quick review which is key to remembering. I love it! I’m learning Dutch!! I enjoy the dialogues and scenarios, which include helpful phrases that can be used in various situations.</blockquote>
                        <hr />
                        <div class="cs_quote_shape position-absolute">
                            <img src="assets/images/icons/quote_icon2.svg" alt="Icon" />
                        </div>
                    </div>
                </div>
            </Slider>
        </div>
    )
}
