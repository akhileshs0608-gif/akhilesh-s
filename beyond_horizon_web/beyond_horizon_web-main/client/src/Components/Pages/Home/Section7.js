import React, { useEffect, useState } from 'react'
import { SERVER_URL } from '../../../config/config';
import axios from 'axios';

export default function Section7() {

    const [blogs, setBlogs] = useState([]);
    const [showAll, setShowAll] = useState(false);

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

    const visibleBlogs = showAll ? blogs : blogs.slice(0, 3);


    return (
        <div>
            <section class="cs_accent_v4_light position-relative" id="blog">
                <div class="cs_height_120 cs_height_lg_80"></div>
                <div class="container">
                    <div class="cs_section_heading cs_style_1 text-center">
                        <h3 class="cs_section_title_up cs_accent_color_v4 cs_semibold cs_fs_24">Our Blog update</h3>
                        <p class="cs_section_title cs_semibold cs_fs_45 mb-0" style={{ color: '#002935' }}>Recent Important Stories <br /> Daily Updated
                        </p>
                    </div>
                    <div class="cs_height_45 cs_height_lg_30"></div>
                    <div className="row cd_gap_y_30">
                        {visibleBlogs.length > 0 ?
                            (visibleBlogs.map((blog, index) => (
                                <div key={index} className="col-lg-4 wow fadeInUp">
                                    <article className="cs_post cs_style_1 cs_version_4">
                                        <a href={`/blog/${blog.slug}`} className="cs_post_thumb cs_radius_5 cs_zoom position-relative">
                                            <img src={`${SERVER_URL}/api/uploads/${blog.featuredImage}`} alt="Post Thumb" className="cs_zoom_in" style={{ width: "356px",height: "250px"}} />
                                        </a>
                                        <div className="cs_post_info cs_white_bg">
                                            <div className="cs_post_meta_wrap">
                                                <div className="cs_post_meta">
                                                    <div className="cs_post_meta_icon cs_accent_color_v4">
                                                        <i className="fa-regular fa-circle-user"></i>
                                                    </div>
                                                    <a href="#" className="mb-0">By Admin</a>
                                                </div>
                                                <div className="cs_post_meta">
                                                    <div className="cs_post_meta_icon cs_accent_color_v4">
                                                        <i className="fa-regular fa-calendar-days"></i>
                                                    </div>
                                                    <p className="mb-0">{new Date(blog.createdAt).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <h3 className="cs_post_title cs_fs_24 cs_semibold">
                                                <a href={`/blog/${blog.slug}`}>{blog.blogTitle}</a>
                                            </h3>
                                            <p className="cs_post_subtitle">{blog.shortSummary}</p>
                                            <hr />
                                            <a href={`/blog/${blog.slug}`} className="cs_post_btn cs_primary_color cs_medium">
                                                Read More
                                                <img src="assets/images/icons/arrow_icon4.svg" alt="Icon" />
                                            </a>
                                        </div>
                                    </article>
                                </div>
                            ))) : (
                                <div className='blur-blog d-flex justify-content-center align-items-center text-black fw-bold cs_fs_45 border rounded' style={{ padding: '200px 0' }}>
                                    Comming Soon
                                </div>
                            )}
                        {blogs.length > 3 && (
                            <div className="col-12 text-center mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowAll(prev => !prev)}
                                >
                                    {showAll ? 'Show Less' : 'Show More'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
                <div class="cs_blog_shape1 position-absolute wow fadeInDown">
                    <img src="assets/images/testimonial_shape3.svg" alt="Shape" />
                </div>
                <div class="cs_blog_shape2 position-absolute wow fadeInUp">
                    <img src="assets/images/testimonial_shape3.svg" alt="Shape" />
                </div>
                <div class="cs_height_120 cs_height_lg_80"></div>
            </section>
        </div>
    )
}
