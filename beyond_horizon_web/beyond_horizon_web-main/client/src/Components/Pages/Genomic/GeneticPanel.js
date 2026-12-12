import React from "react";

export default function GeneticPanel() {
    const healthData = [
        {
          category: "Auditory system",
          conditions: [
            "Non-syndromic deafness",
            "Sudden Deafness Syndrome",
            "Usher Syndrome"
          ]
        },
        {
          category: "Breast cancer",
          conditions: [
            "Breast Neoplasm (Family)"
          ]
        },
        {
          category: "Cancer",
          conditions: [
            "BAP1 - Tumor Predisposition Syndrome",
            "Colorectal Neoplasm (Family)",
            "Cowden's Syndrome",
            "Hereditary Cancer Predisposition Syndrome",
            "Hereditary Tyrosinemia Type 1",
            "Li-Fraumeni Syndrome",
            "Lynch Syndrome",
            "Retinoblastoma",
            "Tumor predisposition syndrome (BAP1)"
          ]
        },
        {
          category: "Cardiovascular",
          conditions: [
            "Brugada Syndrome",
            "Familial Hyperlipoproteinemia Type III",
            "Familial Hypertrophic Cardiomyopathy",
            "Jervell and Lange-Nielsen Syndrome",
            "Progressive Familial Heart Block",
            "Romano-Ward Syndrome",
            "Sinus Nodule Syndrome"
          ]
        },
        {
          category: "Diabetes",
          conditions: [
            "MODY Type 3 Diabetes",
            "MODY Type 4 Diabetes",
            "MODY Type 5 Diabetes",
            "MODY Type 6 Diabetes",
            "MODY Type Diabetes"
          ]
        },
        {
          category: "Digestive system",
          conditions: [
            "Alagille Syndrome (Arteriohepatic Dysplasia)",
            "Congenital Lactase Deficiency",
            "Congenital diarrhea",
            "Cystic fibrosis",
            "Dubin-Johnson Syndrome",
            "Familial Intrahepatic Cholestasis",
            "Family diarrhea",
            "Irritable Bowel Syndrome",
            "Juvenile Polyposis Syndrome",
            "Trichohepatoenteric Syndrome (THE)",
            "Type 1 Progressive Intrahepatic Cholestasis",
            "Type 2 Progressive Intrahepatic Cholestasis",
            "Type 3 Progressive Intrahepatic Cholestasis",
            "Type 4 Progressive Intrahepatic Cholestasis"
          ]
        },
        {
          category: "General",
          conditions: [
            "Williams Syndrome"
          ]
        },
        {
          category: "Genetic diseases",
          conditions: [
            "Achondroplasia",
            "Adrenoleukodystrophy",
            "Alpha Antitrypsin Deficiency (AAT)",
            "Alpha-1 Antitrypsin Deficiency",
            "Alport's Syndrome",
            "Angelman Syndrome",
            "Axenfeld Rieger Syndrome",
            "Bardet-Biedl Syndrome",
            "Berardinelli-Seip Syndrome",
            "Blau's Syndrome",
            "Blepharophimosis Syndrome",
            "Bloom Syndrome",
            "Branched Chain Amino Acid Dehydrogenase Kinase Deficiency",
            "Cardio-facio-cutaneous syndrome",
            "Carpenter's Syndrome",
            "Cat's Eye Syndrome",
            "Char syndrome",
            "Cockayne's Syndrome",
            "Cohen's Syndrome",
            "Costello Syndrome",
            "Doors Syndrome",
            "Down's syndrome",
            "Ellis Van Creveld Syndrome",
            "Epilepsy Responsive to pyridoxine",
            "Fabry disease",
            "Familial Adenomatous Polyposis",
            "Familial Amyloidotic Polyneuropathy (FAP)",
            "Familial Dysautonomy (Riley-Day Syndrome)",
            "Familial Glucocorticoid Deficiency (DFG)",
            "Familial cold autoinflammatory syndrome (FCAS)",
            "Familial hypobetalipoproteinemia",
            "Family Mediterranean Fever",
            "Family Periodic Fever",
            "HNRNPH2",
            "Hereditary Breast and Ovary Cancer Syndrome",
            "Hereditary angioedema",
            "Hermansky-Pudlak Syndrome - 1",
            "Hermansky-Pudlak Syndrome - 4",
            "Hermansky-Pudlak Syndrome - 6",
            "Hurler's Syndrome",
            "Hypereplexy",
            "Hyperimmunoglobulin E (Hyper IgE) Syndrome",
            "Hyperornithinemia-Hyperammonemia-Homocitrulinuria Syndrome",
            "Hypohydrotic Ectodermal Dysplasia",
            "Joubert Syndrome",
            "Kabuki Syndrome",
            "Kindler Syndrome",
            "Ligase 4 Deficiency Syndrome (LIG4)",
            "Lucey-Driscoll Syndrome",
            "Maple Syrup Urine Disease (Leucinosis)",
            "Marfan syndrome",
            "Metachromatic leukodystrophy",
            "Miller-Dieker Syndrome",
            "Morquio Syndrome",
            "Mucolipidosis Type 4 (Gangliosidosis)",
            "Mucopolysaccharidosis",
            "Mucopolysaccharidosis Type II",
            "Mucopolysaccharidosis Type IIIB",
            "Mucopolysaccharidosis Type IVA",
            "Multiple Sulphatase Deficiency (Austin's Disease)",
            "Noonan's Syndrome",
            "PANDAS Syndrome",
            "PTEN Tumor Hamartoma Syndrome",
            "Pfeiffer's Syndrome",
            "Phelan-McDermid Syndrome",
            "Pigment Incontinence Syndrome",
            "Pontocerebellar Hypoplasia",
            "Prader-Willi Syndrome",
            "Primary Hyperoxaluria",
            "Proteus Syndrome",
            "Pseudo Arisulfatase A Deficiency",
            "Rasopathies",
            "Rett Syndrome",
            "Salla's disease",
            "Schaaf-Yang Syndrome",
            "Schwartz Jampel Syndrome Type 1",
            "Seckel's Syndrome",
            "Selective IgA Deficiency",
            "Smith-Lemli-Opitz Syndrome",
            "Smith-Magenis Syndrome",
            "Sotos Syndrome",
            "Townes Syndrome",
            "Transthyretin-mediated Hereditary Amyloidosis (TTR)",
            "Treacher-Collins Syndrome",
            "Tuberous Sclerosis",
            "Type 0B Glycogenosis",
            "Type 1 Gaucher Disease",
            "Ubiquitins",
            "Upshaw Schulman Syndrome",
            "Van der Woude Syndrome",
            "Walker-Warburg Syndrome",
            "Weaver syndrome",
            "Weill-Marchesani Syndrome",
            "Werner's Syndrome",
            "Wilson's Disease",
            "Wiskott-Aldrich Syndrome",
            "Wolfram syndrome",
            "Zellweger Syndrome"
          ]
        },
        {
          category: "Hematologic system",
          conditions: [
            "Afibrinogenemia",
            "Atypical Hemolytic Uremic Syndrome (aHUS)",
            "Beta Thalassemia",
            "Congenital Dyserythropoietic Anemia",
            "Fanconi's anemia",
            "HDL Deficiency (Family)",
            "Hemochromatosis",
            "Hemophilia - Factor VIII Deficiency",
            "Hemophilia A",
            "Hereditary Stomatocytosis",
            "Intermediate Beta Thalassemia",
            "Sickle cell anemia",
            "Spherocytosis",
            "Thrombophilia (Factor V - Protein C)",
            "X-linked agammaglobulinemia"
          ]
        },
        {
          category: "Hereditary diseases",
          conditions: [
            "Fragile X Syndrome",
            "Friedreich's Ataxia",
            "Pompe disease"
          ]
        },
        {
          category: "Hormones",
          conditions: [
            "5α-Reductase",
            "Aromatase Deficiency"
          ]
        },
        {
          category: "Immune system",
          conditions: [
            "Autoimmune Lymphoproliferative Syndrome (ALPS)",
            "Congenital Erythropoietic Porphyria (Gunther's Disease)",
            "Familial hemophagocytic lymphohistiocytosis (HLH)",
            "Neurofibromatosis",
            "Severe Combined Immunodeficiency Syndrome",
            "Type 2 X-linked Lymphoproliferative Syndrome",
            "X-linked Lymphoproliferative Syndrome (XLP)"
          ]
        },
        {
          category: "Inflammations",
          conditions: [
            "Sjogren's Syndrome",
            "Yao's Syndrome"
          ]
        },
        {
          category: "Metabolic",
          conditions: [
            "Glucose-6-Phosphate Dehydrogenase (G6PD) Deficiency",
            "Mitochondrial Complex Deficiency 1"
          ]
        },
        {
          category: "Metabolic disorders",
          conditions: [
            "Acute Intermittent Porphyria",
            "Adenosine Monophosphate Deaminase Deficiency",
            "Cerebrotendinous Xanthomatosis (CTX)",
            "Fructosemia",
            "Homocystinuria",
            "Methylmalonic Acidemia",
            "Myoadenylate Deaminase Deficiency",
            "Sanfilippo Syndrome",
            "Variegate Porphyria"
          ]
        },
        {
          category: "Muscular system",
          conditions: [
            "Becker Muscular Dystrophy",
            "Duchenne Muscular Dystrophy",
            "Emery-Dreifuss Muscular Dystrophy",
            "Hypotonia in Down Syndrome",
            "Leigh's Syndrome",
            "Malignant Hyperthermia",
            "Melas Syndrome",
            "Muscular Dystrophy - Congenital Dystroglycanopathy",
            "Myasthenia Grave"
          ]
        },
        {
          category: "Neurodegenerative diseases",
          conditions: [
            "Canavan disease",
            "Charcot-Marie Disease",
            "Congenital Central Hypoventilation",
            "Huntington's Disease",
            "Louis-Bar Syndrome (Ataxia Telangiectasia)",
            "Pick's Disease",
            "Spinocerebellar Ataxia",
            "Tay-Sachs disease",
            "Torsional dystonia",
            "Wolfram Syndrome-1"
          ]
        },
        {
          category: "Neurological",
          conditions: [
            "GLUT1 Deficiency Syndrome",
            "West syndrome"
          ]
        },
        {
          category: "Personal characteristics",
          conditions: [
            "Antley-Bixley Syndrome with Genital Anomaly"
          ]
        },
        {
          category: "Psychiatric",
          conditions: [
            "Restless Legs Syndrome (Willis-Ekbom disease)",
            "Tourette's Syndrome"
          ]
        },
        {
          category: "Reproductive system",
          conditions: [
            "Perrault Syndrome",
            "Polycystic Ovary Syndrome"
          ]
        },
        {
          category: "Skeletal system (bones)",
          conditions: [
            "Hypochondroplasia",
            "Léri-Weill dyschondrosteosis"
          ]
        },
        {
          category: "Skin",
          conditions: [
            "Ehlers Danlos Syndrome (collagen)",
            "Erythropoietic Protoporphyria",
            "Family candidiasis",
            "KID Syndrome"
          ]
        },
        {
          category: "Urinary system",
          conditions: [
            "Bartter's Syndrome",
            "Familial Amyloid Nephropathy with Urticaria and Deafness",
            "Polycystic Kidney Disease (DRP)",
            "Renal agenesis"
          ]
        },
        {
          category: "Vision (Ophthalmology)",
          conditions: [
            "Choroideremia",
            "Dry Eye Syndrome",
            "Knobloch Syndrome",
            "Stickler Syndrome"
          ]
        },
        {
          category: "Vitamins need",
          conditions: [
            "Biotinidase Deficiency"
          ]
        }
      ];
  return (
    <div className="table-wrapper">
      <table>
        <thead className=" table-head ">
          <tr>
            <th className="text-white">Categories</th>
            <th className="text-white">Conditions Observed</th>
          </tr>
        </thead>
        <tbody className="table-body ">
          {healthData.map((item, index) => (
            <tr key={index}>
              <td>{item.category}</td>
              <td>
                <ul>
                  {item.conditions.map((condition, idx) => (
                    <li key={idx} className="b">
                      {condition}
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
