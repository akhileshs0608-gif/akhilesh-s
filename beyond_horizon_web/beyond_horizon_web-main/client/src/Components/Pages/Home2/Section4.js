import React, { useState } from 'react'
import CountUp from 'react-countup'
import '../../Styles/App.css'
import SliderService from '../Slider/SliderService'
import BookHealth from '../Popup/BookHealth'

export default function Section4() {
    const [isOpenpopup, setOpenpopup] = useState(false)

    const handleOpenpopup = () => {
        setOpenpopup(!isOpenpopup)
    }
    return (
        <div className='pt-5'>
            <div className='position-relative'>
                <div className='section-4-grid text-center position-relative' style={{ zIndex: 2 }}>
                    <div>
                        <div className='d-flex justify-content-center'>
                            <img src='/assets/images/s401.svg' className='sec-3-img'></img>
                        </div>
                        <div className='d-flex justify-content-center mt-4'>
                            <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={26000} duration={10} /></p>
                        </div>
                        <p className='text-black mb-0 mt-2'>Genes Analyzed</p>
                    </div>
                    <div>
                        <div className='d-flex justify-content-center'>
                            <img src='/assets/images/s402.svg' className='sec-3-img'></img>
                        </div>
                        <div className='d-flex justify-content-center mt-4'>
                            <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={25} duration={10} />+ M</p>
                        </div>
                        <p className='text-black mb-0 mt-2'>Scientific publications Monitored</p>
                    </div>
                    <div>
                        <div className='d-flex justify-content-center'>
                            <img src='/assets/images/s403.svg' className='sec-3-img'></img>
                        </div>
                        <div className='d-flex justify-content-center mt-4'>
                            <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={16} duration={10} />+ M</p>
                        </div>
                        <p className='text-black mb-0 mt-2'>Polymorphisms & Mutations Analyzed</p>
                    </div>
                    <div>
                        <div className='d-flex justify-content-center'>
                            <img src='/assets/images/s404.svg' className='sec-3-img'></img>
                        </div>
                        <div className='d-flex justify-content-center mt-4'>
                            <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={40} duration={10} />+ M</p>
                        </div>
                        <p className='text-black mb-0 mt-2'>Genetic markers</p>
                    </div>
                    <div>
                        <div className='d-flex justify-content-center'>
                            <img src='/assets/images/s405.svg' className='sec-3-img'></img>
                        </div>
                        <div className='d-flex justify-content-center mt-4'>
                            <p className='sec4-gradient-text mb-0 fs-4 fw-semibold'><CountUp end={98} duration={10} />%</p>
                        </div>
                        <p className='text-black mb-0 mt-2'>Accuracy with Results</p>
                    </div>
                    <img src='/assets/images/redglow.svg' className='position-absolute' style={{ bottom: 0 }}></img>
                </div>
                <img src='/assets/images/s4blue-glow.svg' className='position-absolute' style={{ top: '-15rem', right: 0, zIndex: -2 }}></img>
            </div>
            <div className="section4-bg row d-flex flex-column flex-lg-row position-relative" style={{ backgroundImage: 'url("/assets/images/sec4bg.png")' }}>
                <div className=" col-lg-6 d-flex justify-content-center align-items-center ">
                    <SliderService />
                </div>
                <div className=" col-lg-5 text-center our-services-on-right">
                    <h2 className="fs-1 text-black fw-medium mb-3 grid">OUR <span className="fs-1 sec4-1-gradient-text fw-semibold">SERVICES</span></h2>
                    <h3 className="mt-4 text-black fs-4 fw-medium" style={{ lineHeight: '2.5rem' }}>
                        GENOMICS HEALTHCARE FOR ENTERPRISES
                    </h3>
                    <div className="text-center">
                        <button className="gradient-button-over rounded-pill mt-2" onClick={handleOpenpopup} style={{ padding: '1px' }}>
                            <button className="gradient-button px-5 py-2 rounded-pill fw-bold fs-5 text-white">
                                Book For Genomic Consultation
                            </button>
                        </button>
                    </div>
                </div>

            </div>
            {isOpenpopup && (<BookHealth handleOpenpopup={handleOpenpopup} />)}
        </div>
    )
}
