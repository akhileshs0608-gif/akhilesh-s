import React from 'react'

export default function Questionnaire() {

    const sections = [
        {
            title: "Habits",
            list: [
                { question: "Do You drink ?", answer: "Yes" },
                { question: "Do You smoke ?", answer: "No" },
            ]
        },
        {
            title: "Diet",
            list: [
                { question: "Do you practice intermittent fasting?", answer: "Yes" },
                { question: "Weight management problems?", answer: "No" },
                { question: "Weight management problems?", answer: "No" },
            ]
        }
    ];

    return (
        <div className='bg-white rounded-4 p-4 shadow-md shadow-black/50 text-black flex flex-grow overflow-hidden overflow-y-auto'>
            <div className='w-full space-y-5'>
                {sections.map((section, index) => (
                <div key={index} className="bg-[#EEF4FF] mx-auto rounded-lg p-6 space-y-6 border mb-4">
                    <p className="font-bold text-xl mb-4">{section.title}</p>

                    {section.list.map((item, i) => (
                        <div key={i} className="space-y-1">
                            <p>
                                <span className="font-semibold">{i + 1}.</span> {item.question}
                            </p>
                            <div className="border border-gray-300 rounded-lg px-4 py-2 font-extrabold bg-white">
                                {item.answer}
                            </div>
                        </div>
                    ))}

                </div>
            ))}
            </div>
        </div>
    );
}
