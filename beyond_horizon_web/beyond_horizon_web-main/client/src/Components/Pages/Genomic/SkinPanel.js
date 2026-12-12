import React from 'react'

export default function SkinPanel() {
    const healthData = [
        // ...previous entries
      
        {
          category: 'Aging',
          conditions: [
            'Aging (quality)',
            'Facial Age and Appearance (greater aging)',
            'Telomere shortening',
          ],
        },
        {
          category: 'Allergies',
          conditions: [
            'Allergies in General',
            'Allergy to Nuts',
            'Allergy to Pets',
            'Allergy to mites',
            'Allergy to pollen',
            'Atopic Dermatitis',
            'Contact dermatitis',
            'Dermographism',
            'Eczema',
            'Mast Cell Activation Syndrome (MCAS)',
            'Reaction to Triclosan',
            'Urticaria',
          ],
        },
        {
          category: 'Amino acids',
          conditions: [
            'L-arginine',
          ],
        },
        {
          category: 'Antioxidants / Supplements',
          conditions: [
            'Coenzyme Q10',
          ],
        },
        {
          category: 'Cancer',
          conditions: [
            'BAP1 - Tumor Predisposition Syndrome',
            "Cowden's Syndrome",
            'Invasive Squamous Cell Carcinoma',
            'Skin Neoplasm (Melanoma - Hereditary)',
            'Skin Neoplasm (Melanoma)',
            'Skin Neoplasm (light sensitivity)',
            'Squamous cell carcinoma',
          ],
        },
        {
          category: 'Digestive system',
          conditions: [
            'Canker sores',
          ],
        },
        {
          category: 'Fatty acids',
          conditions: [
            'Omega 3',
            'Omega 6',
            'Omega 9',
          ],
        },
        {
          category: 'General',
          conditions: [
            'Loss of hair',
          ],
        },
        {
          category: 'Genetic diseases',
          conditions: [
            'Bart-Pumphrey Syndrome',
            "Blau's Syndrome",
            'Cardio-facio-cutaneous syndrome',
            'Elastic pseudoxanthoma',
            'Hereditary angioedema',
            'Hypohydrotic Ectodermal Dysplasia',
            'Ictiosis Vulgaris',
            'Oculocutaneous Albinism',
            'Proteus Syndrome',
          ],
        },
        {
          category: 'Hematologic system',
          conditions: [
            'Hyperbilirubinemia',
            'Post-Transfusion Purpura (PPT)',
          ],
        },
        {
          category: 'Immune system',
          conditions: [
            "Congenital Erythropoietic Porphyria (Gunther's Disease)",
            'Dermatomyositis',
            'Herpes',
            'Lichen Planus',
            'Psoriasis',
          ],
        },
        {
          category: 'Inflammations',
          conditions: [
            "Behçet's Disease",
            'Frontal Fibrosing Alopecia',
            'Sarcoidosis',
            'Scleroderma',
            "Sjogren's Syndrome",
          ],
        },
        {
          category: 'Metabolic',
          conditions: [
            'Glycation',
          ],
        },
        {
          category: 'Metabolic disorders',
          conditions: [
            'Acute Intermittent Porphyria',
            'Lipodystrophy',
            'Variegate Porphyria',
          ],
        },
        {
          category: 'Microbiome',
          conditions: [
            'Staphylococcus aureus infections',
          ],
        },
        {
          category: 'Need for Nutrients',
          conditions: [
            'Apigenin need',
            'Turmeric (Curcumin)',
            'Uridine Monophosphate',
          ],
        },
        {
          category: 'Oxidation',
          conditions: [
            'Antioxidant Capacity',
            'Oxidative stress',
          ],
        },
        {
          category: 'Personal characteristics',
          conditions: [
            'Double eyelids',
            'Eyebrow Thickness',
            'Straighter hair',
            'Thicker hair',
            'Trend to Blond Hair',
            'Trimethylaminouria (TMAU)',
          ],
        },
        {
          category: 'Reactions to Treatments',
          conditions: [
            'Glucocorticoid Resistance',
            'Glucocorticoid Therapy',
          ],
        },
        {
          category: 'Skin',
          conditions: [
            'Acne',
            'Acne in Adolescence',
            'Alcohol Erythema Reaction',
            'Alopecia Areata',
            'Antioxidant capacity of the skin',
            'Armpit odor',
            'Atypical Mycobacteriosis',
            'Bags',
            'Baldness (Androgenetic Alopecia)',
            'Bulldog effect',
            'Cellulitis',
            'Ceramides',
            'Chicken feet',
            'Chin Wrinkles',
            'Collagen Degradation',
            'Collagen Synthesis',
            'Dark circles',
            'Dermatochalasis (Excess Skin on the Eyelids)',
            'Dystrophic Bullosa Epidermolysis',
            'Ehlers Danlos Syndrome (collagen)',
            'Elastin Deficiency',
            'Ephelides (Freckles)',
            'Erythema',
            'Erythropoietic Protoporphyria',
            'Expression Marks (Glabella)',
            'Eyelid sagging',
            'Fall from the Corner of the Mouth',
            'Family candidiasis',
            'Forehead wrinkles',
            'Generalized Vitiligo',
            'Gravitational Wrinkles',
            'Hereditary Chronic Mucocutaneous Candidiasis',
            'Hereditary Trichilemmal Cysts',
            'Hyaluronic acid',
            'Hyperchromias',
            'Inflammatory Skin Response',
            'Jaundice',
            'Junctional bullous epidermolysis atresia of the pylorus',
            'KID Syndrome',
            'Keloids',
            'Lentigos (Sun Spots)',
            'Leprosy',
            'Loss of Facial Volume',
            'Melasma',
            'Nasal wrinkles',
            'Nasogenian Line',
            'Periocular line',
            'Perioral Line',
            'Permanent Elastic Wrinkles',
            'Poikiloderma',
            'Pseudofolliculitis barbae',
            'Puppet Lines',
            'Reduced Skin Barrier Permeability Function',
            'Response to tanning',
            'Rosacea',
            'Sagging Neck',
            'Simple Bullous Epidermolysis',
            'Skin Aging',
            'Skin Hydration',
            'Skin Youthfulness',
            'Skin elasticity',
            'Stretch marks',
            'Tissue Remodeling (Healing)',
            'Varicose veins',
            'Vitiligo',
            'Wrinkles in the lap',
          ],
        },
        {
          category: 'Vitamins',
          conditions: [
            'Vitamin A',
            'Vitamin B2',
            'Vitamin B3 (Niacin)',
            'Vitamin B7 (Biotin)',
            'Vitamin C',
            'Vitamin E',
          ],
        },
        {
          category: 'Weight',
          conditions: [
            'Adiposity',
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
