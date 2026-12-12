import React from 'react'

export default function OpthalmologyPanel() {
    const healthData = [
        // ... previous entries
      
        {
          category: 'Auditory system',
          conditions: [
            'Usher Syndrome',
          ],
        },
        {
          category: 'Cancer',
          conditions: [
            'BAP1 - Tumor Predisposition Syndrome',
            'Retinoblastoma',
            'Tumor predisposition syndrome (BAP1)',
          ],
        },
        {
          category: 'Diabetes',
          conditions: [
            'Type 1 Diabetes',
            'Type 2 diabetes',
          ],
        },
        {
          category: 'Genetic diseases',
          conditions: [
            "Alport's Syndrome",
            'Axenfeld Rieger Syndrome',
            "Blau's Syndrome",
            'Blepharophimosis Syndrome',
            'Brown-Vialetto-Van Laere Syndrome',
            'Elastic pseudoxanthoma',
            'Joubert Syndrome',
            'Mucolipidosis Type 4 (Gangliosidosis)',
            'Oculocutaneous Albinism',
            'Walker-Warburg Syndrome',
            'Weill-Marchesani Syndrome',
            "Wilson's Disease",
          ],
        },
        {
          category: 'Immune system',
          conditions: [
            "Congenital Erythropoietic Porphyria (Gunther's Disease)",
            "Graves' Disease",
            'HLA-DQ4',
          ],
        },
        {
          category: 'Inflammations',
          conditions: [
            'Presence of the HLA-B27 Allele',
            "Sjogren's Syndrome",
            'Uveitis',
          ],
        },
        {
          category: 'Metabolic',
          conditions: [
            'Glycation',
            'Methylenetetrahydrofolate reductase (MTHFR) deficiency',
          ],
        },
        {
          category: 'Metabolic disorders',
          conditions: [
            'Homocystinuria',
            'Hyperferritinemia',
            "Hypoalphalipoproteinemia (Tangier's Disease)",
          ],
        },
        {
          category: 'Muscular system',
          conditions: [
            "Leigh's Syndrome",
            'Muscular Dystrophy - Congenital Dystroglycanopathy',
          ],
        },
        {
          category: 'Need for Nutrients',
          conditions: [
            'Lutein',
            'Zeaxanthin',
          ],
        },
        {
          category: 'Neurodegenerative diseases',
          conditions: [
            'Progressive Supranuclear Palsy',
          ],
        },
        {
          category: 'Oncologic',
          conditions: [
            'Choroidal Melanoma',
          ],
        },
        {
          category: 'Personal characteristics',
          conditions: [
            'Double eyelids',
          ],
        },
        {
          category: 'Reactions to Treatments',
          conditions: [
            'Allogeneic Rejection',
            'Glucocorticoid Resistance',
            'Glucocorticoid Therapy',
          ],
        },
        {
          category: 'Skin',
          conditions: [
            'Basal Blade Disease',
            'KID Syndrome',
          ],
        },
        {
          category: 'Vision (Ophthalmology)',
          conditions: [
            'Achromatopsia',
            'Age Related Macular Degeneration',
            'Aniridia (ophthalmus)',
            'Anophthalmia',
            'Astigmatism',
            'Augmented S cone syndrome',
            'Bradiopsia',
            'Cataract',
            'Choroideremia',
            'Color blindness',
            'Cone and Rod Dystrophy',
            'Congenital Night Blindness',
            'Corneal Keratometry',
            'Corneal Transplant Rejection',
            'Diabetic retinopathy',
            'Dry Eye Syndrome',
            'Early hyperopia',
            'Eye color (blue)',
            'Eye color (brown)',
            'Eye color (brown/greenish)',
            'Familial exudative vitreoretinopathy',
            'Fuchs Dystrophy',
            'Glaucoma',
            'Glaucoma (closed angle)',
            'Glaucoma (open angle)',
            'Hyperopia',
            'Idiopathic Polypoidal Choroid Vasculopathy',
            'Keratitis',
            'Keratoconus',
            'Knobloch Syndrome',
            "Leber's Congenital Amaurosis",
            "Leber's Hereditary Optical Neuropathy (LHON)",
            'Lentis ectopy',
            'Myopia',
            'Ocular Hypertension - without cupping the optic nerve',
            'Oculomotor apraxia',
            'Optical Density of Macular Pigments',
            'Pachymetry - corneal cell count',
            'Pigmentation (dark eyes)',
            'Primary Congenital Glaucoma',
            'Retinal detachment',
            'Retinitis Pigmentosa',
            "Stargardt's Disease",
            'Stickler Syndrome',
            'Strabismus',
            'Syndromic Microphthalmia',
            'Vitelform Macular Dystrophy',
            'Vitreoretinochoroidopathy',
            'Zonular cataract',
          ],
        },
        {
          category: 'Vitamins',
          conditions: [
            'Beta carotene',
          ],
        },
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
