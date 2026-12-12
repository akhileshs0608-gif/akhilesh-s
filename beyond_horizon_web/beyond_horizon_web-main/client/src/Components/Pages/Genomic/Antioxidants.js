import React from 'react'

export default function Antioxidants() {
    const healthData = [
        {
            category: 'Amino acids',
            conditions: [
                'N-acetylcysteine',
            ]
        },
        {
            category: 'Antioxidants / Supplements',
            conditions: [
                'Coenzyme Q10',
                'Glutathione',
                'Probiotics',
                'Retinol',
            ]
        },
        {
            category: 'Benefit',
            conditions: [
                'Benefit of Green Tea',
                'Chamomile',
                'Passionflower (Vitexin)',
                'S-adenosylmethionine (SAMe)',
            ]
        },
        {
            category: 'Cardiovascular and Cerebrovascular',
            conditions: [
                'Nitric Oxide',
            ]
        },
        {
            category: 'Essential Amino Acids',
            conditions: [
                'L-methionine',
            ]
        },
        {
            category: 'Fatty acids',
            conditions: [
                'Omega 3',
                'Omega 6',
                'Omega 9',
            ]
        },
        {
            category: 'Hormones',
            conditions: [
                'Benefit of Melatonin',
                'DHEA/DHEAS',
            ]
        },
        {
            category: 'Metabolic',
            conditions: [
                'Serum Ascorbate Levels',
            ]
        },
        {
            category: 'Metabolic disorders',
            conditions: [
                'Hyperferritinemia',
            ]
        },
        {
            category: 'Minerals',
            conditions: [
                'Blood Phosphate Levels',
            ]
        },
        {
            category: 'Need for Nutrients',
            conditions: [
                'Apigenin',
                'Apigenin need',
                'Bromelain',
                'Calcium',
                'Chrome',
                'Copper',
                'Hop',
                'Iodine',
                'Iron',
                'Lutein',
                'Lycopene',
                'Magnesium',
                'Manganese',
                'Molybdenum',
                'Phosphatidylcholine Levels',
                'Phosphorus',
                'Potassium',
                'Quercetin',
                'Resveratrol',
                'Selenium',
                'Uridine Monophosphate',
                'Vitexin need',
                'Zeaxanthin',
                'Zinc',
            ]
        },
        {
            category: 'Vitamins',
            conditions: [
                'Beta carotene',
                'Folate',
                'Inositol (Vitamin B8)',
                'Nicotinamide (B3)',
                'Reduction in Ascorbate Transport',
                'Transcobalamin II Deficiency',
                'Vitamin A',
                'Vitamin B1 (Thiamine)',
                'Vitamin B12',
                'Vitamin B12 (Levels)',
                'Vitamin B2',
                'Vitamin B3 (Niacin)',
                'Vitamin B5 (Pantothenic Acid)',
                'Vitamin B6',
                'Vitamin B7 (Biotin)',
                'Vitamin B9 (Folic Acid)',
                'Vitamin C',
                'Vitamin D',
                'Vitamin E',
                'Vitamin K',
                'Vitamin K2',
            ]
        },
        {
            category: 'Vitamins need',
            conditions: [
                'Riboflavin Deficiency',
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
