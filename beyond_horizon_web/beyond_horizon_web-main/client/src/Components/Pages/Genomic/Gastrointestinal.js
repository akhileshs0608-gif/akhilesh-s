import React from 'react'

export default function Gastrointestinal() {
    const healthData = [
        {
            category: 'Cancer',
            conditions: [
                'Biliary Pathway Neoplasm',
                'Colorectal Neoplasm',
                'Colorectal Neoplasm (Family)',
                'Colorectal Neoplasm (Meat Consumption)',
                'Gallbladder Neoplasm',
                'Gastrointestinal Carcinoid Tumor',
                'Gastrointestinal Stromal Tumor',
                'Hereditary Tyrosinemia Type 1',
                'Liver Neoplasm',
                'Lynch Syndrome',
                'Neoplasms (General Risk)',
                'Oral Cavity and Laryngeal Neoplasm',
                'Pancreas Neoplasm',
                'Stomach Neoplasm'
            ]
        },
        {
            category: 'Cardiovascular',
            conditions: [
                'Arginine-succinic aciduria'
            ]
        },
        {
            category: 'Digestive system',
            conditions: [
                'ABCB1 Gene Polymorphisms (MDR1)',
                'Alagille Syndrome (Arteriohepatic Dysplasia)',
                'Amyloidosis',
                'Bowel polyps',
                'Canker sores',
                'Chronic Hepatitis (B)',
                'Chronic gastritis',
                'Clostridium Difficile Infection (Patients with Ulcerative Colitis)',
                'Congenital Lactase Deficiency',
                'Congenital diarrhea',
                'Constipation',
                'Cystic fibrosis',
                'Dubin-Johnson Syndrome',
                'Eosinophilic Esophagitis',
                'Gallstones (Vesicle)',
                'Gastroesophageal Reflux Disease',
                'Gilbert\'s Syndrome',
                'Hepatic Fibrosis',
                'Hirschsprung\'s Disease (HD)',
                'Increased Susceptibility to H. pylori Infection',
                'Irritable Bowel Syndrome',
                'Juvenile Polyposis Syndrome',
                'Non-Alcoholic Liver Steatosis',
                'Pancreatitis',
                'Permeable Intestine Syndrome',
                'Peroxisomal Enzyme Deficiency',
                'Primary Biliary Cirrhosis (CBP)',
                'Trichohepatoenteric Syndrome (THE)',
                'Type 1 Progressive Intrahepatic Cholestasis',
                'Type 2 Progressive Intrahepatic Cholestasis',
                'Type 3 Progressive Intrahepatic Cholestasis',
                'Type 4 Progressive Intrahepatic Cholestasis',
                'Ulcer',
                'Ulcerative Colitis'
            ]
        },
        {
            category: 'Drug Reactions',
            conditions: [
                'Hepatitis caused by anti-tuberculosis drugs'
            ]
        },
        {
            category: 'General',
            conditions: [
                'ALT / AST Index',
                'Hepatocellular Carcinoma (HCC)',
                'Protein Digestive Capacity'
            ]
        },
        {
            category: 'Genetic diseases',
            conditions: [
                'Alpha-1 Antitrypsin Deficiency',
                'Hereditary angioedema',
                'Mucolipidosis Type 4 (Gangliosidosis)',
                'Peutz-Jeghers syndrome',
                'Primary Hyperoxaluria',
                'Wilson\'s Disease',
                'Zellweger Syndrome'
            ]
        },
        {
            category: 'Hematologic system',
            conditions: [
                'Albumin',
                'Aspartate Aminotransferase (AST)',
                'Haptoglobin',
                'Hemochromatosis',
                'High Ferritin',
                'Hyperbilirubinemia',
                'Low Ferritin in Men',
                'Low Ferritin in Women',
                'Transferrin'
            ]
        },
        {
            category: 'Immune system',
            conditions: [
                'Crohn\'s disease',
                'HLA-DQ2.2',
                'HLA-DQ2.5',
                'HLA-DQ4',
                'HLA-DQ7',
                'HLA-DQ8',
                'Primary Sclerosing Cholangitis'
            ]
        },
        {
            category: 'Inflammations',
            conditions: [
                'Inflammatory Bowel Disease (IBD)',
                'Sarcoidosis',
                'Yao\'s Syndrome'
            ]
        },
        {
            category: 'Metabolic',
            conditions: [
                'Celiac disease',
                'Ceruloplasmin',
                'Gluten Intolerance',
                'Lactose intolerance',
                'Lipid Metabolism',
                'Sensitivity to Caffeine'
            ]
        },
        {
            category: 'Metabolic disorders',
            conditions: [
                'Glycogen Storage Disease',
                'Hyperferritinemia',
                'Low Ferritin',
                'Methylmalonic Acidemia',
                'Niacin\'s Benefit in Reducing Liver Fat',
                'Niemann-Pick Disease'
            ]
        },
        {
            category: 'Need for Nutrients',
            conditions: [
                'Molybdenum'
            ]
        },
        {
            category: 'Reactions to Treatments',
            conditions: [
                'Benefit of Aspirin on colorectal cancer risk',
                'Glucocorticoid Resistance',
                'Glucocorticoid Therapy'
            ]
        },
        {
            category: 'Urinary system',
            conditions: [
                'Focal Segmental Glomerulosclerosis',
                'Risk of formation of Gallstones'
            ]
        },
        {
            category: 'Vitamins',
            conditions: [
                'Vitamin B12 (Levels)'
            ]
        },
        {
            category: 'Weight',
            conditions: [
                'Binge Eating Disorder',
                'Reduction of body fat with intervention of polyphenols'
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
