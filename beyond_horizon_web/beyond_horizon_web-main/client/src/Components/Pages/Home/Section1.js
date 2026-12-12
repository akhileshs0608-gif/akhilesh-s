import React, { useRef, useState } from 'react'
import '../../Styles/App.css';
import gsap from "gsap";
import { useLayoutEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import axios from "axios";
import { toast } from "react-hot-toast";
import Healthform from '../Popup/Healthform';
gsap.registerPlugin(ScrollTrigger);

export default function Section1() {

    const [isOpenpopup, setOpenpopup] = useState(false)
    const [isOpenpopup2, setOpenpopup2] = useState(false)

    const handleOpenpopup = () => {
        setOpenpopup(!isOpenpopup)
    }

    const component = useRef();
    const slider = useRef();

    useLayoutEffect(() => {
        let ctx = gsap.context(() => {
            let panels = gsap.utils.toArray(".panel");
            gsap.to(panels, {
                xPercent: -100 * (panels.length - 1),
                ease: "none",
                scrollTrigger: {
                    trigger: slider.current,
                    pin: true,
                    scrub: 0.3,
                    snap: 1 / (panels.length - 1),
                    end: () => "+=" + slider.current.offsetWidth * 0.7,
                    markers: false
                }
            });
        }, component);

        return () => ctx.revert();
    }, []);
    return (
        <div className="App" ref={component}>
            <div ref={slider} className="container-new">
                <div className="description panel d-flex align-items-center justify-content-center">
                    <div className="scroll-down">
                        <div class="container">
                            <div class="cs_hero_in d-lg-flex flex-column flex-lg-row align-items-center py-3" style={{ gap: '50px' }}>
                                <div class="cs_hero_text col-lg-6 d-lg-flex social-media-icon">
                                    <div className='d-flex gap-4 flex-lg-column wow fadeInLeft justify-content-center'>
                                        <a href='https://www.facebook.com/profile.php?id=61574737897385' target='_blank'><img src='/assets/images/icons/fb.svg' style={{ width: '40px' }}></img></a>
                                        <a href='https://www.instagram.com/beyondhorizon.ae/' target='_blank'><img src='/assets/images/icons/ig.svg' style={{ width: '40px' }}></img></a>
                                        <a href='https://www.linkedin.com/company/beyond-horizon-bh/?viewAsMember=true' target='_blank'><img src='/assets/images/icons/in.svg' style={{ width: '40px' }}></img></a>
                                        <a href='https://x.com/BeyondHorizonBH' target='_blank'><img src='/assets/images/icons/x.svg' style={{ width: '40px' }} ></img></a>
                                        <a href='https://www.youtube.com/@bh-ae' target='_blank'><img src='/assets/images/icons/yt.svg' style={{ width: '40px' }}></img></a>
                                    </div>
                                    <div>
                                        <h1 class="cs_hero_mini_title cs_accent_color_v4 cs_fs_24 cs_semibold">Healthcare in Genomics</h1>
                                        <h2 class="cs_hero_title cs_fs_60 cs_semibold text-white">Genomics for <br /> Enterprises</h2>
                                        <p class="cs_hero_subtitle text-white">Innovation for Business, Healthcare Providers & Government <br className='logo-white' /> Our <strong>precision solutions</strong> drive innovation in longevity and wellness.</p>
                                        <div class="cs_hero_btn_group">
                                            <a class="cs_btn cs_style_1 cs_accent_bg_v4 cs_white_color cs_fs_18 cs_medium behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }} onClick={handleOpenpopup}>Claim Your Partnership Consultation!</a>
                                        </div>
                                    </div>
                                </div>
                                <div class="cs_hero_img col-lg-6 d-flex justify-content-center mt-4 mt-lg-0">
                                    <img src="/assets/images/ban-1.svg" alt="Hero Image" style={{ borderTopLeftRadius: '100px', borderBottomRightRadius: '100px', width: '90%' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="panel d-flex align-items-center">
                    <div class="container">
                        <div class="cs_hero_in d-lg-flex flex-column flex-lg-row align-items-center py-3" style={{ gap: '40px' }}>
                            <div class="cs_hero_text col-lg-6 d-lg-flex social-media-icon">
                                <div className='d-flex gap-4 flex-lg-column wow fadeInLeft justify-content-center' style={{ width: '70px' }}>
                                    <a href='https://www.facebook.com/profile.php?id=61574737897385' target='_blank'><img src='/assets/images/icons/fb.svg' style={{ width: '40px' }}></img></a>
                                    <a href='https://www.instagram.com/beyondhorizon.ae/' target='_blank'><img src='/assets/images/icons/ig.svg' style={{ width: '40px' }}></img></a>
                                    <a href='https://www.linkedin.com/company/beyond-horizon-bh/?viewAsMember=true' target='_blank'><img src='/assets/images/icons/in.svg' style={{ width: '40px' }}></img></a>
                                    <a href='https://x.com/BeyondHorizonBH' target='_blank'><img src='/assets/images/icons/x.svg' style={{ width: '40px' }} ></img></a>
                                    <a href='https://www.youtube.com/@bh-ae' target='_blank'><img src='/assets/images/icons/yt.svg' style={{ width: '40px' }}></img></a>
                                </div>
                                <div>
                                    <h2 class="cs_hero_mini_title cs_accent_color_v4 cs_fs_24 cs_semibold">Your Personalized Genetic Blueprint</h2>
                                    <h2 class="cs_hero_title cs_fs_60 cs_semibold text-white">Genomics Reimagined : Health Personalized</h2>
                                    <p class="cs_hero_subtitle text-white">Beyond Horizon transforms health with <strong>DNA-driven wellness in Middle east</strong>.</p>
                                    <div class="cs_hero_btn_group">
                                        <a class="cs_btn cs_style_1 cs_accent_bg_v4 cs_white_color cs_fs_18 cs_medium behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }} onClick={handleOpenpopup} >Discover Your Health Blueprint</a>
                                    </div>
                                </div>
                            </div>
                            <div class="cs_hero_img col-lg-6 d-flex justify-content-center mt-4 mt-lg-0" style={{ position: 'relative' }}>
                                <img src="assets/images/banner-2.svg" alt="Hero Image" style={{ borderTopLeftRadius: '100px', borderBottomRightRadius: '100px', width: '90%' }} />
                                <a className='play-button-popup' onClick={() => { setOpenpopup2(true) }}><svg style={{ zIndex: 1 }} width="49" height="49" viewBox="0 0 49 49" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <g clip-path="url(#clip0_485_795)"><path d="M24.0625 48.125C17.6353 48.125 11.5925 45.622 7.04772 41.0773C2.50296 36.5325 0 30.4897 0 24.0625C0 17.6353 2.50296 11.5925 7.04772 7.04772C11.5925 2.50296 17.6353 0 24.0625 0C30.4897 0 36.5325 2.50296 41.0773 7.04772C45.622 11.5925 48.125 17.6353 48.125 24.0625C48.125 28.8121 46.7155 33.4314 44.048 37.4207C43.4712 38.2839 42.3036 38.5156 41.4404 37.9388C40.5776 37.3616 40.3455 36.194 40.9227 35.3312C43.1749 31.962 44.3652 28.0657 44.3652 24.0625C44.3652 12.8677 35.2573 3.75977 24.0625 3.75977C12.8677 3.75977 3.75977 12.8677 3.75977 24.0625C3.75977 35.2573 12.8677 44.3652 24.0625 44.3652C27.7756 44.3652 31.4076 43.3541 34.5652 41.4415C35.453 40.9036 36.6089 41.1874 37.1471 42.0756C37.685 42.9634 37.4012 44.1196 36.5131 44.6571C32.768 46.9258 28.4626 48.125 24.0625 48.125ZM22.0189 32.9255L31.3904 27.4962C32.6284 26.7788 33.3679 25.4952 33.3679 24.0625C33.3679 22.6298 32.6284 21.3462 31.39 20.6288L22.0189 15.1995C20.7797 14.4817 19.2989 14.4799 18.0583 15.1951C16.815 15.9114 16.073 17.1969 16.073 18.6332V29.4918C16.073 30.9281 16.815 32.2136 18.0583 32.9299C18.6777 33.2868 19.3562 33.4649 20.0347 33.4649C20.7162 33.4652 21.398 33.2853 22.0189 32.9255ZM20.1342 18.4526L29.5053 23.8819C29.5336 23.8984 29.6082 23.9413 29.6082 24.0625C29.6082 24.1837 29.5336 24.2266 29.5053 24.2431L20.1342 29.6724C20.1045 29.6893 20.0351 29.7297 19.9359 29.6724C19.8328 29.6129 19.8328 29.5281 19.8328 29.4918V18.6332C19.8328 18.5969 19.8328 18.5121 19.9359 18.4526C19.9741 18.4306 20.0079 18.4232 20.0365 18.4232C20.0824 18.4229 20.1158 18.4423 20.1342 18.4526Z" fill="currentColor" />
                                    </g><defs>
                                        <clipPath id="clip0_485_795">
                                            <rect width="48.125" height="48.125" fill="white" />
                                        </clipPath>
                                    </defs>
                                </svg>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {isOpenpopup && (<Healthform handleOpenpopup={handleOpenpopup} />)}


            {isOpenpopup2 && (
                <div className='Popup-background-view-2'>
                    <div className='Popup-box-view-2'>
                        <div className='d-flex justify-content-end'><i onClick={() => { setOpenpopup2(false) }} style={{ cursor: 'pointer' }} className='fa-solid fa-xmark'></i></div>
                        <video src='https://fish-nft.s3.ap-south-1.amazonaws.com/banner2.mp4' controls={true} className='w-100 rounded border mt-1'>
                        </video>
                    </div>
                </div>
            )}
        </div>
    )
}
