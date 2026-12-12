import React, { useState } from 'react';

export default function Section6() {
    const Our_Solution = [
        {
            bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg.svg',
            iconimg: 's601.svg',
            heading: 'Personalized Healthcare',
            paragragh: 'Genetic screening provides tailored insights into your unique genetic makeup, allowing healthcare providers to offer personalized treatment plans. This means that your diet, medications, and overall wellness strategies can be customized to suit your specific genetic profile, ensuring that you receive the most effective care for your body.'
        },
        {
            bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg2.svg',
            iconimg: 's601.svg',
            heading: 'Early Detection of Diseases',
            paragragh: 'Through genetic screening, potential health risks such as cancer, heart disease, and neurological conditions can be detected long before symptoms appear. Early detection enables proactive interventions, helping you manage or even prevent the development of serious health issues, thereby enhancing your long-term health prospects.'
        },
        {
            bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg3.svg',
            iconimg: 's602.svg',
            heading: 'Informed Lifestyle Strategies',
            paragragh: 'By understanding your genetic predispositions, you can make informed lifestyle changes that significantly impact your quality of life. Whether it’s adjusting your diet, incorporating specific exercises, or avoiding certain environmental factors, genetic screening empowers you to take control of your wellness journey.'
        },
        {
            bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg4.svg',
            iconimg: 's602.svg',
            heading: 'Tailored Medication Management',
            paragragh: 'We explore how genetics influence medication responses. By conducting genetic screening, healthcare providers can predict how well you metabolize certain drugs, reducing adverse effects and enhancing treatment effectiveness. This allows clinicians to prescribe medications specifically tailored to your genetic profile.'
        },
        {
            bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg5.svg',
            iconimg: 's602.svg',
            heading: 'Longevity and Aging',
            paragragh: 'Genetic screening can reveal information about how your body is likely to age, including how well you metabolize nutrients and resist age-related conditions. This data allows for targeted interventions to enhance longevity and maintain your physical and cognitive functions as you grow older, improving your overall quality of life.'
        },
        // {
        //     bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg6.svg',
        //     iconimg: 's602.svg',
        //     heading: 'Family Planning and Genetic Inheritance',
        //     paragragh: 'For couples planning to have children, genetic screening is vital for identifying hereditary risks, even among asymptomatic carriers. This knowledge enables informed family planning decisions and options to manage or prevent the transmission of genetic conditions, such as through preimplantation genetic diagnosis (PGD).'
        // },
        // {
        //     bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg7.svg',
        //     iconimg: 's602.svg',
        //     heading: 'Preventive Health Strategies',
        //     paragragh: 'Rather than waiting for symptoms to appear, genetic screening offers the ability to implement preventive health measures. By knowing which diseases you are predisposed to, you can work with healthcare providers to monitor and mitigate risks through targeted interventions like lifestyle adjustments or early medical treatments.'
        // },
        // {
        //     bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg8.svg',
        //     iconimg: 's602.svg',
        //     heading: 'Nutritional and Fitness Optimization',
        //     paragragh: 'Your genetic makeup influences how your body metabolizes nutrients and responds to exercise. Genetic screening allows you to craft a nutrition and fitness plan that is customized for your body, maximizing your physical performance and overall health outcomes, while ensuring that your body receives the support it needs as you age.'
        // },
        // {
        //     bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg9.svg',
        //     iconimg: 's602.svg',
        //     heading: 'Cognitive Health Preservation',
        //     paragragh: 'Genetic screening can reveal your risk for cognitive decline or neurological disorders. By identifying these risks early, you can take preventive actions such as engaging in brain-healthy activities and targeted medical interventions that help preserve cognitive functions and maintain mental clarity throughout your life.'
        // },
        // {
        //     bgimage: 'https://beyondhorizon.s3.ap-south-1.amazonaws.com/Assets/sec6bg10.svg',
        //     iconimg: 's602.svg',
        //     heading: 'Improving Pediatric Health and Development',
        //     paragragh: 'Genetic screening is vital for children’s health and development, facilitating early detection of genetic conditions that may impact growth. This allows for timely interventions and better health outcomes. It also aids in monitoring developmental milestones and creating personalized nutrition and lifestyle plans to support optimal well-being.'
        // }
    ];

    const Tabs = [
        'Personalized Healthcare',
        'Early Detection of Diseases',
        'Informed Lifestyle Strategies',
        'Tailored Medication Management',
        'Longevity and Aging',
        // 'Family Planning and Genetic Inheritance',
        // 'Preventive Health Strategies',
        // 'Nutritional and Fitness Optimization',
        // 'Cognitive Health Preservation',
        // 'Improving Pediatric Health & Development'
    ];

    const [activeIndex, setActiveIndex] = useState(0);

    return (
        <div className='pb-5'>
            <div className='sec6-content-view'>
                <h2 className='text-black fs-1 fw-medium mb-0 grid'>OUR <div className='inline'><span className='sec5-gradient-text fs-1 fw-semibold'>SOLUTIONS</span></div></h2>
                <div className='d-flex d-lg-row flex-column flex-lg-row justify-content-between gap-4 mt-4 text-black' style={{ overflowX: 'auto' }}>
                    {Tabs.map((tab, index) => (
                        <div style={{ display: 'grid', alignContent: 'space-between' }}>
                            <a
                                key={index}
                                className={`rounded ${activeIndex === index ? 'sec-6-text-gradient fw-semibold' : 'text-black'}`}
                                style={{ cursor: 'pointer' }}
                                onClick={() => setActiveIndex(index)}
                            >
                                {tab}
                            </a>
                            <div className={`mt-2 ${activeIndex === index ? 'height-bar' : 'height-bar-before'} `}>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                {Our_Solution[activeIndex] ? (
                    <div className='position-relative pb-5 mt-4'>
                        <div
                            className='d-flex sec-6-radial-gradient'
                            style={{
                                backgroundImage: `url(${Our_Solution[activeIndex].bgimage})`,
                            }}
                        >
                            <div className='col-lg-6'>
                                <img src={`/assets/images/${Our_Solution[activeIndex].iconimg}`} className='mb-4' />
                                <p className='fs-2 text-white fw-semibold'>{Our_Solution[activeIndex].heading}</p>
                                <p className='fw-medium' style={{ color: '#FFFFFFBF', lineHeight: '2rem', textAlign: 'justify' }}>
                                    {Our_Solution[activeIndex].paragragh}
                                </p>
                            </div>
                        </div>
                        <div key={activeIndex} className='sec-6-gradient-bg'></div>
                    </div>
                ) : (
                    <div className='text-muted p-4'>Coming Soon...</div>
                )}
            </div>
        </div>
    );
}
