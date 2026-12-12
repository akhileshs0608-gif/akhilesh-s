import React from 'react';

export default function Section5() {
    return (
        <div className='content-view text-black bg-gradient-to-tr from-slate-50 via-white to-[#48B0E4]/5 overflow-hidden'>
            <div className='flex flex-col lg:flex-row items-center gap-10 lg:gap-16 mt-5'>
                {/* Left Column: Image Card */}
                <div className='relative w-[100%] lg:w-[45%] flex justify-center items-center'>
                    {/* Decorative Background Elements */}
                    <div className='absolute -top-8 -left-8 w-36 h-36 bg-[#48B0E4]/15 rounded-full blur-2xl'></div>
                    <div className='absolute -bottom-8 -right-8 w-48 h-48 bg-[#EE3239]/10 rounded-full blur-2xl'></div>
                    
                    {/* Image Container with premium frame & hover effects */}
                    <div className='relative p-3 bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl director-image-shadow overflow-hidden group w-full max-w-[450px]'>
                        <img 
                            src='/assets/images/hamdanAl.jpeg' 
                            alt='Mr. Hamdan AlMansoori' 
                            className='rounded-2xl object-cover w-full h-[480px] object-top transition-all duration-700 group-hover:scale-105 group-hover:rotate-1'
                        />
                        {/* Elegant overlay card shown on hover */}
                        <div className='absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6 rounded-2xl m-3'>
                            <div className='text-white'>
                                <p className='text-xl font-bold mb-0'>Mr. Hamdan AlMansoori</p>
                                <p className='text-sm opacity-90 mb-0'>Director, Beyond Horizon</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Content & WhatsApp Direct Access */}
                <div className='w-[100%] lg:w-[55%] flex flex-col items-start'>
                    {/* Leadership Badge */}
                    <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-50 text-[#EE3239] border border-red-100 mb-4 animate-pulse'>
                        Leadership & Vision
                    </span>

                    {/* Section Titles */}
                    <h2 className='fs-1 fw-normal mb-1 text-left'>
                        Meet our <span className='aboutus-text-gradient py-2 font-semibold'>Director</span>
                    </h2>
                    <h3 className='text-2xl font-semibold text-gray-800 mb-6'>
                        Mr. Hamdan AlMansoori
                    </h3>

                    {/* Description Paragraphs */}
                    <p className='lg:text-lg text-gray-600 leading-relaxed mb-4 text-justify'>
                        Driving Beyond Horizon's strategic vision, Mr. Hamdan AlMansoori leads the platform in bridging the critical gap between raw genetic science and everyday, personalized longevity management in the UAE and the wider region.
                    </p>
                    <p className='lg:text-lg text-gray-600 leading-relaxed mb-6 text-justify'>
                        Under his leadership, Beyond Horizon partners with clinical leaders, corporate entities, and government agencies to pioneer proactive health ecosystems. We translate advanced genomic data into actionable wellness strategies that elevate the standards of corporate health, public wellness, and preventative medicine.
                    </p>

                    {/* Inspiring Quote Box */}
                    <div className='border-l-4 border-[#0C4E91] pl-4 py-3 italic text-gray-700 bg-blue-50/40 rounded-r-xl mb-8 lg:text-lg w-full'>
                        "Our mission is to translate complex genetic science into daily health actions, leading the charge in personalized healthcare innovation across the region."
                    </div>

                    {/* Premium WhatsApp Contact Card */}
                    <div className='bg-white w-full p-5 rounded-2xl border border-gray-100 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5 hover:shadow-lg transition-shadow duration-300'>
                        <div className='flex flex-col'>
                            <p className='text-xs font-bold uppercase tracking-wider text-gray-400 mb-1'>Direct Connection</p>
                            <p className='text-sm font-semibold text-gray-700 mb-0'>
                                Get in touch with our Director for corporate partnerships and queries.
                            </p>
                        </div>
                        <a 
                            href="https://wa.me/971543627222?text=Hello%20Mr.%20Hamdan%20AlMansoori,%20I%20would%20like%20to%20connect%20regarding%20Beyond%20Horizon." 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className='inline-flex items-center justify-center gap-3 px-5 py-3.5 bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:from-[#128C7E] hover:to-[#075E54] text-white font-bold rounded-xl shadow-lg shadow-green-500/20 hover:shadow-green-500/30 transform hover:-translate-y-0.5 transition-all duration-300'
                        >
                            <i className="fa-brands fa-whatsapp text-2xl"></i>
                            <div className='flex flex-col items-start leading-none text-left'>
                                <span className='text-[10px] uppercase tracking-wider font-semibold opacity-90 mb-1'>Chat on WhatsApp</span>
                                {/* <span className='text-base'>+971 54 362 7222</span> */}
                            </div>
                            
                            {/* Pulse indicator */}
                            <span className="relative flex h-3 w-3 ml-1">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                            </span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
