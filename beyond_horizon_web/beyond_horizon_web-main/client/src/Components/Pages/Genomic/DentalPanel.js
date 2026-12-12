import React from 'react'

export default function DentalPanel() {
    const healthData = [
        {
            category: 'Cancer',
            conditions: [
                'Oral Cavity and Laryngeal Neoplasm'
            ]
        },
        {
            category: 'Dentistry',
            conditions: [
                'Aggressive Periodontitis',
                'Amelogenesis imperfecta (teeth)',
                'Bone demineralization in the dental arch',
                'Bone resorption for prosthesis implants',
                'Bruxism',
                'Caries',
                'Dental Fluorosis',
                'Dental erosion',
                'Dental implant failure',
                'Dentinogenesis Imperfecta',
                'Duration of orthodontic treatment after premolar extraction',
                'Effectiveness in response to bisphosphonates',
                'Enamel hypoplasia',
                'Endodontic treatment failure',
                'External apical root resorption after orthodontic treatment',
                'Gingivitis',
                'Incisor Molar Hypomerization (HMI)',
                'Increased bleeding in chronic periodontitis',
                'Inflammatory and infectious endocarditis',
                'Orofacial pain',
                'Periodontitis',
                'Persistent Apical Periodontitis',
                'Pulpitis (Tooth Inflammation)',
                'Resistance to demineralization of dental enamel',
                'Shovel-shaped incisor teeth',
                'Teeth development',
                'Temporomandibular disorder',
                'Third molar agenesis',
                'Tooth Agenesis'
            ]
        },
        {
            category: 'Digestive system',
            conditions: [
                'Canker sores'
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Van der Woude Syndrome'
            ]
        },
        {
            category: 'Microbiome',
            conditions: [
                'Dialister Species'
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
