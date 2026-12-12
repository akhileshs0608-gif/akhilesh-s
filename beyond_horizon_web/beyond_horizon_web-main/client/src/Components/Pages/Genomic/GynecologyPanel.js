import React from 'react'

export default function Gynecology() {
    const healthData = [ 
        {
          category: 'Antioxidants / Supplements',
          conditions: [
            'Glutathione',
            'Primary Carnitine Deficiency',
          ],
        },
        {
          category: 'Breast cancer',
          conditions: [
            'Breast Neoplasm (Family)',
            'Breast neoplasm',
          ],
        },
        {
          category: 'Cancer',
          conditions: [
            'Colon Neoplasm',
            'Colorectal Neoplasm',
            'Colorectal Neoplasm (Family)',
            'Endometrial Neoplasm',
            'Hereditary Nonpolyposis Colorectal Neoplasm',
            'Ovary Neoplasm',
          ],
        },
        {
          category: 'Cardiovascular',
          conditions: [
            'Prothrombin (G20210A Mutation)',
            'Ventricular Tachycardia',
          ],
        },
        {
          category: 'Dentistry',
          conditions: [
            'Cleft lip',
          ],
        },
        {
          category: 'Diabetes',
          conditions: [
            'Type 1 Diabetes',
          ],
        },
        {
          category: 'Digestive system',
          conditions: [
            'Irritable Bowel Syndrome',
          ],
        },
        {
          category: 'Drug Reactions',
          conditions: [
            'Congenital Heart Defect due to Maternal Periconception - SSRIs',
          ],
        },
        {
          category: 'Endocrine system',
          conditions: [
            'Transient Neonatal Diabetes',
          ],
        },
        {
          category: 'General',
          conditions: [
            'Longer Menstrual Cycle Duration',
            'Menstrual Migraine',
          ],
        },
        {
          category: 'Genetic diseases',
          conditions: [
            'Hereditary Breast and Ovary Cancer Syndrome',
            'Primary Autosomal Microcephaly',
            'Primary Microcephaly',
          ],
        },
        {
          category: 'Hematologic system',
          conditions: [
            'Congenital afibrinogenemia',
            'Factor VII Deficiency',
            'Hereditary Persistence of Fetal Hemoglobin (HPFH)',
          ],
        },
        {
          category: 'Hereditary diseases',
          conditions: [
            'Fragile X Syndrome',
          ],
        },
        {
          category: 'Hormone',
          conditions: [
            'FSH deficiency',
          ],
        },
        {
          category: 'Hormones',
          conditions: [
            'Aromatase Deficiency',
            'DHEA/DHEAS',
            'Estradiol',
            'Estriol',
            'Estrone',
            'Isolated Follicle Stimulating Hormone Deficiency (FSH)',
            'Oxytocin',
            'Progesterone',
          ],
        },
        {
          category: 'Immune system',
          conditions: [
            'Anti-Beta-2-Glycoprotein Antibody',
            'Anticardiolipin Antib.',
            'Antiphospholipid Antibody Syndrome',
            'Antithrombin Deficiency',
            'Factor V Leiden Mutation',
            'Mutation of the SERPINE1 Gene (PAI-1)',
            'Phenylketonuria',
            'Prolactin Promoter Polymorphism',
            'Protein C Deficiency',
            'Protein S Deficiency',
          ],
        },
        {
          category: 'Inflammations',
          conditions: [
            'Sjogren\'s Syndrome',
          ],
        },
        {
          category: 'Metabolic',
          conditions: [
            'Glucose-6-Phosphate Dehydrogenase (G6PD) Deficiency',
            'Weight Gain Trend',
          ],
        },
        {
          category: 'Methylation',
          conditions: [
            'MTHFR 1298 mutation (rs1801131)',
            'MTHFR 677 mutation (rs1801133)',
          ],
        },
        {
          category: 'Muscular system',
          conditions: [
            'Hemiplegia',
          ],
        },
        {
          category: 'Need for Nutrients',
          conditions: [
            'Iron',
          ],
        },
        {
          category: 'Pediatric',
          conditions: [
            'Neonatal Seizure Disorders',
          ],
        },
        {
          category: 'Personal characteristics',
          conditions: [
            'Gonadal dysgenesis',
          ],
        },
        {
          category: 'Reactions to Treatments',
          conditions: [
            'Allogeneic Rejection',
          ],
        },
        {
          category: 'Reproductive system',
          conditions: [
            'Age at Menarche',
            'Endometriosis',
            'Female Infertility',
            'Gestational diabetes',
            'In vitro fertilization',
            'Infertility in Endometriosis',
            'Intra-Hepatic Pregnancy Cholestasis',
            'Intrauterine growth retardation',
            'Male infertility',
            'Neural Tube Defect',
            'Organ dysfunction associated with choline deficiency',
            'Ovarian Hyperstimulation Syndrome',
            'Pelvic Organ Prolapse',
            'Perrault Syndrome',
            'Placental Detachment',
            'Polycystic Ovary Syndrome',
            'Pre eclampsia',
            'Pregnancy',
            'Pregnancy sickness',
            'Premature birth',
            'Risk of Recurring Pregnancy Loss',
            'Spontaneous abortions',
            'Uterine Fibroids',
            'Uterine Fibromyoma',
          ],
        },
        {
          category: 'Skeletal system (bones)',
          conditions: [
            'Disc herniation',
            'Lumbopelvic Pain in Pregnancy',
          ],
        },
        {
          category: 'Skin',
          conditions: [
            'Jaundice',
            'Keloids',
            'Varicose veins',
          ],
        },
        {
          category: 'Urinary system',
          conditions: [
            'Recurrent Urinary Infection',
            'Urinary incontinence',
          ],
        },
        {
          category: 'Vitamins',
          conditions: [
            'Folate',
            'Vitamin A',
            'Vitamin B12',
            'Vitamin B6',
            'Vitamin B9 (Folic Acid)',
            'Vitamin C',
            'Vitamin D',
            'Vitamin E',
            'Vitamin K',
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