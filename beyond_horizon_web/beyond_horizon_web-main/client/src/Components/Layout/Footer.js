import React from 'react'

export default function Footer() {
  return (
    <footer class="cs_footer cs_style_1 cs_primary_bg overflow-hidden position-relative">
      <div class="container">
        <div class="cs_height_120 cs_height_lg_80"></div>
        <div class="cs_footer_main cs_version_4">
          <div class="row cs_gap_y_30">
            <div class="col-lg-4">
              <div class="cs_footer_widget cs_text_widget cs_version_2">
                <img src="/assets/images/logonew.svg" alt="Logo" />
                <p class="cs_fs_18 cs_white_color">For every business, individual, and government, Beyond Horizon delivers cutting-edge genomic healthcare solutions.</p>
              </div>
            </div>
            <div class="col-lg-4">
              <div class="cs_footer_widget cs_menu_widget cs_version_3">
                <p class="cs_footer_widget_title cs_fs_24 cs_semibold cs_white_color">Links</p>
                <ul class="cs_fs_18 cs_white_color cs_fs_18 cs_medium cs_mp0">
                  <li><a href="/">About</a></li>
                  <li><a href="/">Services</a></li>
                  <li><a href="/">Solutions</a></li>
                  <li><a href="/">Blog</a></li>
                  <li><a href="/">Contact Us</a></li>
                </ul>
              </div>
            </div>
            <div class="col-lg-4">
              <div class="cs_footer_widget cs_message_widget">
                <p class="cs_footer_widget_title cs_fs_24 cs_semibold cs_white_color">Leading Wellness in the Middle East</p>
                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29521796.62318977!2d22.32532282110882!3d25.41368165763964!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x157ec4658142ffb7%3A0xa5b8320215ea72c!2sMiddle%20East!5e0!3m2!1sen!2sin!4v1747296546146!5m2!1sen!2sin"></iframe>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="cs_footer_bottom cs_version_4">
        <div class="container">
          <div class="cs_footer_bottom_text">
            <div class="cs-copyright cs_fs_18 cs_white_color">All Right Reserved Copyright &copy; {new Date().getFullYear()} <a
              href="#" target="_blank" class="cs_profile_link ms-1">Beyond horizon</a>
            </div>
            <ul class="cs_footer_links cs_version_4 cs_mp0  cs_fs_18 cs_white_color">
              <li><a href="/">Privacy Policy</a></li>
              <li><a href="/">Terms & Conditions</a></li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  )
}
