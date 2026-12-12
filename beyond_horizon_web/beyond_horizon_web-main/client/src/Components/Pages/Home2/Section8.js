import React from 'react'
import Marquee from "react-fast-marquee";

export default function Section8() {
    const testimonials = [
        {
            quote:
                "I finally found answers I’d been searching for years. The level of personalisation, insight, and care this platform provides is unmatched. It didn’t just change how I view my health—it changed my life.",
            author: "Ayesha M., Dubai",
        },
        {
            quote:
                "I struggled with insomnia for years—nothing seemed to work. But once I understood how my genes affect my sleep cycle, everything changed. With a tailored wellness plan, I now sleep peacefully through the night.",
            author: "Neha T., Dubai",
        },
        {
            quote:
                "Fatigue, headaches, and brain fog were part of my daily life—until I took the test. It revealed hidden nutrient deficiencies and sensitivities I had no idea about. Now I feel energised, focused, and pain-free.",
            author: "Adnan K., Sharjah",
        },
        {
            quote:
                "I was borderline diabetic and couldn’t lose weight no matter what I tried. Their personalized approach showed me exactly what my body responds to. Three months in—I lost weight, balanced my sugar levels, and feel in control again.",
            author: "Ritika S., Abu Dhabi",
        },
        {
            quote:
                "I thought my chronic skin issues were just genetic fate. But through precision testing, I discovered triggers I could actually avoid. Today, my skin is clearer than it’s been in years—and I feel confident again.",
            author: "Zoya R., Al Barsha",
        },
        {
            quote:
                "I’ve struggled with digestive issues for years and couldn’t find relief. After a genetic test, I learned what foods my body was intolerant to. Now, with a personalized diet plan, I feel lighter, healthier, and more in control of my digestion.",
            author: "Ravi P., Dubai",
        },
        {
            quote:
                "My doctor prescribed me multiple medications for my migraines, but none worked long-term. After genetic testing, I understood my body’s response to certain drugs, and now I’m on a treatment plan that actually works. My migraines have reduced significantly.",
            author: "Lina J., Dubai",
        },
        {
            quote:
                "I’ve always felt tired and sluggish, even after a full night’s sleep. A DNA test showed I had a vitamin D deficiency I didn’t know about. After making simple changes, I feel more energetic and alive than ever before.",
            author: "Farhan M., Sharjah",
        },
        {
            quote:
                "I was constantly battling my weight, no matter what I did. The genetic test helped me understand how my body processes food, and I finally discovered the right plan that works for me. I've lost weight, feel amazing, and the results are sustainable.",
            author: "Maya L., Abu Dhabi",
        },
    ];
    return (
        <div className='py-5'>
            <h3 className='text-black fs-1 fw-medium text-center mb-5'>OUR <span className='sec5-gradient-text fs-1 fw-semibold py-2'>VALUABLE TESTIMONIAL</span></h3>
            <div className="testimonial-section text-center">

                <Marquee pauseOnHover speed={40} gradient={false}>
                    <div className="d-flex gap-4 px-2">
                        {testimonials.map((t, i) => (
                            <div className="testimonial-card p-4 rounded shadow-sm" key={i}>
                                <p className="mb-3 text-dark">“{t.quote}”</p>
                                <p className="text-muted mb-0 fst-italic">— {t.author}</p>
                            </div>
                        ))}
                    </div>
                </Marquee>
                <Marquee className='mt-5' pauseOnHover direction="right" speed={40} gradient={false}>
                    <div className="d-flex gap-4 px-2">
                        {testimonials.map((t, i) => (
                            <div className="testimonial-card p-4 rounded shadow-sm" key={i}>
                                <p className="mb-3 text-dark">“{t.quote}”</p>
                                <p className="text-muted mb-0 fst-italic">— {t.author}</p>
                            </div>
                        ))}
                    </div>
                </Marquee>
            </div>
        </div>
    )
}