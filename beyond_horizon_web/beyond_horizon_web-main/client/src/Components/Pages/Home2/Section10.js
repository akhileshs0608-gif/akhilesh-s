import React, { useState } from 'react'

export default function Section10() {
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
        <div className='content-view'>
            <div>
                <h3 className='text-black fs-1 fw-medium text-center mb-5'>FREQUENTLY <span className='sec5-gradient-text fs-1 fw-semibold py-2'>ASKED QUESTIONS</span></h3>
                <div class="row cs_gap_y_30 align-items-center">
                    <div className="cs_accordian_group">
                        {faqs.map((faq, index) => (
                            <div className="cs_accordian cs_style_1 cs_version_4 cs_accent_v4_light" key={index}>
                                <p
                                    className="faq-question cs_accordian_head cs_fs_18 cs_semibold mb-0 d-flex justify-content-between gap-2"
                                    onClick={() => toggleFAQ(index)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {faq.question}
                                    <span className='icon-bg-faq rounded-circle d-flex align-items-center justify-content-center' 
                                    style={{ background: 'radial-gradient(circle , #48B0E4, #0C4E9180)'}}>
                                        <i className={`fa-solid text-white ${activeIndex === index ? 'fa-minus' : 'fa-plus'}`}></i>
                                    </span>
                                </p>
                                {activeIndex === index && (
                                    <div className={`s_accordian_body faq-whole pt-2 ${activeIndex === index ? 'faq-answer' : 'faq-before'}`}>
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