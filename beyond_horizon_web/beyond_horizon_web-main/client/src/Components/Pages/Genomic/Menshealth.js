import React from 'react'

export default function Menshealth() {
    const healthData = [
        {
            category: 'Cardio-Circulatory System',
            conditions: [
                'Atherosclerosis',
                'Hypertension (High Blood Pressure)',
                'Acute Myocardial Infarction',
                'Cholesterol Level (HDL)',
                'Cholesterol Level (LDL)',
                'Triglycerides',
                'Venous Thrombosis',
                'Cardiac Arrhythmia',
                'High Ferritin',
                'Heart Disease',
                'Ischemic Stroke',
                'MTHFR 1298 Mutation (Rs1801131)',
                'MTHFR 677 Mutation (Rs1801133)'
            ]
        },
        {
            category: 'Neurological System',
            conditions: [
                'Mental And Cognitive Decline (Age)',
                'Stroke',
                "Alzheimer's Disease",
                "Parkinson's Disease",
                'Sleep Quality',
                'Dopamine Synthesis',
                'Serotonin Synthesis'
            ]
        },
        {
            category: 'Fertility',
            conditions: ['Male Infertility']
        },
        {
            category: 'Behavioral',
            conditions: [
                'Anxiety',
                'Seletividade Em Relacionamento',
                'Impulsivity',
                'Fears',
                'Mood Disorder',
                'Depression',
                'Difficulties In Receiving Reviews'
            ]
        },
        {
            category: 'Gastrointestinal System',
            conditions: [
                'Gluten Intolerance',
                'Lactose Intolerance',
                'Ulcerative Colitis',
                'Leaky Gut Syndrome',
                'Milk Protein Allergy',
                'Irritable Bowel Syndrome',
                'Ulcer',
                'Celiac disease',
                'Gastritis'
            ]
        },
        {
            category: 'Oncology',
            conditions: [
                'Thyroid Neoplasm',
                'Colorectal Neoplasm',
                'Prostate Neoplasm',
                'Skin Cancer',
                'Lungs Cancer'
            ]
        },
        {
            category: 'Respiratory System',
            conditions: [
                'Asthma',
                'Flu (Influenza)',
                'Bronchitis',
                'Apnea',
                'Pulmonary Emphysema',
                'Allergic Rhinitis'
            ]
        },
        {
            category: 'Genito-Urinary System',
            conditions: [
                'Kidney Calculus',
                'Benign Prostate Hyperplasia'
            ]
        },
        {
            category: 'Osteo-Muscular System',
            conditions: [
                'Osteoporosis',
                'Rheumatoid Arthritis',
                'Arthrosis Of The Knee',
                'Disc Herniation'
            ]
        },
        {
            category: 'Endocrinological System - Disease Susceptibility',
            conditions: [
                'Metabolic Syndrome',
                'Autoimmune Thyroid Disease',
                'Insulin Resistance',
                'Type 2 Diabetes',
                'Hypothyroidism'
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
                'Progesterone',
                'Testosterone',
                'Dihydrotestosterone'
            ]
        },
        {
            category: 'Sensory System',
            conditions: [
                'Cataract',
                'Age Related Macular Degeneration',
                'Glaucoma',
                'Myopia',
                'Hyperopia',
                'Astigmatism',
                'Deafness'
            ]
        },
        {
            category: 'Sistema Imunológico',
            conditions: [
                'Food Coloring Allergyafness',
                'Allergies in General',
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
