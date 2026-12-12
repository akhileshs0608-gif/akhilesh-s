import React from 'react'

export default function EndocrinologyPanel() {
    const healthData = [
        // Previous data remains the same...
        // Adding the new categories:
      
        {
          category: "Allergies",
          conditions: [
            "Alcohol Aversion",
            "Gluten Sensitivity"
          ]
        },
        {
          category: "Amino acids",
          conditions: [
            "Glutamate Production",
            "L-theanine",
            "L-tyrosine",
            "Serine Deficiency"
          ]
        },
        {
          category: "Antioxidants / Supplements",
          conditions: [
            "Coenzyme Q10",
            "Glutathione",
            "Need for a diet rich in antioxidants",
            "Probiotics"
          ]
        },
        {
          category: "Behavioral Changes",
          conditions: [
            "Mood Disorder"
          ]
        },
        {
          category: "Behaviors",
          conditions: [
            "Dopamine Levels"
          ]
        },
        {
          category: "Benefit",
          conditions: [
            "Chamomile",
            "S-adenosylmethionine (SAMe)",
            "Stevia Sweetener Benefit"
          ]
        },
        {
          category: "Cancer",
          conditions: [
            "Multiple Endocrine Neoplasm",
            "Thyroid Neoplasm"
          ]
        },
        {
          category: "Cardiovascular",
          conditions: [
            "Arginine-succinic aciduria",
            "Familial Hyperlipoproteinemia Type III",
            "Hereditary familial hypercholesterolemia",
            "Hypercholesterolemia (Type B)"
          ]
        },
        {
          category: "Cardiovascular and Cerebrovascular",
          conditions: [
            "Homocysteine Accumulation",
            "Hypertension",
            "Phospholipase Cg2 Defect",
            "Sensitivity to Salt (Hypertension)"
          ]
        },
        {
          category: "Diabetes",
          conditions: [
            "CAPN10",
            "DPP-4",
            "Diabetic Neuropathy",
            "ENPP1",
            "Early Type 2 Diabetes",
            "Fasting Glucose Level Increase",
            "Fasting Insulin",
            "GLP-1",
            "GLUT4",
            "Glucose Intolerance",
            "IRS-1",
            "Insulin Sensitivity",
            "Insulinogenic Index",
            "Lower Insulin Secretion",
            "MODY Type 1 Diabetes",
            "MODY Type 2 Diabetes",
            "MODY Type 3 Diabetes",
            "MODY Type 4 Diabetes",
            "MODY Type 5 Diabetes",
            "MODY Type 6 Diabetes",
            "MODY Type Diabetes",
            "PI3K",
            "Reduction in Insulin Secretion",
            "Regulation of Oxidative Phosphorylation in Skeletal Muscle",
            "Type 1 Diabetes",
            "Type 2 diabetes",
            "Weight Reduction in Liraglutide Treatment",
            "Β Cell Function Impairment"
          ]
        },
        {
          category: "Digestive system",
          conditions: [
            "Family diarrhea",
            "Hyperglycinuria",
            "Hyperlipoproteinemia",
            "Peroxisomal Enzyme Deficiency"
          ]
        },
        {
          category: "Drug Reactions",
          conditions: [
            "Better Response to Methotrexate"
          ]
        },
        {
          category: "Endocrine system",
          conditions: [
            "Addison's Disease",
            "Autoimmune Thyroid Disease",
            "Benefit of adopting a low glycemic index diet",
            "Congenital Adrenal Hypoplasia (CAC)",
            "Hashimoto's Thyroiditis",
            "Hyperparathyroidism",
            "Hyperthyroidism",
            "Hypophosphatemic Rickets",
            "Hypothyroidism",
            "Hypothyroidism (Goiter)",
            "Monogenic Diabetes",
            "Resistance to Thyroid Hormone",
            "Severe Neonatal Hyperparathyroidism",
            "T3",
            "Thyroid Orbitopathy (OT)",
            "Thyroid dyshormonogenesis",
            "Thyrotoxicosis",
            "Transient Neonatal Diabetes"
          ]
        },
        {
          category: "Essential Amino Acids",
          conditions: [
            "L-lysine",
            "L-methionine"
          ]
        },
        {
          category: "Fatty acids",
          conditions: [
            "Omega 6",
            "Omega 9"
          ]
        },
        {
          category: "General",
          conditions: [
            "Alcohol Intolerance",
            "Aversion to Vegetables and Coffee",
            "GS",
            "INSR",
            "p70S6K"
          ]
        },
        {
          category: "Genetic diseases",
          conditions: [
            "Alpha Antitrypsin Deficiency (AAT)",
            "Alpha Hydroxyphenylpyruvate Hydroxylase Deficiency",
            "Chitotrioidase Deficiency",
            "Cholesterol Ester Transfer Protein Deficiency",
            "Congenital Adrenal Hyperplasia (CAC)",
            "Cytichrome-C Oxidase Deficiency",
            "Deficiency of Tetrahydrobiopterin Synthesis",
            "Dihydropyridine Dehydrogenase Deficiency",
            "Familial Adenomatous Polyposis",
            "Familial Glucocorticoid Deficiency (DFG)",
            "Gamma-Glutamylcysteine Synthetase Deficiency",
            "Glutathione S-transferase-1 Mutation",
            "Glutathione Synthetase Deficiency",
            "Lysosomal Acid Lipase Deficiency",
            "Mevalonate Kinase Deficiency",
            "Mutation of Glutathione Peroxidase-1",
            "Mutation of Glutathione S-transferase (GST) theta 1",
            "Mutation of Glutathione S-transferase M1",
            "Mutation of Iodothyronine Deiodinase 2",
            "Mutation of Superoxide Dismutase-1",
            "Mutation of Superoxide Dismutase-2",
            "Mutation of Superoxide Dismutase-3",
            "OKT4 deficiency",
            "Platelet Glycoprotein Deficiency IV",
            "Pyridoxine Deficiency",
            "Rasopathies",
            "Werner's Syndrome"
          ]
        },
        {
          category: "Hematologic system",
          conditions: [
            "Albumin",
            "Anemia",
            "Aplastic anemia",
            "Apolipoprotein E",
            "Fanconi's anemia",
            "G6PD deficiency",
            "HDL (Cholesterol)",
            "HDL Deficiency (Family)",
            "Hemolytic Anemia",
            "High Ferritin",
            "High ferritin (in men)",
            "Hyperhomocysteinemia",
            "Hyperinsulinemia",
            "Hypoproteinemia",
            "L-ferritin deficiency",
            "Sickle cell anemia",
            "Triglycerides"
          ]
        },
        {
          category: "Hereditary diseases",
          conditions: [
            "Lipotransferase 1 deficiency"
          ]
        },
        {
          category: "Hormone",
          conditions: [
            "Acromegaly",
            "Adiponectin Flag",
            "Androstenedione",
            "Anti-Müllerian hormone (AMH)",
            "Change of Timo",
            "Cushing's Syndrome",
            "Folic Acid Metabolism",
            "Growth Hormone (GH) Deficiency",
            "Leptin",
            "Luteinizing Hormone (LH)",
            "Reduction of Thyroid Hormonal Metabolism",
            "Renina's Greatest Activity",
            "Resistin",
            "SHBG levels",
            "TSH",
            "Thyroid Function",
            "Thyroid Hormone Metabolism (T3: T4 Reduced Ratio)"
          ]
        },
        {
          category: "Hormones",
          conditions: [
            "5α-Reductase",
            "Adiponectin Levels",
            "Adrenal function",
            "Adrenaline",
            "Adrenocorticotrophic Hormone",
            "Aromatase Deficiency",
            "Benefit of Melatonin",
            "Cortisol Level",
            "DHEA/DHEAS",
            "Estradiol",
            "Estriol",
            "Estrone",
            "Excess of Aromatase",
            "Growth Hormone Response",
            "Impact of GH Replacement Treatment on Lipid Profile",
            "Increased Cortisol (in women)",
            "Inhibin",
            "Insulin Resistance",
            "Noradrenaline",
            "Parathyroid Hormone (PTH)",
            "Progesterone",
            "Somatostatin",
            "T4",
            "Testosterone",
            "Vasopressin (Antidiuretic Hormone - ADH)"
          ]
        },
        {
          category: "Immune system",
          conditions: [
            "Autoimmune Disease",
            "C3 (immune) deficiency",
            "Crohn's disease",
            "Defect in Thyroid Hormonogenesis",
            "Human Leukocyte Antigen (HLA)",
            "Mannose Binding Protein Deficiency"
          ]
        },
        {
          category: "Inflammations",
          conditions: [
            "Increased IL-6 with Vitamin E (Alpha-tocopherol) intake",
            "Sjogren's Syndrome"
          ]
        },
        {
          category: "Metabolic",
          conditions: [
            "Ability to Digest Starch",
            "Ability to digest starch",
            "Ammonia and Glutamate Production",
            "BCKDK gene",
            "CBS Gene - Transsulfuration",
            "Caffeine Metabolization",
            "Carbohydrate Metabolism",
            "Decline of NAD",
            "Detox (Detoxification)",
            "Detoxification",
            "Glutamate to GABA Conversion",
            "Gluten Intolerance",
            "Glycation",
            "Greater Insulin Sensitivity with Physical Exercise",
            "HDL increase with Omega 6 intake",
            "Improving Insulin Sensitivity with Physical Exercise",
            "Lactate dehydrogenase (LDH)",
            "Leptin receptor polymorphism",
            "Lipid Metabolism",
            "Metabolic syndrome",
            "Methionine Adenosyltransferase Deficiency",
            "Methylation",
            "Micronutrient Metabolism",
            "Obesity",
            "Protein Metabolization",
            "Resting Metabolism",
            "Starch Metabolism",
            "Trend of Eating Sweets",
            "Trend of Overeating (Gluttony)",
            "Trend to regain weight",
            "Weight Gain Trend"
          ]
        },
        {
          category: "Metabolic disorders",
          conditions: [
            "3-Hydroxy-3-Methylglutaryl-CoA Lyase Deficiency",
            "3-Hydroxy-3-Methylglutaryl-CoA Synthetase 2 Deficiency",
            "3-Hydroxyacyl-CoA Dehydrogenase Deficiency",
            "Abetalipoproteinemia (Bassen-Kornzweig Syndrome)",
            "Abetalipoproteinemia (Diet)",
            "Adenosine Monophosphate Deaminase Deficiency",
            "Alpha Methyl Acetoacetic Aciduria",
            "Bile Acid Synthesis Deficiency",
            "Brain Folate Transport Deficiency",
            "Carnitine Acylcarnitine Translocase Deficiency",
            "Carnitine Palmitoyltransferase I Deficiency",
            "Carnitine Palmitoyltransferase II Deficiency",
            "Cerebral Creatine Deficiency Syndrome",
            "Cerebrotendinous Xanthomatosis",
            "Congenital Sucrase Isomaltase Deficiency",
            "Dopa-Responsive Dystonia (DRDSPRD)",
            "Dyslipidemia",
            "Enteropathic Acrodermatitis",
            "Familial hypercholanemia",
            "Fetuin-A",
            "Fructose-1,6 Bisphosphatase Deficiency",
            "Fructosemia",
            "Galactokinase Deficiency",
            "Galactosemia",
            "Glucose/Galactose Malabsorption",
            "Glutaric Aciduria",
            "Glycogen Storage Disease",
            "Glycogen Storage Disease Type IXa",
            "Glycogen Storage Disease type IXb",
            "Glycogenosis Type 0A",
            "Glycogenosis Type IB/IC",
            "Hereditary Folate Malabsorption",
            "Hereditary Fructose Intolerance",
            "Hyperferritinemia",
            "Hyperphenylalaninemia due to BH4 Deficiency",
            "Hyperprolinemia",
            "Hypophosphatasia",
            "It-type Congenital Glycosylation Disorder",
            "Lysinuric Protein Intolerance",
            "Lysosomal Acid Lipase Deficiency",
            "Maple Syrup Disease (Leucinosis)",
            "Medium Chain Acyl-CoA Dehydrogenase Deficiency",
            "Methylmalonic Acidemia",
            "Methylmalonic Aciduria and Homocystinuria",
            "Methylmalonic aciduria",
            "Mild Hyperphenylalaninemia without BH4 Deficiency",
            "Monocarboxylate Carrier 1 Deficiency",
            "Multiple Acyl-CoA Dehydrogenase Deficiency",
            "N-Acetylglutamate Synthetase Deficiency",
            "Niacin's Benefit in Reducing Liver Fat",
            "Phosphoserine Aminotransferase Deficiency",
            "Pituitary Deficiency (Hypopituitarism)",
            "Primary Systemic Carnitine Deficiency",
            "Propionic Acidemia",
            "Purine Nucleoside Phosphorylase Deficiency",
            "Segawa Syndrome",
            "Succinyl-CoA 3-oxoacid-CoA transferase deficiency",
            "Thiamine 2 Metabolism Dysfunction Syndrome",
            "Thiamine 4 Metabolism Dysfunction Syndrome",
            "Thiamine 5 Metabolism Dysfunction Syndrome",
            "Trifunctional Mitochondrial Protein Deficiency",
            "Type IA glycogenosis",
            "Type III glycogenosis",
            "Type IV glycogenosis",
            "Type Ib Congenital Glycosylation Disorder",
            "Type Iz Congenital Glycosylation Disorder",
            "Type VI glycogenosis",
            "Tyrosine Hydroxylase Deficiency",
            "Tyrosinemia",
            "Very Long Chain Acyl-Coa Dehydrogenase Deficiency",
            "Vitamin E Deficiency",
            "Xenobiotic Metabolism (Including Caffeine and P-450)"
          ]
        },
        {
          category: "Mitochondria",
          conditions: [
            "Oxidative Phosphorylation"
          ]
        },
        {
          category: "Need for Nutrients",
          conditions: [
            "Apigenin need",
            "Benefit of Bergamot",
            "Betaine",
            "Bromelain",
            "Calcium",
            "Choline",
            "Chrome",
            "Copper",
            "Hop",
            "Iodine",
            "Iron",
            "Lutein",
            "Lycopene",
            "Magnesium",
            "Manganese",
            "Phosphatidylcholine Levels",
            "Phosphorus",
            "Potassium",
            "Quercetin",
            "Reaction to Glutamate",
            "Selenium",
            "Tetrahydrobiopterin",
            "Vitexin need",
            "Zeaxanthin",
            "Zinc"
          ]
        },
        {
          category: "Neurodegenerative diseases",
          conditions: [
            "Peripheral neuropathy"
          ]
        },
        {
          category: "Oxidation",
          conditions: [
            "Antioxidant Capacity",
            "Glutamic Acid Metabolism",
            "Individuals not expressing CYP3A5",
            "Oxidative stress"
          ]
        },
        {
          category: "Personal characteristics",
          conditions: [
            "Alcohol Metabolism",
            "Greater Stimulus with Caffeine",
            "Hypersensitivity to Non-Steroidal Anti-Inflammatory Drugs (NSAIDs)",
            "Increased Probability of Fatigue",
            "Mitochondrial Energy Production",
            "Pineal Hyperplasia",
            "Spondyloepiphyseal Dysplasia"
          ]
        },
        {
          category: "Psychiatric",
          conditions: [
            "Anorexia Nervosa"
          ]
        },
        {
          category: "Reactions to Treatments",
          conditions: [
            "Levothyroxine Combination therapy with Liothyronine"
          ]
        },
        {
          category: "Reproductive system",
          conditions: [
            "Age at Menarche",
            "Gestational diabetes",
            "Polycystic Ovary Syndrome"
          ]
        },
        {
          category: "Skeletal system (bones)",
          conditions: [
            "Development Defects",
            "Risk of amputation in case of diabetic foot ulcer"
          ]
        },
        {
          category: "Skin",
          conditions: [
            "Elastin Deficiency"
          ]
        },
        {
          category: "Urinary system",
          conditions: [
            "Uric Acid (Concentration)"
          ]
        },
        {
          category: "Vision (Ophthalmology)",
          conditions: [
            "Diabetic retinopathy"
          ]
        },
        {
          category: "Vitamins",
          conditions: [
            "Folate",
            "Vitamin A",
            "Vitamin B12",
            "Vitamin B2",
            "Vitamin B6",
            "Vitamin B7 (Biotin)",
            "Vitamin B9 (Folic Acid)",
            "Vitamin C",
            "Vitamin D",
            "Vitamin E",
            "Vitamin K"
          ]
        },
        {
          category: "Vitamins need",
          conditions: [
            "Reduced Conversion of Beta Carotene to Retinol",
            "Riboflavin Deficiency"
          ]
        },
        {
          category: "Weight",
          conditions: [
            "Absorption of Fats",
            "Benefit of Physical Exercise for Weight Loss",
            "Fat Metabolism",
            "Fibers and slimming",
            "Ghrelin",
            "Greater Resistance to Weight Loss on Low Calorie Diets",
            "High Levels of Fatty Acids after Fat Ingestion",
            "Increased waist measurement with the habit of smoking a lot",
            "Intake of saturated fat and increased body fat",
            "Irisina",
            "Lower Use of Glucose after Carbohydrate Ingestion",
            "Lower Weight Gain on High Fat Diets",
            "Obesity (monogenic)",
            "Obesity in Adolescents",
            "Preference for bitter foods",
            "Preference for fatty foods",
            "Preference for sweet foods",
            "Quantitative Body Mass Index (BMI)",
            "Reduction of body fat with intervention of polyphenols",
            "Slimming with Restricted Carbohydrates Intake",
            "Slimness",
            "Trend of Higher Protein Consumption",
            "Trend of Monounsaturated Fat Intake and Weight Gain",
            "Trend of Polyunsaturated Fat Intake and Weight Gain",
            "Trend towards Higher Carbohydrate Consumption",
            "Visceral Fat Accumulation",
            "Waist Measure",
            "Waist Measurement (in Women)",
            "Weight Loss on Fat Reduction Diets",
            "Weight Loss with the Consumption of Complex Carbohydrates",
            "Weight Management",
            "Weight gain with exercise",
            "Weight loss and abdominal fat loss in caloric restriction",
            "Weight loss with more protein than carbohydrate intake"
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
