import React from 'react'


export default function Section7() {
    const steps = [
        {
            img: "/assets/images/image.svg",
            title: "Sample Collection",
            description: "Easy-To-Use Saliva Collection Kit For Convenient Testing.",
        },
        {
            img: "/assets/images/image 20.svg",
            title: "Genomic Analysis",
            description:
                "Comprehensive Sequencing Of Both Exons And Introns For Complete Genetic Insight.",
        },
        {
            img: "/assets/images/image (1).svg",
            title: "Consultation",
            description:
                "One-On-One With Our Health Experts To Review Your Genetic Insights And Health Risks.",
        },
        {
            img: "/assets/images/image (2).svg",
            title: "Personalized Health Plan",
            description:
                "Tailored Recommendations For Nutrition, Fitness, And Supplementation, Aligned With Your Genetic Data.",
        },
    ];

    return (
        <div className='py-5'>
        <div className="container text-center">
            <h3 className='text-black fs-1 fw-medium text-center mb-5'>OUR <span className='sec5-gradient-text fs-1 fw-semibold py-2'>SIMPLE, FOUR-STEP PROCESS</span></h3>
            <div className="row gy-4">
                {steps.map((step, index) => (
                    <div className="col-md-6 col-lg-3" key={index}>
                        <div className="step-card h-100 p-4 shadow-sm rounded">
                            <img className="step-icon mx-auto mb-3" src={step.img}></img>
                            <p className="fw-bold text-black">{step.title}</p>
                            <p className="text-muted">{step.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
        </div>
    )
}