import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function DNAProductPage() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState(null);

  const images = [
    "/assets/images/DNA-Kit.svg",
    "/assets/images/DNA-Kit.svg",
    "/assets/images/DNA-Kit.svg",
    "/assets/images/DNA-Kit.svg",
    "/assets/images/DNA-Kit.svg",
  ];

  const healthCategories = [
    "Type 2 Diabetes risks",
    "Unique nutritional needs",
    "Cardiovascular & Metabolic health",
    "Hormonal balance & vitality",
    "Mental & cognitive resilience",
    "Future health risks",
    "Bone, immune & aging pathways",
    "Recovery & sleep tendencies",
  ];

  const faqs = [
    {
      question: "Is this a one-time purchase?",
      answer:
        "Yes. The Beyond Horizon Health assessment is a one-time purchase. There are no subscription fees. This DNA analysis helps you understand your body and how to make lifestyle changes that benefit your health,risks to Type 2 Diabetes, and well-being.",
    },
    {
      question: "Are there additional costs?",
      answer:
        "There is no obligation to buy more from Beyond Horizon Health. Once we’ve analyzed your DNA, you will receive a DNA health and wellness assessment that you can choose to take action on using your personalized health plan.",
    },
    {
      question: "What will I learn from the Diabetes Panel test?",
      answer:
        "The Diabetes Panel test reveals how your genes affect your risk for type 2 diabetes, your body’s insulin use, and how you might respond to diabetes medications, empowering you with personalized insights for better diabetes management and prevention.",
    },
    {
      question: "What will I learn from the Men's Health Panel test?",
      answer:
        "The test reveals your genetic risks related to metabolic and endocrine balance, hormonal health and vitality, cardiovascular diseases, neurological health, prostate issues, gastrointestinal function, cancer susceptibility, and immune and longevity pathways. This enables precise guidance for maintaining men’s health and preventing age-related diseases.",
    },
    {
      question: "What will I learn from the Women's Health Panel test?",
      answer:
        "You will learn how your genetics influence hormonal balance, thyroid function, reproductive health (including PCOS and fertility risks), risk for certain cancers, cardiometabolic health, mental well-being, and bone & immune aging pathways. This helps tailor personalized wellness and prevention strategies focused on women’s unique health needs.",
    },
    {
      question: "What will I learn from my analysis?",
      answer:
        "Beyond Horizon Health analyzes 40+ million genetic markers with 98.3% accuracy results,  you'll learn how your genetics influence critical areas like exercise, recovery, nutrition, sleep, and insulin regulation related to diabetes risk. The test reveals how your body manages blood sugar and insulin, helping assess your risk for Type 2 Diabetes and insulin resistance. You’ll receive personalized recommendations to support better health, weight control, and metabolic balance.",
    },
    {
      question: "What's in the DNA kit I'm buying today?",
      answer:
        "Your DNA kit includes:Medical grade DNA swab,Free return shipping envelope to send back your DNA sample,Comprehensive DNA-based health and wellness assessment, Complimentary 1:1 consultation with Beyond Horizon Health Geneticist and Nutritionist to help you understand your results and take action",
    },
    {
      question: "What is the Beyond Horizon Health program?",
      answer:
        "After receiving your test results from Beyond Horizon Health, you will have a personalized 1:1 consultation with expert geneticists and nutritionists. This session is designed to help you fully understand your genetic insights, discuss your personalized wellness plan, and receive tailored guidance on nutrition and lifestyle choices to optimize your health and achieve your goals.",
    },
    {
      question: "How long does it take to get results?",
      answer:
        "The Beyond Horizon DNA test provides rapid, reliable results. You'll receive your kit in about 2-3 days. Once you complete your cheek swab and return the kit, your DNA sample is processed and your results are typically ready within 4 weeks.",
    },
    {
      question: "What is your privacy policy?",
      answer:
        "Your DNA privacy is our utmost priority at Beyond Horizon Health. We use rigorous security, de-identification, and encryption measures to ensure your data remains confidential and protected throughout your journey with us. Your DNA sample is tested and securely destroyed after quality checks and analysis. Your results are stored securely, and you have full control if you wish, you may request the deletion of your data from our systems at any time.",
    },
  ];

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-[#EEF4FF] md:p-[20px] p-[15px] text-black ">
      <div>
        <img src="/assets/images/bhlogonew.svg" />
      </div>

      <div className=" max-w-8xl mx-auto lg:px-4 py-8">
        <div className="row gap-3">
          <div className="col-12 col-lg-5 space-y-4">
            <div className="bg-[#1e1e3f] rounded-2xl overflow-hidden shadow-xl">
              <img
                src={images[selectedImage]}
                alt="DNA Kit"
                className="w-full h-auto"
              />
            </div>

            <div className="flex gap-3 justify-center">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === index
                      ? "border-[#4a9fd8] scale-105"
                      : "border-transparent hover:border-[#4a9fd8]/50"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="col-12 col-lg-6 space-y-5 mt-5 lg:mt-0">
            <div>
              <p className="text-2xl lg:text-4xl font-medium mb-3">
                DNA Health& Wellness Report
              </p>
              <div className="inline-block border border-black rounded-lg px-3 py-1 text-sm font-medium text-[#2c3e50]">
                <p style={{ color: "#00000090" }} className="py-2 mb-0">
                  26,000+ Genes Analyzed
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-0">
              <span className="text-3xl lg:text-4xl font-bold mb-0">
                $399.00
              </span>
              <span className="mb-0 bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] text-white px-4 py-2 rounded-pill text-sm font-medium">
                Save $500.00
              </span>
            </div>
            <p className="text-[#636363] font-medium mt-1">
              Regular Price: $900
            </p>

            <button className="w-full bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] text-white font-medium mb-3 py-3 rounded-pill transition-all shadow-lg hover:shadow-xl">
              Buy Diabetes, Get Men's/Women's Free
            </button>

            <div className="flex flex-wrap gap-4 text-sm  mt-3">
              <div className="flex items-center gap-2">
                <i class="fa-solid fa-truck-fast fa-xl"></i>
                <p className="text-[#636363] mb-0">Free Shipping</p>
              </div>
              <div className="flex items-center gap-2">
                <img src="/assets/images/Shield.svg" />
                <p className="text-[#636363] mb-0">Privacy Guaranteed</p>
              </div>
              <div className="flex items-center gap-2">
                <i class="fa-solid fa-thumbs-up fa-xl"></i>
                <p className="text-[#636363] mb-0">One-Time Purchase</p>
              </div>
            </div>

            <div className="">
              <p className="text-lg font-bold text-black mb-3">
                Simple & easy testing process at-home
              </p>

              <div className="space-y-4">
                <div className="flex gap-2 md:gap-4">
                  <div className=" flex-shrink-0 bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] p-[3px] rounded-pill w-8 md:w-10 h-8 md:h-10 flex justify-center items-center">
                    <div className=" w-100 h-100 bg-white rounded-pill flex items-center justify-center font-bold ">
                      1
                    </div>
                  </div>
                  <div>
                    <p className="text-lg font-bold mb-0">Purchase your kit</p>
                    <p className="text-sm">
                      One time cost, ships free, complete in your home.
                    </p>
                  </div>
                </div>

                <div className="flex md:gap-4 gap-2">
                  <div className=" flex-shrink-0 bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] p-[3px] rounded-pill w-8 h-8 md:w-10 md:h-10 flex justify-center items-center">
                    <div className=" w-100 h-100 bg-white rounded-pill flex items-center justify-center font-bold ">
                      2
                    </div>
                  </div>
                  <div>
                    <p className="text-lg font-bold mb-0">
                      Collect & ship your sample to us
                    </p>
                    <p className="text-sm">
                      Your DNA is processed, and de-identified to remain private
                      and secure forever.
                    </p>
                  </div>
                </div>

                <div className="flex md:gap-4 gap-2">
                  <div className=" flex-shrink-0 bg-gradient-to-b from-[#041536] via-[#112D63] to-[#1A4392] p-[3px] rounded-pill w-8 h-8 md:w-10 md:h-10 flex justify-center items-center">
                    <div className=" w-100 h-100 bg-white rounded-pill flex items-center justify-center font-bold ">
                      3
                    </div>
                  </div>
                  <div>
                    <p className="text-lg font-bold mb-0">
                      Receive your results within 4 Weeks
                    </p>
                    <p className="text-sm">
                      Together we'll review your genetic predispositions, and
                      review your personalized health & wellness assessment.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm mt-3 leading-relaxed">
                Led by our chief Scientist{" "}
                <span className="font-bold">Dr. Roberto Garbman</span>. This is
                where the guesswork ends. Find out what your body needs through
                your DNA in the comfort of your own home.
              </p>
            </div>

            <div className="">
              <p className="text-xl font-bold mb-4">Included:</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <i
                    class="fa-solid fa-circle-check"
                    style={{ color: "#041436" }}
                  ></i>
                  <span className="text-sm">
                    Medical grade at-home DNA swab
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <i
                    class="fa-solid fa-circle-check"
                    style={{ color: "#041436" }}
                  ></i>
                  <span className="text-sm">Free return shipping label</span>
                </li>
                <li className="flex items-start gap-3">
                  <i
                    class="fa-solid fa-circle-check"
                    style={{ color: "#041436" }}
                  ></i>
                  <span className="text-sm">
                    Comprehensive DNA health and wellness report with 26000
                    genes analyzed
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <i
                    class="fa-solid fa-circle-check"
                    style={{ color: "#041436" }}
                  ></i>
                  <span className="text-sm">
                    Free personalized 1:1 walkthrough of health results with
                    Geneticist and Nutritionist
                  </span>
                </li>
              </ul>

              <p className="text-sm mt-4 leading-relaxed">
                With the help of 13 proprietary algorithms we analyze 80-million
                polymorphisms to identify 26000+ genes that create your
                personalized wellness plan. You'll find out:
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                {healthCategories.map((category, index) => (
                  <div className="h-100 bg-gradient-to-tr from-[#0040AB] to-[#5CB2FE] ">
                    <div
                      key={index}
                      className=" rounded-lg p-[2px] h-100 text-center text-sm font-medium transition-colors cursor-pointer"
                    >
                      <div className="bg-[#e1e8f2] flex justify-center items-center h-100 rounded-lg text-xs px-3 py-2">
                        {category}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="">
              <p className="text-xl font-bold mb-3">
                Everything You Need to Know
              </p>

              <div className="space-y-2">
                {faqs.map((faq, index) => (
                  <div key={index} className="border-b border-black">
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between py-3 text-left hover:text-[#4a9fd8] transition-colors"
                    >
                      <span className="font-medium">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#777A80] transition-transform flex-shrink-0 ml-4 ${
                          openFaq === index ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openFaq === index && (
                      <div className="pb-4 text-sm leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
