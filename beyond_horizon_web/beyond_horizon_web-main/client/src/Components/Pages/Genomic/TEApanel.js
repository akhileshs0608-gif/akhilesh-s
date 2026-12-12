import React from 'react'

export default function TEApanel() {
    const healthData = [
        {
          category: "Allergies and Intolerances",
          conditions: [
            "Food Allergy",
            "Food Dye Allergy",
            "Peach Allergy",
            "Peanut Allergy",
            "Milk Allergy",
            "Allergy to Nuts and Nuts",
            "Allergies in General",
            "Histamine Intolerance",
            "Lactose Intolerance",
            "Gluten Intolerance",
            "Hereditary Fructose Intolerance",
            "HLA-DQ2.2",
            "HLA-DQ2.5",
            "HLA-DQ4",
            "HLA-DQ7",
            "HLA-DQ8",
            "Pollen Allergy",
            "Mite Allergy",
            "Asthma",
            "Allergic Asthma",
            "Reaction to Phthalate",
            "Reaction to Bisphenol",
            "Nickel Reaction"
          ]
        },
        {
          category: "Methylation",
          conditions: [
            "Methylation",
            "COMT",
            "Betaine",
            "B12 Vitamin",
            "Vitamin B12 (Levels)",
            "Absorption of Vitamin B12",
            "Vitamin B6",
            "Transcobalamin II Deficiency",
            "ACE",
            "MAOA",
            "ACAT1",
            "MTR",
            "MTRR",
            "BHMT",
            "AHCY",
            "SUOX",
            "NOS3",
            "SHMT1",
            "VDR",
            "VDR taq rs731236",
            "COMT v158m (mir4761) rs4680"
          ]
        },
        {
          category: "Cellular Energy Production",
          conditions: [
            "Mitochondrial Energy Production",
            "Defect in Carnitine Transport",
            "Mitochondrial Biogenesis",
            "Primary Carnitine Deficiency"
          ]
        },
        {
          category: "Digestive System",
          conditions: [
            "Crohn's Disease",
            "Ulcerative Colitis",
            "Gastroesophageal Reflux Disease",
            "Inflammatory Bowel Disease (IBD)",
            "Celiac Disease"
          ]
        },
        {
          category: "Antioxidants and Detoxification",
          conditions: [
            "Oxidative Stress",
            "Glutathione",
            "Reaction to Aluminum",
            "Lead Reaction",
            "Reaction to Mercury",
            "Reaction to Arsenic",
            "Turmeric (Curcumin)",
            "Need for a Diet Rich in Antioxidants",
            "Phase II Biotransformation",
            "Phase I Biotransformation",
            "Worst Oxidative Stress with Selenium",
            "SULT1A1 Gene",
            "Detoxification",
            "SOD1",
            "SOD2",
            "SOD3",
            "Detox (Detoxification)"
          ]
        },
        {
          category: "Folate",
          conditions: [
            "Vitamin B9 (Folic Acid)",
            "Folic Acid Metabolism",
            "Folate (Vitamin B9)",
            "MTHFR 1298 Mutation (rs1801131)",
            "Methylenetetrahydrofolate Reductase (MTHFR) Deficiency",
            "Mutation MTHFR 677 (rs1801133)"
          ]
        },
        {
          category: "Methionine Cycle",
          conditions: [
            "L-Methionine",
            "Methionine Adenosyltransferase Deficiency",
            "S-Adenosylmethionine (SAMe)"
          ]
        },
        {
          category: "Transsulfurization Pathway",
          conditions: [
            "Ammonia and Glutamate Production",
            "CBS Gene - Transsulfurization"
          ]
        },
        {
          category: "Neurotransmitters",
          conditions: [
            "Dopamine Synthesis",
            "Serotonin Synthesis",
            "Dopamine Receptors",
            "Glutamate Production Factors",
            "Degradation of Serotonin",
            "Conversion of Glutamate to GABA",
            "Dopamine Conversion",
            "DRD2",
            "Noradrenaline",
            "Tetrahydrobiopterin",
            "Reaction to Glutamate",
            "Serotonin Receptors"
          ]
        },
        {
          category: "Urea, Nitric Oxide and BH4 Cycle",
          conditions: [
            "Glutathione Peroxidase-1 Mutation",
            "Mild Hyperphenylalaninemia without BH4 Deficiency",
            "BH4 Deficiency Hyperphenylalaninemia",
            "Carbamoyl Phosphate Synthetase Deficiency I",
            "Ornithine Transcarbamylase Deficiency",
            "Arginine-Succinic Aciduria",
            "Citrullinemia",
            "Nitric Oxide",
            "Argininemia",
            "Tetrahydrobiopterin Synthesis Deficiency"
          ]
        },
        {
          category: "Metabolism, Hormones and Detoxification",
          conditions: [
            "Caffeine Metabolization",
            "Ubiquitins",
            "DHEA / DHEAS",
            "Fat Metabolism",
            "Micronutrient Metabolism",
            "Metabolism of Xenobiotics (including caffeine and P-450)",
            "Adrenal Function",
            "Reduction of Hormonal Thyroid Metabolism",
            "Risk of Decreased Thyroid Hormone Metabolism",
            "Deficiency of Bile Acid Synthesis",
            "Hyperthyroidism",
            "Protein Metabolization",
            "Conversion from T4 to T3",
            "Metabolism of CYP3A4",
            "Adrenocorticotrophic Hormone",
            "Insulin Resistance",
            "Hyperinsulinism",
            "Vasopressin",
            "Cortisol Level",
            "Growth Hormone Deficiency (GH)",
            "CYP2C19",
            "CYP2C19 * 1",
            "CYP2C19 * 17",
            "Carbohydrate Metabolism"
          ]
        },
        {
          category: "Vitamins and Minerals",
          conditions: [
            "Vitamin B5 (Pantothenic Acid)",
            "Vitamin D",
            "Vitamin B1 (Thiamine)",
            "Arachidonic Acid Deficiency",
            "GcMAF Protein",
            "Need for Vitamins",
            "Vitamin B7 (Biotin)",
            "Copper",
            "Vitamin E Deficiency",
            "Vitamin E",
            "Phosphatidylcholine Levels",
            "Selenium",
            "Coenzyme Q10",
            "Sodium",
            "Beta Carotene",
            "Hemochromatosis",
            "Betaine",
            "Calcium",
            "Choline",
            "Magnesium",
            "Iron",
            "Potassium",
            "Vitamin A (Retinol)",
            "Vitamin B2 (Riboflavin)",
            "Zinc",
            "Iodine",
            "Hypomagnesemia",
            "Low Ferritin",
            "Molybdenum",
            "Phosphorus",
            "High Ferritin",
            "Vitamin C",
            "Vitamin K",
            "Vitamin B3 (Niacin)",
            "Manganese",
            "Molybdenum Cofactor Deficiency",
            "Reduced Conversion of Beta Carotene to Retinol",
            "Chromium"
          ]
        },
        {
          category: "ASD and Neurodevelopmental Conditions",
          conditions: [
            "Autism (Delayed Onset of Speech)",
            "Autism Spectrum Disorder (ASD)",
            "Autism (Asperger's Syndrome)",
            "Autism (Social Communication Problem)",
            "Growth Delay",
            "Motor Development Delay",
            "Language Disorder",
            "Pyroluria",
            "Aggressiveness in Children with ADHD",
            "Attention Deficit Hyperactivity Disorder (ADHD)",
            "Hyperactivity",
            "Aggressiveness",
            "Anxiety",
            "Oppositional-Defiant Disorder (ODD)",
            "Obsessive-Compulsive Disorder (OCD)",
            "Dyslexia",
            "Attention Deficit Disorder with Food Dyes",
            "Social Anxiety Disorder (Social Phobia)",
            "Seasonal Affective Disorder (SAD)",
            "Bipolar Disorder (Response to Lithium Treatment)",
            "Bipolar Disorder",
            "Personality Traits: Hostility, Impulsivity, Anxiety",
            "Challenging Behavior"
          ]
        },
        {
          category: "Supplementation / Pharmacogenetics",
          conditions: [
            "Benefit of Melatonin",
            "Green Tea Benefit",
            "Extrapyramidal Symptom with Risperidone",
            "Chamomile",
            "Bergamot Oil",
            "Natto Benefit",
            "Benefit of St. John's Wort",
            "Resveratrol",
            "Zeaxanthin",
            "Omega 3",
            "Omega 9",
            "Omega 6",
            "Lutein",
            "Bromelain",
            "Quercetin",
            "Insomnia with Caffeine",
            "Reactions with the Use of Antidepressants (SSRIs)",
            "Passionflower (Vitexin)",
            "Response to Fluoxetine (Anti-Depressant)",
            "Response to Hydroxychloroquine",
            "Anxiety with Caffeine and Insomnia"
          ]
        },
        {
          category: "Personal Characteristics",
          conditions: [
            "Sense of Taste (Bitter)",
            "Sense of Taste (Lesser Perception of Salt)",
            "Sense of Taste (Sweet)",
            "Sense of Taste (Spicy)",
            "Misophonia",
            "Aversion to Coriander",
            "Tendency to Overeat (Gluttony)",
            "Math Skills",
            "Obesity",
            "Episodic Memory",
            "Memory (Verbal)",
            "Memory (Long Term, Logic)",
            "Musical Aptitude",
            "Morning Chronotype",
            "Night Chronotype",
            "Ephelides (Freckles)",
            "Manual Dexterity",
            "Osphesia",
            "Memory",
            "Visuospatial Working Memory",
            "Motion Sickness",
            "Preference for Fatty Foods",
            "Sense of Taste (Umami)",
            "Sense of Taste (Sour)",
            "Preference for Sweet Foods",
            "Preference for Bitter Foods",
            "Thinness",
            "Morning Drowsiness",
            "Fragmented Sleep",
            "Sleep Quality",
            "Shortest Sleep Duration",
            "Sleep Disorder"
          ]
        },
        {
          category: "Microbiota",
          conditions: [
            "Clostridium",
            "Lactobacillus Acidophilus",
            "Probiotics",
            "Family Candidiasis",
            "Bifidobacterium",
            "Lactobacillus",
            "Clostridium Difficile"
          ]
        },
        {
          category: "Type of Muscle Fiber",
          conditions: [
            "Physical Resistance",
            "Sprinter",
            "Endurance"
          ]
        },
        {
          category: "Immune System",
          conditions: [
            "IgE",
            "Hyperimmunoglobulin E Syndrome (Hyper IgE)",
            "C3 Deficiency (Immune)",
            "T Lymphocyte Deficiency",
            "B Lymphocyte Deficiency",
            "Common Variable Immunodeficiency - Type 1",
            "Common Variable Immunodeficiency - Type 2",
            "Immunodeficiency with Hyper IgM - Type 1",
            "Acquired Immune Response",
            "Eosinophilic Esophagitis",
            "Immunodysregulation, Polyendocrinopathy and Enteropathy",
            "Severe Combined Immunodeficiency with Sensitivity to Ionizing Radiation",
            "Common Variable Immunodeficiency - Type 8"
          ]
        },
        {
          category: "Amino Acids",
          conditions: [
            "L-Arginine",
            "L-Theanine",
            "L-Lysine",
            "L-Tyrosine",
            "Serine Deficiency"
          ]
        },
        {
          category: "Susceptibilities and Diseases",
          conditions: [
            "Anemia",
            "Sickle Cell Anemia",
            "Hemolytic Anemia",
            "Microcytic Anemia",
            "Homocystinuria-Megaloblastic Anemia",
            "Thiamin-Responsive Megaloblastic Anemia",
            "Headache",
            "Biotinidase Deficiency",
            "G6PD Deficiency",
            "Migraine",
            "Phenylketonuria",
            "Psoriasis",
            "Hashimoto's Thyroiditis",
            "Glutathione Synthesis Deficiency",
            "Lyme Disease (Borreliosis)",
            "Coronavirus 2019 (COVID-19)",
            "COVID-19-Induced Respiratory Failure",
            "Increased Risk of Intensive Care with COVID-19",
            "Risk of Severe COVID-19",
            "Fructosemia",
            "L-Carnitine Deficiency",
            "Riboflavin Deficiency",
            "Depression in Children with Autism",
            "Autoimmune Disease",
            "Autoimmune Thyroid Disease",
            "Schizophrenia",
            "Depression",
            "Astigmatism",
            "Myopia",
            "Age-Related Macular Degeneration"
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
  )
}
