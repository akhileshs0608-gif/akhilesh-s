import React from 'react'

export default function Footer2() {
  return (
    <div className='position-relative'>
      <div className='footer-mobile-above'>
        {/* <div className='position-absolute footer-mobile rounded-4' style={{ background: 'linear-gradient(to right ,#48B0E4,#0C4E91,#EE3239)', width: '85%', margin: '0 auto', zIndex: 2, padding: '2px' }}>
          <div className=' text-white rounded-4 d-flex d-lg-flex flex-column flex-lg-row gap-3 justify-content-between align-items-center p-4' style={{ background: '#0C4E91' }}>
            <div>
              <p className='mb-0 fw-semibold fs-5'>Want Personalised Health Advice?</p>
              <p className='mb-0'>Message our team directly on WhatsApp and get started in minutes.</p>
            </div>
            <div>
              <a href="https://wa.me/971543627222"
                target="_blank"
                rel="noopener noreferrer"
                className='Chat-whatsapp fw-bold fs-5 cs_white_color d-flex gap-4 align-items-center justify-content-center'>
                <img src='/assets/images/whatsapp.svg'></img>
              </a>
            </div>
          </div>
        </div> */}
      </div>
      <footer class="cs_footer cs_style_1 cs_primary_bg overflow-hidden position-relative">
        <div class="container">
          <div class="cs_height_120 cs_height_lg_80"></div>
          <div class="cs_footer_main cs_version_4">
            <div class="row cs_gap_y_30">
              <div class="col-lg-4">
                <div class="cs_footer_widget cs_text_widget cs_version_2">
                  <img src="/assets/images/newlogo.svg" alt="Logo" />
                  <p class="cs_fs_18 cs_white_color " style={{ textAlign: 'justify' }}>For every business, individual, and government, Beyond Horizon delivers cutting-edge genomic healthcare solutions.</p>
                  <div className='d-flex justify-content-center mt-4 gap-3'>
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
                </div>
              </div>
              <div class="col-lg-4  d-flex align-items-center justify-content-start justify-content-lg-center">
                <div class="cs_footer_widget cs_menu_widget cs_version_3">
                  {/* <p class="cs_footer_widget_title cs_fs_24 cs_semibold cs_white_color">Links</p> */}
                  <ul class="cs_fs_18 cs_white_color cs_fs_18 cs_medium cs_mp0 lg:text-center ">
                    <li><a href="/aboutus">About</a></li>
                    <li><a href="/genomic-panels">Genomic Panels</a></li>
                    <li><a href="/partner">For Partners</a></li>
                    <li><a href="/individual">For Individuals</a></li>
                    <li><a href="/corporate">For Corporates</a></li>
                    <li><a href="/blog">Blog</a></li>
                    <li><a href="/contactus">Contact Us</a></li>
                  </ul>
                </div>
              </div>
              <div class="col-lg-4">
                <div class="cs_footer_widget cs_message_widget">
                  <p class="cs_footer_widget_title cs_fs_24 cs_semibold cs_white_color">Leading Wellness in the Middle East</p>
                  <iframe className='w-100' height={200} src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29521796.62318977!2d22.32532282110882!3d25.41368165763964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x157ec4658142ffb7%3A0xa5b8320215ea72c!2sMiddle%20East!5e0!3m2!1sen!2sin!4v1747296546146!5m2!1sen!2sin"></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="cs_footer_bottom cs_version_4">
          <div class="container">
            <div class="cs_footer_bottom_text">
              <div class="cs-copyright cs_fs_18 cs_white_color">All Right Reserved Copyright &copy; {new Date().getFullYear()} <a
                href="/" target="_blank" class="cs_profile_link ms-1 text-white">Beyond horizon</a>
              </div>
            </div>
          </div>
        </div>

      </footer>
    </div>

  )
}