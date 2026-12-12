import React from 'react'

export default function AllergiesPanel() {
    const healthData = [
        {
            category: 'Allergies',
            conditions: [
                'Allergic Asthma',
                'Allergic Rhinitis',
                'Allergies in General',
                'Allergy to Hydrolyzed Wheat Protein',
                'Allergy to Nuts',
                'Allergy to Pets',
                'Allergy to Shrimp',
                'Allergy to mites',
                'Allergy to pollen',
                'Aspirin Exacerbated Respiratory Disease (AERD)',
                'Asthma',
                'Atopic Dermatitis',
                'Cockroach allergy',
                'Cold-induced hives',
                'Contact dermatitis',
                'Dermographism',
                'Eczema',
                'Egg White Allergy',
                'Grass allergy',
                'Histamine Intolerance',
                'IgE',
                'Mast Cell Activation Syndrome (MCAS)',
                'Milk Allergy',
                'Peach Allergy',
                'Peanut Allergy',
                'Reaction to Paraben',
                'Reaction to Phthalates',
                'Reaction to Triclosan',
                'Sensitivity to secondhand smoke'
            ]
        },
        {
            category: 'Cardiovascular',
            conditions: [
                'Sensitivity to Vehicle Pollution'
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Congenital Ichthyosis'
            ]
        },
        {
            category: 'Immune system',
            conditions: [
                'Allergy to Food Colors',
                'Food Allergy',
                'Psoriasis'
            ]
        },
        {
            category: 'Metabolic',
            conditions: [
                'Celiac disease',
                'Gluten Intolerance',
                'Lactose intolerance',
                'Sensitivity to Caffeine'
            ]
        },
        {
            category: 'Metabolic disorders',
            conditions: [
                'Fructosemia'
            ]
        },
        {
            category: 'Need for Nutrients',
            conditions: [
                'Quercetin'
            ]
        },
        {
            category: 'Psychiatric',
            conditions: [
                'Misophony',
                'Motion sickness'
            ]
        },
        {
            category: 'Reactions to Treatments',
            conditions: [
                'Glucocorticoid Resistance',
                'Glucocorticoid Therapy'
            ]
        },
        {
            category: 'Respiratory system',
            conditions: [
                'Aspergillosis',
                'Rhinosinusitis'
            ]
        },
        {
            category: 'Skin',
            conditions: [
                'Alcohol Erythema Reaction',
                'Erythema',
                'Histamine',
                'Ichthyosis',
                'Inflammatory Skin Response',
                'Rosacea'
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
