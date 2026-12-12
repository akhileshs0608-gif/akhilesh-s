import React, { useState } from "react";
import '../Styles/App.css';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    return (
        <div className="w-full z-50 fixed top-0">
        <header className="   cs_site_header cs_style_1 cs_version_4 " style={{ fontFamily: 'Poppins' }}>
            <div className="cs_main_header HEADER cs_white_color">
                <div className="container">
                    <div className="cs_main_header_in">
                        <a href="/" >
                            <img src="/assets/images/newlogo.svg" alt="Logo" />
                        </a>

                        <button
                            className="cs_menu_toggle"
                            style={{ background: "transparent", border: 0 }}
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            <div className={`bars-container ${menuOpen ? "active" : ""}`}>
                                <div className="bars-icon"></div>
                                <div className="bars-icon-2"></div>
                            </div>
                        </button>


                        <div className='cs_nav cs_primary_font cs_white_color cs_nav_active' style={{ fontFamily: 'Poppins' }}>
                            <ul className="cs_nav_list">
                                <li><a href="/">Home</a></li>
                                <li><a href="/aboutus">About</a></li>
                                <li class="menu_item_has_children">
                                    <a>Services <FontAwesomeIcon icon={faChevronDown} className="ml-1 text-xs" /></a>
                                    <ul>
                                        <li><a href="/partner">For partner</a></li>
                                        <li><a href="/individual">For Individuals</a></li>
                                        <li><a href="/corporate">For Corporate</a></li>
                                    </ul>
                                </li>
                                <li><a href="/genomic-panels">Genomic Panels</a></li>
                                <li><a href="/blog">Blog</a></li>
                                <li><a href="/contactus">Contact Us</a></li>
                                <li className="d-block d-sm-none text-center">
                                    <div className="">
                                        <button
                                            onClick={() => { token ? navigate('/user/dashboard') : navigate('/login') }}
                                            className='gradient-button px-4 py-2 rounded-pill text-white fw-semibold'
                                        >
                                            ORDER A DNA TEST
                                        </button>
                                    </div>
                                </li>
                            </ul> 
                        </div>

                        {/* {menuOpen && (
                            <div className='Menu-mobile-header'> 
                                <ul className="Mobile-header" style={{ listStyle: 'none' }}>
                                    <li><a href="/">Home</a></li>
                                    <li><a href="/">About</a></li>
                                    <li><a href="/">Services</a>/li>
                                    <li><a href="/">Genomic Panels</a></li>
                                    <li><a href="/">Blog</a></li>
                                    <li><a href="/">Contact Us</a></li>
                                </ul>
                            </div>)} */}

                        <div className="cs_main_header_right">
                            <button
                                onClick={() => { token ? navigate('/user/dashboard') : navigate('/login') }}
                                className='gradient-button px-4 py-2 rounded-pill fw-semibold'
                            >
                                ORDER A DNA TEST
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        </div>
    );
}



// <li class="menu_item_has_children"><a href="home-v11.html#blog">Blog</a>
//     <ul>
//         <li><a href="blog-right-sidebar.html">Blog Right Sidebar</a></li>
//         <li><a href="blog-left-sidebar.html">Blog Left Sidebar</a></li>
//         <li><a href="blog-list.html">Blog Grig 2</a></li>
//         <li><a href="blog-grid.html">Blog Grid 3</a></li>
//         <li><a href="blog-details-right-sidebar.html">Blog Details Right Sidebar</a></li>
//         <li><a href="blog-details-left-sidebar.html">Blog Details Left Sidebar</a></li>
//         <li><a href="blog-details-no-sidebar.html">Blog Details No Sidebar</a></li>
//     </ul>
// </li>