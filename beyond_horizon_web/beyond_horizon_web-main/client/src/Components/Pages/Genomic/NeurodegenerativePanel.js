import React from 'react'

export default function NeurodegenerativePanel() {
    const healthData = [
        {
            category: 'Amino acids',
            conditions: [
                'L-arginine',
                'Serine Deficiency'
            ]
        },
        {
            category: 'Antioxidants / Supplements',
            conditions: [
                'Coenzyme Q10',
                'Retinoic Acid'
            ]
        },
        {
            category: 'Auditory system',
            conditions: [
                'Otosclerosis'
            ]
        },
        {
            category: 'Behavioral Changes',
            conditions: [
                'Aggressiveness'
            ]
        },
        {
            category: 'Cancer',
            conditions: [
                'Glioma',
                'Neuroblastoma'
            ]
        },
        {
            category: 'Cardiovascular',
            conditions: [
                'Atherosclerosis (early in children)',
                'Atherosclerosis (hyperlipidemia)',
                'Brain aneurysm'
            ]
        },
        {
            category: 'Cardiovascular and Cerebrovascular',
            conditions: [
                'Nitric Oxide',
                'Stroke'
            ]
        },
        {
            category: 'Digestive system',
            conditions: [
                'Peroxisomal Enzyme Deficiency'
            ]
        },
        {
            category: 'Fatty acids',
            conditions: [
                'Omega 3'
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Familial Amyloidotic Polyneuropathy (FAP)',
                'Familial Dysautonomy (Riley-Day Syndrome)',
                'Metachromatic leukodystrophy',
                'Mucopolysaccharidosis Type IIIB',
                'Pseudo Arisulfatase A Deficiency',
                "Salla's disease",
                "Wilson's Disease",
                'Zellweger Syndrome'
            ]
        },
        {
            category: 'Hematologic system',
            conditions: [
                'Argininemia',
                'Creatinophosphokinase',
                'Neuroferritinopathy'
            ]
        },
        {
            category: 'Hereditary diseases',
            conditions: [
                "Friedreich's Ataxia"
            ]
        },
        {
            category: 'Immune system',
            conditions: [
                'Guillain-Barré Syndrome',
                'Neurofibromatosis',
                'Neurosarcoidosis'
            ]
        },
        {
            category: 'Inflammations',
            conditions: [
                'C-reactive protein'
            ]
        },
        {
            category: 'Metabolic',
            conditions: [
                'Mitochondrial Complex Deficiency 1'
            ]
        },
        {
            category: 'Metabolic disorders',
            conditions: [
                'Thiamine 4 Metabolism Dysfunction Syndrome'
            ]
        },
        {
            category: 'Muscular system',
            conditions: [
                'Hemiplegia',
                "Leigh's Syndrome"
            ]
        },
        {
            category: 'Need for Nutrients',
            conditions: [
                'Apigenin need',
                'Choline',
                'Reaction to Glutamate',
                'Turmeric (Curcumin)',
                'Uridine Monophosphate'
            ]
        },
        {
            category: 'Neurodegenerative diseases',
            conditions: [
                "Alzheimer's disease",
                "Alzheimer's disease (early)",
                'Amyotrophic Lateral Sclerosis (ALS)',
                'Canavan disease',
                'Cerebral Amyloid Angiopathy',
                'Charcot-Marie Disease',
                'Creutzfeldt-Jakob Disease',
                "Delay of Alzheimer's Disease in 10 years",
                'Diffuse Mesangial Sclerosis',
                'Ethylmalonic Encephalopathy',
                'Frontotemporal Lobar Degeneration',
                'Glutaric Acidemia',
                'Hereditary Sensory Neuropathy',
                "Huntington's Disease",
                'Louis-Bar Syndrome (Ataxia Telangiectasia)',
                'Mental and Cognitive Decline (Age)',
                'Molybdenum Cofactor Deficiency',
                'Motor Neuropathy',
                'Mucopolysaccharidosis Type IIIA',
                'Multiple sclerosis',
                'Neuronal Ceroid Lipofuscinosis Type 2',
                "Parkinson's disease",
                'Peripheral neuropathy',
                "Pick's Disease",
                'Primary Progressive Aphasia',
                'Progressive Supranuclear Palsy',
                'Spinocerebellar Ataxia',
                'Systemic Sclerosis',
                "Tay-Sachs disease",
                'Torsional dystonia',
                'Vascular dementia (in elderly)',
                'Wolfram Syndrome-1'
            ]
        },
        {
            category: 'Neurological',
            conditions: [
                'BDNF',
                'Dopamine Receptors',
                'Dopamine Synthesis',
                'Dopamine conversion',
                'Dopamine degradation',
                'Dopamine transporters',
                'GLUT1 Deficiency Syndrome',
                "Increased Risk of Alzheimer's in Diabetics (T2)",
                'Mental decline with age',
                'Serotonin Receptors',
                'Serotonin Synthesis',
                'Serotonin Transporters',
                'Serotonin degradation'
            ]
        },
        {
            category: 'Personal characteristics',
            conditions: [
                'Cognitive Flexibility',
                'Hypothalamus Size (Smaller GG)',
                'Pineal Hyperplasia',
                'Visuospatial Working Memory'
            ]
        },
        {
            category: 'Psychiatric',
            conditions: [
                'Early Wake Up Time',
                'Schizophrenia'
            ]
        },
        {
            category: 'Sleep',
            conditions: [
                'Time to sleep later'
            ]
        },
        {
            category: 'Vitamins',
            conditions: [
                'Folate',
                'Vitamin B3 (Niacin)'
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
