import React from 'react'

export default function PediatricPanel() {
    const healthData = [
        {
            category: 'Allergies',
            conditions: [
                'Allergic Rhinitis',
                'Allergies in General',
                'Allergy to Pets',
                'Allergy to mites',
                'Allergy to pollen',
                'Asthma',
                'Atopic Dermatitis',
                'Cockroach allergy',
                'Contact dermatitis',
                'Eczema',
                'Egg White Allergy',
                'Grass allergy',
                'Histamine Intolerance',
                'Milk Allergy',
                'Peanut Allergy',
                'Sensitivity to secondhand smoke',
            ]
        },
        {
            category: 'Auditory system',
            conditions: [
                'Non-syndromic deafness',
                'Otitis',
            ]
        },
        {
            category: 'Behavioral Changes',
            conditions: [
                'Aggressiveness',
                'Neuroticism',
            ]
        },
        {
            category: 'Benefits',
            conditions: [
                'Optimism Trend',
            ]
        },
        {
            category: 'Cancer',
            conditions: [
                'Childhood Leukemia',
                'Retinoblastoma',
            ]
        },
        {
            category: 'Cardiovascular',
            conditions: [
                'Aortic stenosis',
                'Cardiac Arrhythmia',
                'Cardiovascular Disease (Cholesterol Level)',
                'Familial Hyperlipoproteinemia Type III',
                'Hereditary familial hypercholesterolemia',
                'Hypercholesterolemia (Type B)',
            ]
        },
        {
            category: 'Dentistry',
            conditions: [
                'Caries',
                'Periodontitis',
                'Teeth development',
            ]
        },
        {
            category: 'Diabetes',
            conditions: [
                'Early Type 2 Diabetes',
                'Type 1 Diabetes',
                'Type 2 diabetes',
            ]
        },
        {
            category: 'Digestive system',
            conditions: [
                'Canker sores',
                'Cystic fibrosis',
            ]
        },
        {
            category: 'Drug Reactions',
            conditions: [
                'Vaccine Reactions',
            ]
        },
        {
            category: 'Endocrine system',
            conditions: [
                "Hashimoto's Thyroiditis",
                "Hashimoto's Thyroiditis (in children)",
                'Hypothyroidism',
            ]
        },
        {
            category: 'General',
            conditions: [
                'Aversion to Vegetables and Coffee',
                'Bacterial Meningitis',
                'Williams Syndrome',
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Angelman Syndrome',
                'Blepharophimosis Syndrome',
                'Char syndrome',
                "Cockayne's Syndrome",
                'Hyperornithinemia-Hyperammonemia-Homocitrulinuria Syndrome',
                'Kabuki Syndrome',
                'Marfan syndrome',
                'Miller-Dieker Syndrome',
                'Mucopolysaccharidosis Type VI',
                'PANDAS Syndrome',
                'Phelan-McDermid Syndrome',
                'Prader-Willi Syndrome',
                'Rett Syndrome',
                'Smith-Magenis Syndrome',
                'Treacher-Collins Syndrome',
                'Type 0B Glycogenosis',
                'Ubiquitins',
            ]
        },
        {
            category: 'Hematologic system',
            conditions: [
                'Anemia',
                'HDL (Cholesterol)',
                'Hemolytic Anemia',
                'Low ferritin in children under 2 years',
                'Spherocytosis',
                'Triglycerides',
            ]
        },
        {
            category: 'Hormone',
            conditions: [
                'Folic Acid Metabolism',
                'Growth Hormone (GH) Deficiency',
            ]
        },
        {
            category: 'Hormones',
            conditions: [
                'Aromatase Deficiency',
            ]
        },
        {
            category: 'Immune system',
            conditions: [
                'Allergy to Food Colors',
                'Chronic adenoiditis',
                'HLA-DQ2.2',
                'HLA-DQ2.5',
                'HLA-DQ4',
                'HLA-DQ7',
                'HLA-DQ8',
                'Tonsillitis',
            ]
        },
        {
            category: 'Internalizations',
            conditions: [
                'Anxiety',
                'Depression',
                'Internalizing Disorder',
            ]
        },
        {
            category: 'Metabolic',
            conditions: [
                'Celiac disease',
                'Lactose intolerance',
                'Methylenetetrahydrofolate reductase (MTHFR) deficiency',
                'Obesity',
                'Trend of Eating Sweets',
            ]
        },
        {
            category: 'Metabolic disorders',
            conditions: [
                'Cerebrotendinous Xanthomatosis (CTX)',
            ]
        },
        {
            category: 'Muscular system',
            conditions: [
                'Becker Muscular Dystrophy',
                'Dystonia',
            ]
        },
        {
            category: 'Need for Nutrients',
            conditions: [
                'Iodine',
            ]
        },
        {
            category: 'Neurological',
            conditions: [
                'Motor coordination',
                'Rolandic Epilepsy',
                'West syndrome',
            ]
        },
        {
            category: 'Pains',
            conditions: [
                'Headache',
            ]
        },
        {
            category: 'Pediatric',
            conditions: [
                'Delayed Motor Development',
                'Neonatal Mortality',
            ]
        },
        {
            category: 'Personal characteristics',
            conditions: [
                'Attention deficit',
                'Circadian Rhythm Impact',
                'Cognitive Flexibility',
                'Cognitive empathy',
                'Creativity',
                'Greater Stimulus with Caffeine',
                'Height',
                'Hyperactivity',
                'Increased Environmental Sensitivity',
                'Manual dexterity',
                'Memory',
                'Memory (long term, logic)',
                'Memory (traumatic)',
                'Memory (verbal)',
                'Obsessive-Compulsive Disorder (OCD)',
                'Physical resistance',
                'Sense of Taste (Bitter)',
                'Skill in Mathematics',
                'Sociability',
                'Susceptibility to Bacteria',
                'Tendency to sleep late',
                'Visuospatial Working Memory',
                'Worst Social Interaction in Autism',
                'Worst Verbal Communication in Autism',
            ]
        },
        {
            category: 'Provocative',
            conditions: [
                'Oppositional defiant disorder (ODD)',
            ]
        },
        {
            category: 'Psychiatric',
            conditions: [
                'Addiction tendency (eating, gambling, alcohol, smoking)',
                'Anorexia Nervosa',
                'Attention Deficit Hyperactivity Disorder (ADHD)',
                "Autism (Asperger's Syndrome)",
                'Autism Spectrum Disorder (ASD)',
                'Autism Visual Endophenotype',
                'Cataplexy and Narcolepsy (sleep)',
                'Cognitive skills, attention and memory',
                'Dyslexia',
                'Face Recognition Memory',
                'Intelligence (higher IQ if breastfed)',
                'Intelligence - IQ',
                'Language disorder',
                'Motion sickness',
                'Non-syndromic Intellectual Disability',
                'Openness to New Experiences',
                'RBFOX1 gene',
                'Restless Legs Syndrome (Willis-Ekbom disease)',
                'Shyness',
                'Type A Personality',
                'Type D Personality',
            ]
        },
        {
            category: 'Reproductive system',
            conditions: [
                'Male precocious puberty',
            ]
        },
        {
            category: 'Respiratory system',
            conditions: [
                'Interstitial Lung Disease',
                'Respiratory Syncytial Virus (RSV)',
            ]
        },
        {
            category: 'Skeletal system (bones)',
            conditions: [
                'Atelosteogenesis',
                'Hypochondroplasia',
                'Musculoskeletal Pain',
                'Scoliosis',
            ]
        },
        {
            category: 'Skin',
            conditions: [
                'Acne',
            ]
        },
        {
            category: 'Urinary system',
            conditions: [
                'Chronic Kidney Disease',
                'Nephroliathiasis in children',
                'Nephrotic syndrome',
                'Renal agenesis',
                'Smaller Kidneys in Newborns',
            ]
        },
        {
            category: 'Vision (Ophthalmology)',
            conditions: [
                'Astigmatism',
                'Myopia',
            ]
        },
        {
            category: 'Vitamins',
            conditions: [
                'Vitamin D',
            ]
        },
        {
            category: 'Vitamins need',
            conditions: [
                'Biotinidase Deficiency',
            ]
        },
        {
            category: 'Weight',
            conditions: [
                'Binge Eating Disorder',
                'Obesity in Adolescents',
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
