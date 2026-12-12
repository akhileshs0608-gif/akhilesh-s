import React, { useState } from 'react'
import BookHealth from '../Popup/BookHealth'

export default function Section1() {
    const [isOpenpopup, setOpenpopup] = useState(false)

    const handleOpenpopup = () => {
        setOpenpopup(!isOpenpopup)
    }

    return (
        <div className='section1-bg-gif text-white' style={{ backgroundImage: 'url("https://fish-nft.s3.ap-south-1.amazonaws.com/Hero+Loop+Video+02_fn.gif")' }}>
            <div className='section1-bg-black'>
                <div className='d-flex justify-content-center'>
                    <div className="gradient-border rounded-pill text-center">
                        <h1 className="text-white mb-0 fw-bold px-5 py-2 poppins-regular" style={{fontSize:'16px', letterSpacing: '0.15rem' }}>
                            Genomics in Health
                        </h1>
                    </div>
                </div>
                <div className='d-flex justify-content-center mt-4'>
                    <h2 className="text-center text-white fw-normal mb-2 poppins-regular grid" style={{lineHeight:'4rem'}}><span className='gradient-text inline fw-bold text-3xl lg:text-5xl'>Precision Health, </span> Personalized</h2>
                </div>
                <p className='fw-semibold mt-4 para-view text-justify'>We start with your DNA—Beyond Horizon transforms health across the Middle East through DNA-driven wellness. Our precision solutions empower individuals, businesses, healthcare providers, and governments to lead the future of longevity and innovation.</p>
                <div className='d-flex justify-content-center mt-4 gap-4'>
                    <a target='_blank' href='https://www.facebook.com/people/Beyond-Horizon/61574737897385/' className='icon-border'>
                        <i class="fa-brands fa-facebook fs-4 text-white"></i>
                    </a>
                    <a target='_blank' href='https://www.instagram.com/beyondhorizon.ae/' className='icon-border'>
                        <i class="fa-brands fa-instagram fs-4 text-white"></i>
                    </a>
                    <a target='_blank' href='https://www.youtube.com/@beyondhorizon-ae' className='icon-border'>
                        <i class="fa-brands fa-youtube fs-4 text-white"></i>
                    </a>
                    <a target='_blank' href='https://www.linkedin.com/company/beyond-horizon-bh/about/?viewAsMember=true' className='icon-border'>
                        <i class="fa-brands fa-linkedin fs-4 text-white"></i>
                    </a>
                    <a target='_blank' href="mailto:mamansoori@bhcl.ae" className="icon-border">
                        <i className="fa-solid fa-envelope fs-4 text-white"></i>
                    </a>

                </div>
                <div className='text-center'>
                    <button className=' cursor-pointer gradient-button-over rounded-pill mt-4' onClick={handleOpenpopup} style={{ padding: '1px' }}>
                        <button className='gradient-button px-5 py-2 rounded-pill fw-semibold fs-5'>BOOK NOW</button>
                    </button>
                </div>
                <div className='d-flex justify-content-center mt-3'>
                    <div className='d-flex flex-column'>
                        <i class="fa-solid fa-chevron-down fs-5"></i>
                        <i class="fa-solid fa-chevron-down fs-5"></i>
                        <i class="fa-solid fa-chevron-down fs-5"></i>
                    </div>
                </div>
                <div className='d-flex d-lg-flex flex-column flex-lg-row text-center justify-content-evenly mx-5 py-3 gradient-background' style={{ transform: 'translateY(20px)' }}>
                    <a href='/partner' className='text-white'><h3 className='poppins-regular fw-medium text-white mb-0 fs-5'>For Partners</h3> </a>
                    <hr className='line-between-s1'></hr>
                    <a href='/corporate' className='text-white'><h3 className='poppins-regular fw-medium text-white mb-0 fs-5'>For Corporates</h3></a>
                    <hr className='line-between-s1'></hr>
                    <a href='/individual' className='text-white'><h3 className='poppins-regular fw-medium text-white mb-0 fs-5'>For Individual’s</h3></a>
                </div>
            </div>
            {isOpenpopup && (<BookHealth handleOpenpopup={handleOpenpopup} />)}
        </div>
    )
}
