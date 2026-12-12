import React from 'react'
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";

export default function SliderPlans() {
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
                    <div class="cs_pricing_table cs_style_1 cs_version_4 cs_radius_5 cs_bg_filed position-relative"
                        data-src="assets/images/pricing_bg2.jpeg">
                        <div class="cs_pricing_overlay cs_accent_bg_v4 cs_radius_5"></div>
                        <div class="cs_pricing_info">
                            <h2 class="cs_price cs_accent_color_v4 cs_fs_45 cs_medium">$119</h2>
                            <h3 class="cs_pricing_title cs_fs_28 cs_semibold mb-0">Hemoglobin Test</h3>
                        </div>
                        <ul class="cs_pricing_feature cs_mp0 cs_medium">
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Cancer Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Diagnostic Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Tooth Implants</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Surgical Extraction</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>State And Federal Postings</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>Second Description</span>
                            </li>
                        </ul>
                        <div class="cs_pricing_btn_wrap">
                            <a href="home-v11.html#" class="cs_btn cs_style_1 cs_accent_bg_v4 cs_fs_18 cs_semibold cs_white_color">Get started</a>
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_pricing_table cs_style_1 cs_version_4 cs_radius_5 cs_bg_filed position-relative"
                        data-src="assets/images/pricing_bg2.jpeg">
                        <div class="cs_pricing_overlay cs_accent_bg_v4 cs_radius_5"></div>
                        <div class="cs_pricing_info">
                            <h2 class="cs_price cs_accent_color_v4 cs_fs_45 cs_medium">$99</h2>
                            <h3 class="cs_pricing_title cs_fs_28 cs_semibold mb-0">Homocysteine</h3>
                        </div>
                        <ul class="cs_pricing_feature cs_mp0 cs_medium">
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Cancer Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Diagnostic Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Tooth Implants</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Surgical Extraction</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>State And Federal Postings</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>Second Description</span>
                            </li>
                        </ul>
                        <div class="cs_pricing_btn_wrap">
                            <a href="home-v11.html#" class="cs_btn cs_style_1 cs_accent_bg_v4 cs_fs_18 cs_semibold cs_white_color">Get started</a>
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_pricing_table cs_style_1 cs_version_4 cs_radius_5 cs_bg_filed position-relative"
                        data-src="assets/images/pricing_bg2.jpeg">
                        <div class="cs_pricing_overlay cs_accent_bg_v4 cs_radius_5"></div>
                        <div class="cs_pricing_info">
                            <h2 class="cs_price cs_accent_color_v4 cs_fs_45 cs_medium">$77</h2>
                            <h3 class="cs_pricing_title cs_fs_28 cs_semibold mb-0">Blood Test</h3>
                        </div>
                        <ul class="cs_pricing_feature cs_mp0 cs_medium">
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Cancer Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Diagnostic Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Tooth Implants</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Surgical Extraction</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>State And Federal Postings</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>Second Description</span>
                            </li>
                        </ul>
                        <div class="cs_pricing_btn_wrap">
                            <a href="home-v11.html#" class="cs_btn cs_style_1 cs_accent_bg_v4 cs_fs_18 cs_semibold cs_white_color">Get started</a>
                        </div>
                    </div>
                </div>
                <div class="slick_slide_in">
                    <div class="cs_pricing_table cs_style_1 cs_version_4 cs_radius_5 cs_bg_filed position-relative"
                        data-src="assets/images/pricing_bg2.jpeg">
                        <div class="cs_pricing_overlay cs_accent_bg_v4 cs_radius_5"></div>
                        <div class="cs_pricing_info">
                            <h2 class="cs_price cs_accent_color_v4 cs_fs_45 cs_medium">$89</h2>
                            <h3 class="cs_pricing_title cs_fs_28 cs_semibold mb-0">Diabetic Test</h3>
                        </div>
                        <ul class="cs_pricing_feature cs_mp0 cs_medium">
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Cancer Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Diagnostic Services</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Tooth Implants</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_accent_color_v4">
                                    <i class="fa-solid fa-check"></i>
                                </span>
                                <span>Surgical Extraction</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>State And Federal Postings</span>
                            </li>
                            <li>
                                <span class="cs_feature_icon cs_red_color">
                                    <i class="fa-solid fa-xmark"></i>
                                </span>
                                <span>Second Description</span>
                            </li>
                        </ul>
                        <div class="cs_pricing_btn_wrap">
                            <a href="home-v11.html#" class="cs_btn cs_style_1 cs_accent_bg_v4 cs_fs_18 cs_semibold cs_white_color ">Get started</a>
                        </div>
                    </div>
                </div>
            </Slider>
        </div>
    )
}


