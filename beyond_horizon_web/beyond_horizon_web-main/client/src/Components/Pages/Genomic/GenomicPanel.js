import React, { useState } from 'react';
import './genomic.css'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHeartCirclePlus } from '@fortawesome/free-solid-svg-icons';
import { Helmet } from "react-helmet";
import Menshealth from './Menshealth';
import Womensheath from './Womensheath';
import PediatricPanel from './PediatricPanel';
import Header from '../../Layout/Header';
import Footer2 from '../../Layout/Footer2';
import BreastCancer from './BreastCancer';
import AllergiesPanel from './AllergiesPanel';
import FertilityPanel from './FertilityPanel​';
import DentalPanel from './DentalPanel';
import NeurodegenerativePanel from './NeurodegenerativePanel';
import Antioxidants from './Antioxidants';
import Gastrointestinal from './Gastrointestinal';
import Oncologic from './Oncologic';
import SportsPanel from './SportsPanel';
import Gynecology from './GynecologyPanel';
import OpthalmologyPanel from './OpthalmologyPanel';
import SkinPanel from './SkinPanel';
import OrthopedicPanel from './OrthopedicPanel';
import AutoimmunePanel from './AutoimmunePanel';
import HematologyPanel from './HematologyPanel';
import GeneticPanel from './GeneticPanel';
import EndocrinologyPanel from './EndocrinologyPanel';
import SusceptibilityPanel from './SusceptibilityPanel';
import LifeHormonesPanel from './LifeHormonesPanel';
import MicrobiomePanel from './MicrobiomePanel';
import NutritionPanel from './NutritionPanel';
import FacialPanel from './FacialPanel';
import InflamationPanel from './InflamationPanel';
import TEApanel from './TEApanel';
import DiabetesPanel from './DiabetesPanel';
import MTHFRpanel from './MTHFRpanel';
import BehavioralPanel from './BehavioralPanel';
import HairPanel from './HairPanel';

const GenomicPanel = () => {

  const panels = [
    "Men's Health Panel",
    "Women's Health Panel",
    "Pediatric Panel",
    "Breast Cancer Panel",
    "Allergies Panel",
    "Fertility Panel",
    "Dental Panel",
    "Neurodegenerative Panel",
    "Antioxidants, Vitamins, And Minerals",
    "Gastrointestinal Disease Panel",
    "Oncologic Panel",
    "Sports Panel",
    "Panel Of Gynecology And Obstetrics",
    "Ophthalmology Panel",
    "Skin Panel",
    "Orthopedic & Rheumatology Panel",
    "Autoimmune Disease Panel",
    "Hematology Panel",
    "Genetic Disorders Panel",
    "Endocrinology and Metabolism Panel",
    "Susceptibility to Coronavirus",
    "Life Hormones Panel",
    "Microbiome Panel",
    "Nutrition Panel",
    "Facial Harmonization",
    "Inflammations",
    "TEA (Version 3.0 ) - Updated 12.06.2021",
    "Diabetes",
    "MTHFR",
    "Behavioral",
    "Hair"
  ];

  const panelImages = {
    "Men's Health Panel": "/assets/images/Genomicpanel4.svg",
    "Women's Health Panel": "/assets/images/Genomic102.svg",
    "Pediatric Panel": "/assets/images/Genomic103.svg",
    "Breast Cancer Panel": "/assets/images/Genomic104.svg",
    "Allergies Panel": "/assets/images/Genomic105.svg",
    "Fertility Panel": "/assets/images/Genomic106.svg",
    "Dental Panel": "/assets/images/Genomic107.svg",
    "Neurodegenerative Panel": "/assets/images/Genomic108.svg",
    "Antioxidants, Vitamins, And Minerals": "/assets/images/Genomic109.svg",
    "Gastrointestinal Disease Panel": "/assets/images/Genomic110.svg",
    "Oncologic Panel":"/assets/images/Genomic111.svg",
    "Sports Panel":"/assets/images/Genomic112.svg",
    "Panel Of Gynecology And Obstetrics": "/assets/images/Genomic113.svg",
   "Ophthalmology Panel":"/assets/images/Genomic114.svg",
   "Skin Panel":"/assets/images/Genomic115.svg",
   "Orthopedic & Rheumatology Panel":"/assets/images/Genomic116.svg",
   "Autoimmune Disease Panel":"/assets/images/Genomic117.svg",
   "Hematology Panel":"/assets/images/Genomic118.svg",
   "Genetic Disorders Panel":"/assets/images/Genomic119.svg",
   "Endocrinology and Metabolism Panel":"/assets/images/Genomic120.svg",
   "Susceptibility to Coronavirus":"/assets/images/Genomic121.svg",
   "Life Hormones Panel":"/assets/images/Genomic122.svg",
   "Microbiome Panel":"/assets/images/Genomic123.svg",
   "Nutrition Panel":"/assets/images/Genomic124.svg",
   "Facial Harmonization":"/assets/images/Genomic125.svg",
   "Inflammations":"/assets/images/Genomic126.svg",
   "TEA (Version 3.0 ) - Updated 12.06.2021":"/assets/images/Genomic127.svg",
   "Diabetes":"/assets/images/Genomic128.svg",
   "MTHFR":"/assets/images/Genomic129.svg",
   "Behavioral":"/assets/images/Genomic130.svg",
   "Hair":"/assets/images/Genomic131.svg",










  };

  const panelComponents = {
    "Men's Health Panel": <Menshealth />,
    "Women's Health Panel": <Womensheath />,
    "Pediatric Panel": <PediatricPanel />,
    "Breast Cancer Panel": <BreastCancer />,
    "Allergies Panel": <AllergiesPanel />,
    "Fertility Panel": <FertilityPanel />,
    "Dental Panel": <DentalPanel/>,
    "Neurodegenerative Panel": <NeurodegenerativePanel/> ,
    "Antioxidants, Vitamins, And Minerals": <Antioxidants/>,
    "Gastrointestinal Disease Panel": <Gastrointestinal/>,
    "Oncologic Panel": <Oncologic/>,
    "Sports Panel": <SportsPanel/>,
    "Panel Of Gynecology And Obstetrics": <Gynecology/>,
    "Ophthalmology Panel": <OpthalmologyPanel/>,
    "Skin Panel": <SkinPanel/>,
    "Orthopedic & Rheumatology Panel": <OrthopedicPanel/>,
    "Autoimmune Disease Panel": <AutoimmunePanel/>,
    "Hematology Panel": <HematologyPanel/>,
    "Genetic Disorders Panel": <GeneticPanel/>,
    "Endocrinology and Metabolism Panel": <EndocrinologyPanel/>,
    "Susceptibility to Coronavirus": <SusceptibilityPanel/>,
    "Life Hormones Panel": <LifeHormonesPanel/>,
    "Microbiome Panel": <MicrobiomePanel/>,
    "Nutrition Panel": <NutritionPanel/>,
    "Facial Harmonization": <FacialPanel/>,
    "Inflammations": <InflamationPanel/>,
    "TEA (Version 3.0 ) - Updated 12.06.2021": <TEApanel/>,
    "Diabetes": <DiabetesPanel/>,
    "MTHFR": <MTHFRpanel/>,
    "Behavioral": <BehavioralPanel/>,
    "Hair": <HairPanel/>,








  };

  const [selected, setSelected] = useState("Men's Health Panel");



  return (
    <div>
      <Helmet>
        <title>Genomic Panel | DNA Testing for Precision Health – Beyond Horizon</title>
        <meta
          name="description"
          content="We offer your full health potential with Beyond Horizon’s Complete Genomic Panel. A comprehensive DNA-based health assessment covering cardiovascular, neurological, hormonal, immune, digestive, and cancer risks—personalized for lifelong wellness."
        />
        <meta
          name="keywords"
          content="genomic panel, full DNA health test, precision medicine UAE, genetic health screening, disease risk DNA test, personalized health UAE, genetic mutations, hormone profile genetics, cancer predisposition test, Beyond Horizon genomics"
        />
      </Helmet>
      <Header />
      <div className="main-container poppins-regular pt-18 lg:pt-20 " >
        <img src='/assets/images/Genomicpanel2.svg' alt='Genomicpanel1' className=' Genomicpanel1 ' />

        <div className=' sec-1 '>
          <div className=' sec-1a '>
            <img src='/assets/images/Genomicpanel1.svg' alt='Genomicpanel2' className=' Genomicpanel2 ' />
            <div className=' sec-1b '>
              <h1 className='text-black font-semibold' style={{fontSize:'28px'}}>Position Genetic Testing as the Blueprint for Precision Health</h1>
              <p className=' sec-1para '>Precision health testing delivers personalised healthcare solutions by analysing each individual’s unique genetic profile, lifestyle, environment, and other personal factors.
              </p>
            </div>
          </div>
        </div>

        <div className='sec-2'>
          <div className='sec-2a'>
            <p className='sec-1subhead '>Our key objectives include:</p>
            <ul className=' a '>
              <li className=' b '><strong>Determining personalised care</strong> plans tailored to each individual.</li>
              <li className=' b '><strong>Detecting genetic mutations</strong> linked to undiagnosed or inherited conditions.</li>
              <li className=' b '><strong>Preventing adverse drug reactions</strong> through gene-based medication insights.</li>
              <li className=' b '><strong>Identifying risk factors</strong> to guide lifestyle and environmental recommendations that support long-term wellness.</li>
            </ul>
          </div>
          <div className='sec-2b '>
            <img src='/assets/images/Genomicpanel3.svg' alt='Genomicpanel3' className='Genomicpanel3' />
          </div>
        </div>
        <div className='sec-3 gap-4'>
          <div className='w-[100%] lg:w-[30%]'>
            {panels.map((panel) => (
              <button
                key={panel}
                onClick={() => setSelected(panel)}
                className={`w-full flex items-center text-start mb-2 gap-2 px-4 py-2 rounded text-white text-sm font-medium transition-all duration-300 shadow-md
            ${selected === panel
                    ? "bg-genomin-radial"
                    : "bg-[#48B0E4]"
                  }`}
              >
                <FontAwesomeIcon icon={faHeartCirclePlus} className="text-white" />
                {panel}
              </button>
            ))}
          </div>
          <div className='w-[100%] lg:w-[70%]'>
            {panelImages[selected] && (
              <img src={panelImages[selected]} alt={selected} className="" />
            )}
            <div>
              {panelComponents[selected] || (
                <p className="text-black py-5 text-center text-2xl">Component not implemented for: <strong>{selected}</strong></p>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer2 />

      <style>
        {`
        .main-container {
    background-color: white;
    color: black;
    width: 90%;
    margin: auto;
}

.Genomicpanel1 {
    border-radius: 20px;
}

.Genomicpanel2 {
    border-radius: 20px;
    width: 25%;
}

.sec-1 {
    background-image: linear-gradient(93.29deg, rgba(72, 176, 228, 0.6) 0%, rgba(72, 176, 228, 0.6) 50.94%, rgba(12, 78, 145, 0.6) 101.88%);
    padding: 1.5px;
    width: 100%;
    margin-top: 60px;
    border-radius: 20px;
}

.sec-1a {
    background: radial-gradient(180.7% 341.77% at -30.5% -132.9%, rgba(255, 255, 255, 0.9) 7.08%, #FFFFFF 59.35%, rgba(72, 176, 228, 0.5) 96.69%);
    width: 100%;
    border-radius: 20px;
    display: flex;
    align-items: center;
    gap: 30px;
}

.bg-genomin-radial{
    position: relative;
    z-index: 0;
    overflow: hidden;
}

.bg-genomin-radial::after {
    content: '';
    position: absolute;
    width: 200%;
    height: 200%;
    top: 50%;
    right: 0;
    transform: translateY(-50%);
    background-image: radial-gradient( #48B0E4 , #0C4E91, #EE3239);
    z-index: -1;
    border-radius: 7px;
}

@media (max-width: 768px) {
    .sec-1a {
        flex-direction: column;
        gap: 20px;
        padding: 15px;
        justify-content: center;
    }

    .Genomicpanel2 {
        border-radius: 20px;
        width: 80%;
    }

    .main-container {
        width: 100%;
        margin: auto;
    }
}

@media (max-width: 480px) {
    .sec-1a {
        flex-direction: column;
        gap: 15px;
        padding: 10px;
    }

    .sec-1para {
        width: 95% !important;
    }
}

.sec-1b {
    width: 80%;
}

.sec-1subhead {
    font-weight: 700;
    font-size: large;
    text-align: justify;
}

.sec-1para {
    text-align: justify;
    margin-top: 20px;
    width: 85%;
}

.sec-2 {
    background: linear-gradient(180deg, #FFFFFF 0%, rgba(72, 176, 228, 0.2) 100%);
    width: 100%;
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-left: 20px;
    border: 1px solid #00000020;
    margin-top: 45px;
}

.sec-2a {
    padding: 10px;
}

.sec-2b {
    width: 35%;
}

ul.a {
    list-style-type: disc;
    list-style-position: outside;
    text-align: left;
    padding: 30px;
    list-style: #48B0E4;
}

li.b::marker {
    color: #48B0E4;
}

li.b {
    margin-top: 15px;
}

.Genomicpanel3 {
    width: 100%;
}

@media (max-width: 768px) {
    .sec-2 {
        flex-direction: column;
    }

    .Genomicpanel3 {
        display: none;
        width: 0%;
    }

    ul.a {
        padding: 10px;
    }
}

@media (max-width: 480px) {
    .sec-1a {
        flex-direction: column;
        gap: 15px;
        padding: 10px;
    }

    .sec-1para {
        width: 95% !important;
    }
}

.sec-3 {
    border: 1px solid #48B0E4;
    border-radius: 20px;
    padding: 20px;
    width: 100%;
    margin-top: 45px;
    display: flex;
}

.sec-3a {
    width: 30%;
}

.sec-3b {
    width: 70%;
    border: 1px solid #000000;
    border: 10px;
}

.table-head {
    background: linear-gradient(90deg, #48B0E4 0%, #0C4E91 100%);
    width: 100%;
    padding: 20px 10px;
}

.table-wrapper {
    width: 100%;
    overflow-x: auto;
    display: flex;
    justify-content: center;
}

table {
    width: 100%;
    border-collapse: collapse;
    background-color: #fdfdfd;
    border: 1px solid #ccc;
    font-family: 'Segoe UI', sans-serif;
}

th,
td {
    padding: 12px 16px;
    border: 1px solid #00000070;
    vertical-align: top;
}

th {
    color: #fff;
    text-align: left;
    font-weight: 600;
}

td ul {
    margin: 0;
    padding-left: 20px;
    list-style-type: disc;
}

li.b {
    list-style: none;
    text-align: left;
    margin-top: 0;
}

.table-body {
    color: #00000080;
}


@media (max-width: 768px) {
    table {
        font-size: 14px;
    }

    th,
    td {
        padding: 10px 12px;
    }

    td ul {
        padding-left: 16px;
    }

    .sec-3 {
        flex-direction: column;
    }

    .sec-3a {
        width: 0%;
    }

    .sec-3b {
        width: 100%;
    }
}

@media (max-width: 480px) {
    .table-wrapper {
        padding: 10px;
    }

    table {
        font-size: 13px;
    }

    th,
    td {
        display: block;
        width: 100%;
        box-sizing: border-box;
    }

    tr {
        display: block;
        margin-bottom: 15px;
        border-bottom: 1px solid #ccc;
    }

    th {
        background-color: #007acc;
        color: white;
        padding: 10px;
    }

    td {
        background-color: #f9f9f9;
        padding: 10px;
    }

    td ul {
        padding-left: 18px;
    }
}
        `}
      </style>
    </div>
  );
};

export default GenomicPanel;