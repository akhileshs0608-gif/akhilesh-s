import React, { useEffect, useState } from 'react'
import Header from '../../Layout/Header'
import Footer from '../../Layout/Footer'
import { SERVER_URL } from '../../../config/config';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Loader from '../../../Loader/Loader';
import { Helmet } from 'react-helmet';

export default function Blog() {
    const { slug } = useParams();
    const [blog, setBlog] = useState(null);
    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const res = await axios.get(`${SERVER_URL}/api/user/blogs/${slug}`);
                setBlog(res.data);
            } catch (err) {
                console.error("Error fetching blog:", err);
            }
        };

        fetchBlog();
    }, [slug]);

    if (!blog) return <div><Loader /></div>;
    return (
        <div style={{ fontFamily: 'Poppins' }}>
            <Helmet>
                <title>{blog.metaTitle}</title>
                <meta name="description" content={blog.metaDescription} />
                <meta name="keywords" content={blog.metaTags} />
            </Helmet>
            <Header />
            <div>
                <div class="cs_height_120 cs_height_lg_80"></div>
                <div class="container pt-3">
                    <div class="row">
                        <div class="col-12">
                            <div class="cs_post_details cs_style_1">
                                <div class="cs_post_thumb cs_radius_5 position-relative overflow-hidden lg:w-[900px] mx-auto blog-image-width">
                                    <img src={`${SERVER_URL}/api/uploads/${blog.featuredImage}`} alt="Post Image" className='h-full w-full object-cover' />
                                </div>
                                <div className='lg:w-[800px] mx-auto'>
                                    <ul class="cs_post_meta cs_type_2 cs_mp0">
                                        <li><i class="fa-regular fa-circle-user cs_accent_color_v1"></i>By Beyond Horizon.</li>
                                        <li><i class="fa-regular fa-calendar-days cs_accent_color_v1"></i>{new Date(blog.createdAt).toLocaleDateString()}</li>
                                    </ul>
                                    {/* <h1 className='fs-2'>{blog.metaTitle}</h1>
                                    <p>{blog.metaDescription}</p> */}
                                    <div className='pb-5' dangerouslySetInnerHTML={{ __html: blog.contentBody }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <style>
                    {`
                        h1{font-size: 30px;}
                        h2{font-size: 25px;}
                        h3{font-size: 20px;}
                    `}
                </style>
            </div>
            <Footer />
        </div>
    )
}


{/*
                        <aside class="col-xl-4 col-lg-5">
                            <div class="cs_height_0 cs_height_lg_50"></div>
                            <div class="cs_sidebar cs_style_1">
                                <div class="cs_sidebar_widget cs_radius_5 cs_search">
                                    <div class="cs_search_box cs_radius_5">
                                        <input type="text" placeholder="Search" />
                                        <span class="cs_search_icon cs_accent_bg_v1 cs_white_color">
                                            <i class="fa-solid fa-magnifying-glass"></i>
                                        </span>
                                    </div>
                                </div>
                                <div class="cs_sidebar_widget cs_radius_5">
                                    <h3 class="cs_sidebar_title cs_fs_24 cs_semibold">Popular Posts</h3>
                                    <div class="cs_post cs_style_2">
                                        <a href="blog-details-right-sidebar.html" class="cs_post_thumb cs_type_2 cs_zoom">
                                            <img src="assets/images/latest_post_3.jpeg" alt="Image" class="cs_zoom_in" />
                                        </a>
                                        <div class="cs_post_info">
                                            <ul class="cs_post_meta cs_type_2 cs_mp0 cs_primary_color">
                                                <li><i class="fa-solid fa-calendar cs_accent_color_v1">
                                                </i>June 13</li>
                                                <li class="cs_accent_color_v1">
                                                    <a href="blog-details-right-sidebar.html" class="cs_accent_color_v1">
                                                        <i class="fa-regular fa-message"></i></a>(05)
                                                </li>
                                            </ul>
                                            <h4 class="cs_post_title cs_fs_18 cs_semibold mb-0"><a href="blog-details-right-sidebar.html">The Complete Web <br /> Developer Guideline</a>
                                            </h4>
                                        </div>
                                    </div>
                                    <div class="cs_post cs_style_2">
                                        <a href="blog-details-right-sidebar.html" class="cs_post_thumb cs_type_2 cs_zoom">
                                            <img src="assets/images/latest_post_4.jpeg" alt="Image" class="cs_zoom_in" />
                                        </a>
                                        <div class="cs_post_info">
                                            <ul class="cs_post_meta cs_type_2 cs_mp0 cs_primary_color">
                                                <li><i class="fa-solid fa-calendar cs_accent_color_v1">
                                                </i>June 01</li>
                                                <li class="cs_accent_color_v1">
                                                    <a href="blog-details-right-sidebar.html" class="cs_accent_color_v1">
                                                        <i class="fa-regular fa-message"></i></a>(12)
                                                </li>
                                            </ul>
                                            <h4 class="cs_post_title cs_fs_18 cs_semibold mb-0">
                                                <a href="blog-details-right-sidebar.html">This Place Really Place<br /> For Awesome Moment</a></h4>
                                        </div>
                                    </div>
                                    <div class="cs_post cs_style_2">
                                        <a href="blog-details-right-sidebar.html" class="cs_post_thumb cs_type_2 cs_zoom">
                                            <img src="assets/images/latest_post_5.jpeg" alt="Image" class="cs_zoom_in" />
                                        </a>
                                        <div class="cs_post_info">
                                            <ul class="cs_post_meta cs_type_2 cs_mp0 cs_primary_color">
                                                <li>
                                                    <i class="fa-solid fa-calendar cs_accent_color_v1"></i>May 13
                                                </li>
                                                <li class="cs_accent_color_v1">
                                                    <a href="blog-details-right-sidebar.html" class="cs_accent_color_v1"><i class="fa-regular fa-message">
                                                    </i></a>(25)
                                                </li>
                                            </ul>
                                            <h4 class="cs_post_title cs_fs_18 cs_semibold mb-0">
                                                <a href="blog-details-right-sidebar.html">This Place Really Place <br /> For Awesome Moment</a>
                                            </h4>
                                        </div>
                                    </div>
                                </div>
                                <div class="cs_sidebar_widget cs_radius_5">
                                    <div class="cs_sidebar_tags">
                                        <h3 class="cs_sidebar_title cs_fs_24 cs_semibold">Popular Tags</h3>
                                        <div class="cs_tag_list">
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Doctor</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Glasses</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Eye Doctor</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Optician</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Health</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Stable</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">Education</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">America</a>
                                            <a href="blog-details-right-sidebar.html#" class="cs_tag_link cs_primary_color cs_semibold cs_radius_5">language</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>*/}