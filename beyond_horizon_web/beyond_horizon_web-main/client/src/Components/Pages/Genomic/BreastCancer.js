import React from 'react'

export default function BreastCancer() {
    const healthData = [
        {
            category: 'Benefit',
            conditions: [
                'Benefits of Coffee in Reducing the Risk of Breast Cancer'
            ]
        },
        {
            category: 'Breast cancer',
            conditions: [
                'Breast Cancer Prognosis (HR+)',
                'Breast Neoplasm (Family)',
                'Breast neoplasm',
                'Ductal Carcinoma (Breast)',
                'ER-positive (HR+) Breast Cancer',
                'Estrogen sensitive breast cancer',
                'HER2 Positive (HER2+) BC',
                'PR-positive (HR+) breast cancer',
                'Post-Menopause Breast Neoplasm',
            ]
        },
        {
            category: 'Cancer',
            conditions: [
                'Cervical Cancer',
                "Cowden's Syndrome",
                'Disease Free Survival (DFS)',
                'Endometrial Neoplasm',
                'Higher Mammographic Density',
                'Metastasis',
                'Neoplasms (General Risk)',
                'Ovary Neoplasm',
                'Triple Negative (RH-, HER2-)',
                'Triple positive (RH+, HER2+)',
            ]
        },
        {
            category: 'Genes',
            conditions: [
                'BRCA1',
                'BRCA2',
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Hereditary Breast and Ovary Cancer Syndrome',
            ]
        },
        {
            category: 'Hormone',
            conditions: [
                'Adiponectin Flag',
            ]
        },
        {
            category: 'Hormones',
            conditions: [
                'Aromatase Deficiency',
                'Progesterone',
            ]
        },
        {
            category: 'Oxidation',
            conditions: [
                'Oxidative stress',
            ]
        },
        {
            category: 'Personal characteristics',
            conditions: [
                'Tendency to Larger Breasts',
                'Tendency to have smaller breasts',
            ]
        },
        {
            category: 'Reactions to Treatments',
            conditions: [
                'Breast Cancer risk associated with estrogen-progesterone combination therapy (EPT)',
            ]
        },
        {
            category: 'Reproductive system',
            conditions: [
                'Endometriosis',
                'Polycystic Ovary Syndrome',
                'Uterine Fibroids',
                'Uterine Fibromyoma',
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
