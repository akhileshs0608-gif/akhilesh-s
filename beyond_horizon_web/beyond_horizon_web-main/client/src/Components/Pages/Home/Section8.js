import React, { useState } from 'react'
import '../../Styles/App.css';

export default function Section8() {
    const faqs = [
        {
            question: "How is precision health different from traditional healthcare?",
            answer: "Traditional healthcare often treats symptoms after they appear. Precision health uses your genetic, environmental, and lifestyle data to predict and prevent diseases before they start — offering truly personalised care."
        },
        {
            question: "Can DNA tests really predict my future health?",
            answer: "Yes. DNA tests can reveal genetic predispositions to conditions like diabetes, cardiovascular disease, obesity, and more. This allows for early lifestyle changes that reduce your health risks significantly."
        },
        {
            question: "What is biological age and how do you measure it?",
            answer: "Biological age reflects how old your body truly is — based on genetics, lifestyle, and cellular health. We measure it using DNA methylation patterns, offering a more accurate view of aging than your birth age."
        },
        {
            question: "How accurate is genomic testing for health insights?",
            answer: "Genomic testing is highly accurate when backed by advanced algorithms and large datasets. Beyond Horizon analyses over 40 million genetic markers to deliver medically relevant and actionable insights."
        },
        {
            question: "What kind of diseases or risks can your DNA reveal?",
            answer: "Your DNA can reveal risks for chronic illnesses such as heart disease, Alzheimer’s, metabolic disorders, cancer, and even food intolerances. Early knowledge helps with better prevention."
        },
        {
            question: "How does Beyond Horizon personalise health plans?",
            answer: "We combine your genetic profile, biological age, and lifestyle data to create a tailored plan covering nutrition, fitness, supplements, and preventive therapies — all delivered through our genomic wellness engine."
        },
        {
            question: "Is DNA health testing suitable for healthy individuals?",
            answer: "Absolutely. Even if you feel healthy, DNA testing helps you optimize performance, prevent future issues, and personalise your lifestyle for better long-term well-being."
        },
        {
            question: "What is methylation and why does it matter in aging?",
            answer: "Methylation is a natural process that influences gene expression. As you age, methylation patterns change — affecting how your body functions. Tracking this helps us understand and slow biological aging."
        },
        {
            question: "Can I use my genetic data to improve my fitness routine?",
            answer: "Yes. Your DNA can reveal how your body responds to exercise, recovery needs, injury risk, and endurance potential — allowing you to train smarter and see better results."
        },
        {
            question: "How secure is my genetic information with Beyond Horizon?",
            answer: "We follow the highest global standards for data privacy and encryption. Your genetic data is stored securely, used only for your wellness journey, and never shared without consent."
        },
    ];


    const [activeIndex, setActiveIndex] = useState(0);

    const toggleFAQ = (index) => {
        setActiveIndex(activeIndex === index ? null : index);
    };

    return (
        <div>
            <div class="container">
                <div class="cs_section_heading cs_style_1 text-center">
                    <h3 class="cs_section_title_up cs_accent_color_v4 cs_semibold cs_fs_24">People Also Ask</h3>
                    <h2 class="cs_section_title cs_semibold cs_fs_45 mb-0">Frequently Asked Questions About</h2>
                </div>
                <div class="cs_height_60 cs_height_lg_40"></div>
                <div class="row cs_gap_y_30 align-items-center">
                    <div className="cs_accordian_group">
                        {faqs.map((faq, index) => (
                            <div className="cs_accordian cs_style_1 cs_version_4 cs_accent_v4_light" key={index}>
                                <p
                                    className="faq-question cs_accordian_head cs_fs_18 cs_semibold mb-0 d-flex justify-content-between"
                                    onClick={() => toggleFAQ(index)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {faq.question}
                                    <span>
                                        <i className={`fa-regular ${activeIndex === index ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                    </span>
                                </p>
                                {activeIndex === index && (
                                    <div className={`s_accordian_body faq-whole ${activeIndex === index ? 'faq-answer' : 'faq-before'}`}>
                                        {faq.answer}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
