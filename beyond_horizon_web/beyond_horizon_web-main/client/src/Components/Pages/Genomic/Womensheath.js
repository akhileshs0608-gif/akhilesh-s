import React from 'react'

export default function Womenshealth() {
    const healthData = [
        {
            category: 'Immune system',
            conditions: [
                'MTHFR 677 mutation (rs1801133)',
                'MTHFR 1298 mutation (rs1801131)',
                'Accumulation of Homocysteine',
                'Glycation',
                'Allergies in General',
                'Allergy to Food Coloring',
            ]
        },
        {
            category: 'Cardio-Circulatory System',
            conditions: [
                'High Ferritin',
                'Atherosclerosis',
                'Heart disease',
                'Hypertension (High Blood Pressure)',
                'Acute myocardial infarction',
                'Venous Thrombosis',
                'Ischemic Stroke',
                'Cardiac Arrhythmia',
                'Cholesterol Level (HDL)',
                'Cholesterol Level (LDL)',
                'Triglycerides',
            ]
        },
        {
            category: 'Behavioral',
            conditions: [
                'Depression',
                'Relationship Difficulty',
                'Difficulties in Receiving Reviews',
                'Impulsivity',
                'Fears',
                'Selectivity on Relationships',
                'Mood Disorder',
                'Anxiety',
            ]
        },
        {
            category: 'Oncology',
            conditions: [
                'Thyroid Neoplasm',
                'Colorectal Neoplasm',
                'Breast neoplasm',
                'Ovary Neoplasm',
                'Endometrial Neoplasm',
                'Lungs Cancer',
                'Skin Cancer',
            ]
        },
        {
            category: 'Osteo-Muscular System',
            conditions: [
                'Osteoporosis',
                'Rheumatoid arthritis',
                'Arthrosis of the Knee',
                'Disc herniation',
            ]
        },
        {
            category: 'Genito-Urinary System',
            conditions: [
                'Kidney Calculus',
                'Candidiasis',
                'Polycystic Ovary Syndrome',
                'Endometriosis',
                'Uterine Fibroids',
                'Recurrent Urinary Tract Infection',
            ]
        },
        {
            category: 'Gastrointestinal System',
            conditions: [
                'Crohns disease',
                'Lactose intolerance',
                'Ulcerative Colitis',
                'Leaky Gut Syndrome',
                'Constipation',
                'Celiac disease',
                'Gluten Intolerance',
                'Irritable bowel syndrome',
                'Milk Protein Allergy',
                'Biliary Calculations',
                'Ulcer',
                'Gastritis',
            ]
        },
        {
            category: 'Fertility',
            conditions: [
                'Lower Sexual Desire (Female)',
                'In vitro fertilization',
                'Female Infertility',
                'Pregnancy',
                'Pregnancy sickness',
                'Thyrotoxicosis',
                'Recurring Gestational Loss (lower risk)',
                'Intra-Hepatic Pregnancy Cholestasis',
                'Uterine Fibromyoma',
                'Neural Tube Defect',
                'Miscarriages',
                'Protein C Deficiency',
                'Antithrombin Deficiency',
                'Antiphospholipid Antibody Syndrome',
                'Mutation of the SERPINE1 Gene (PAI-1)',
                'Protein S deficiency',
                'Isolated Follicle Stimulating Hormone (FSH) Deficiency',
                'Fragile X Syndrome',
                'FSH deficiency',
            ]
        },
        {
            category: 'Neurological System',
            conditions: [
                'Mental and Cognitive Decline (Age)',
                'Stroke',
                "Parkinson's disease",
                'Sleep Quality',
                'Dopamine Synthesis',
                'Serotonin Synthesis',
                "Alzheimer's disease"
            ]
        },
        {
            category: 'Endocrinological System - Disease Susceptibility',
            conditions: [
                'Hypothyroidism',
                'Type 2 diabetes',
                'Metabolic syndrome',
                'Insulin Resistance',
                "Hashimoto's Thyroiditis"
            ]
        },
        {
            category: 'Endocrinological System - Hormones',
            conditions: [
                'Oxytocin',
                'Melatonin',
                'Insulin',
                'Cortisol',
                'DHEA/DHEAS',
                'Testosterone',
                'Progesterone',
                'Estradiol'
            ]
        },
        {
            category: 'Respiratory System',
            conditions: [
                'Pulmonary emphysema',
                'Apnea',
                'Asthma',
                'Bronchitis',
                'Flu (Influenza)',
                'Allergic Rhinitis'
            ]
        },
        {
            category: 'Sensory System',
            conditions: [
                'Cataract',
                'Age Related Macular Degeneration',
                'Glaucoma',
                'Deafness',
                'Myopia',
                'Hyperopia',
                'Astigmatism'
            ]
        }
    ];
    return (
        <div className="table-wrapper">
            <table>
                <thead className=' table-head '>
                    <tr>
                        <th className='text-white'>Categories</th>
                        <th className='text-white'>Conditions Observed</th>
                    </tr>
                </thead>
                <tbody className='table-body '>
                    {healthData.map((item, index) => (
                        <tr key={index}>
                            <td>{item.category}</td>
                            <td>
                                <ul>
                                    {item.conditions.map((condition, idx) => (
                                        <li key={idx} className='b'>{condition}</li>
                                    ))}
                                </ul>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
