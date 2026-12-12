import React from 'react'

export default function Oncologic() {
    const healthData = [
        {
            category: 'Breast cancer',
            conditions: [
                'Breast Neoplasm (Family)',
                'Breast neoplasm',
                'Ductal Carcinoma (Breast)',
            ]
        },
        {
            category: 'Cancer',
            conditions: [
                'Acute Lymphoblastic Leukemia (ALL)',
'Adrenocortical Carcinoma',
'Astrocytoma',
'BAP1 - Tumor Predisposition Syndrome',
'Biliary Pathway Neoplasm',
'Bladder Neoplasm',
'Brain Neoplasm',
'Cervical Cancer',
'Cervical Neoplasm',
'Chordomas',
'Colon Carcinoma',
'Colorectal Neoplasm',
'Colorectal Neoplasm (Family)',
'Colorectal Neoplasm (Meat Consumption)',
'Craniopharyngioma',
'Diffuse large B-cell lymphoma',
'Endometrial Neoplasm',
'Follicular Lymphoma',
'Gallbladder Neoplasm',
'Gastrointestinal Carcinoid Tumor',
'Gastrointestinal Stromal Tumor',
'Glioma',
'Head and neck squamous cell carcinoma (HNSCC):',
'Hereditary Cancer Predisposition Syndrome',
'Hereditary Nonpolyposis Colorectal Neoplasm',
'Hereditary Tyrosinemia Type 1',
'Hodgkin\'s lymphoma',
'Invasive Squamous Cell Carcinoma',
'JAK2 V617F mutation',
'Li-Fraumeni Syndrome',
'Liver Neoplasm',
'Lung Neoplasm',
'Lung adenocarcinoma',
'Lynch Syndrome',
'Malignant Pleural Mesothelioma',
'Medulloblastoma',
'Meningioma',
'Metastasis',
'Multiple Endocrine Neoplasm',
'Multiple myeloma',
'Myelodysplastic Syndrome',
'Myeloproliferative Disorder',
'Nasopharyngeal Neoplasm',
'Neoplasm: Leukemia (Blood)',
'Neoplasms (General Risk)',
'Neuroblastoma',
'Non-Hodgkin\'s Lymphoma',
'Non-Small Cell Lung Neoplasm',
'Oligodendroglioma',
'Oral Cavity and Laryngeal Neoplasm',
'Osteosarcoma',
'Ovary Neoplasm',
'Pancreas Neoplasm',
'Peripheral T cell lymphoma',
'Pituitary Adenoma',
'Polycythemia Vera',
'Prostate Neoplasm',
'Retinoblastoma',
'Schwannoma',
'Skin Neoplasm (Basic Cell Carcinoma - BCC)',
'Skin Neoplasm (Melanoma - Hereditary)',
'Skin Neoplasm (Melanoma)',
'Skin Neoplasm (in redheads)',
'Skin Neoplasm (light sensitivity)',
'Small Cell Lung Cancer',
'Squamous cell carcinoma',
'Stomach Neoplasm',
'Testicular Neoplasm',
'Thyroid Neoplasm',
'Tumor Carcinosis',
'Tumor Necrosis Factor Alpha',
'Tumor calcinosis',
'Tumor predisposition syndrome (BAP1)',
'Wilms\' Tumor',

            ]
        },
        {
            category: 'Digestive system',
            conditions: [
                'Bowel polyps',
                'Juvenile Polyposis Syndrome',
                
            ]
        },
        {
            category: 'Drug Reactions',
            conditions: [
                'Risk of Peripheral Neuropathy using Taxane',
            ]
        },
        {
            category: 'General',
            conditions: [
                'Hepatocellular Carcinoma (HCC)',
            ]
        },
        {
            category: 'Genes',
            conditions: [
                'GSTT1',
                
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Bloom Syndrome',
'Hereditary Breast and Ovary Cancer Syndrome',
'Peutz-Jeghers syndrome',
'Proteus Syndrome',
'Rasopathies',
                
            ]
        },
        {
            category: 'Hematologic system',
            conditions: [
                'Idiopathic Hypereosinophilic Syndrome',
            ]
        },
        {
            category: 'Hormone',
            conditions: [
                'Adiponectin Flag',
            ]
        },
        {
            category: 'Immune system',
            conditions: [
                'Neurofibromatosis',
            ]
        },
        {
            category: 'Neurodegenerative diseases',
            conditions: [
                'Louis-Bar Syndrome (Ataxia Telangiectasia)',
               
            ]
        },
        {
            category: 'Oncologic',
            conditions: [
                'BRAF V600E mutation',
                'Choroidal Melanoma',
                
            ]
        },
        {
            category: 'Reactions to Treatments',
            conditions: [
                'Allogeneic Rejection',
'Benefit of Aspirin on colorectal cancer risk',
'Camel Milk Benefit in Smokers',
'Chemotherapy Effectiveness',
'Fluoroucacil Response',
'Glucocorticoid Resistance',
'Glucocorticoid Therapy',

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
