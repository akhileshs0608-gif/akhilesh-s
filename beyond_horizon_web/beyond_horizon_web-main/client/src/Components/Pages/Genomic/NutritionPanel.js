import React from 'react'

export default function NutritionPanel() {
    const healthData = [
        {
          category: "Need for Nutrients and Metabolism",
          conditions: [
            "Choline",
            "Benefit of Turmeric (Curcumin)",
            "Vitamin A",
            "Vitamin B1 (Thiamine)",
            "B12 vitamin",
            "Absorption of Vitamin B12 (FUT2)",
            "Vitamin B2",
            "Vitamin B3 (Niacin)",
            "Vitamin B5 (Pantothenic Acid)",
            "Vitamin B6",
            "Vitamin B7 (Biotin)",
            "Vitamin C",
            "Vitamin D",
            "Vitamin E",
            "Vitamin K",
            "Benefit of Zeaxanthin",
            "Omega 3",
            "Omega 6",
            "Omega 9",
            "Benefit of Betaine",
            "Benefit of Bromelain",
            "Calcium",
            "Copper",
            "Coenzyme Q10",
            "Iron",
            "Phosphorus",
            "Selenium",
            "Folate",
            "Potassium",
            "Deficiency in Fat Metabolism",
            "Micronutrient Metabolism",
            "Metabolism of Xenobiotics (including caffeine and P-450)",
            "Caffeine Metabolization",
            "Benefit of Probiotics",
            "Lower LDL in Diets Low in Unsaturated Fats",
            "Iodine",
            "Benefit of Melatonin"
          ]
        },
        {
          category: "Body composition",
          conditions: [
            "Tendency to Depression",
            "Slimming with more protein intake than carbohydrates",
            "Weight Loss with Carbohydrate Restriction",
            "Weight Loss with Calorie Restriction",
            "Slimming with more fiber intake",
            "Difficulty in Maintaining Weight",
            "Thinning with the consumption of complex carbohydrates",
            "Slimming with Fat Reduction",
            "Preference for bitter foods",
            "Preference for sweet foods",
            "Preference for fatty foods",
            "Tendency to Obesity",
            "Tendency to Obesity (monogenic)",
            "Mitochondrial Energy Production",
            "Tendency to Anxiety",
            "Weight gain with saturated fat intake"
          ]
        },
        {
          category: "Physical activity",
          conditions: [
            "Physical Resistance",
            "Tendency to Fractures",
            "Aerobic Capacity",
            "Muscle Strength",
            "Muscle Mass Gain",
            "Runner with more endurance than speed",
            "Pain Tolerance",
            "Improved insulin sensitivity with exercise"
          ]
        },
        {
          category: "Imbalances and Deficiencies",
          conditions: [
            "Deficiency in the Conversion of T4 to T3",
            "Methylenetetrahydrofolate reductase (MTHFR) deficiency",
            "L-ferritin Deficiency",
            "Tendency to Hyperphagia",
            "Collagen Degradation",
            "Low Ferritin in Men",
            "Low Ferritin in Women",
            "Frutosemia",
            "Galactosemia",
            "Insomnia with Caffeine",
            "Sodium reduction to control hypertension",
            "Homocysteine Accumulation",
            "Platelet Glycoprotein Deficiency IV",
            "ALDH2 Deficiency",
            "Elastin Deficiency",
            "Cholesterol Level (LDL)",
            "Mevalonate Kinase Deficiency (MKD)",
            "Glucose-6-Phosphate Dehydrogenase Deficiency (G6PD)",
            "Growth Hormone Deficiency (GH)",
            "Cholesterol Level (HDL)",
            "Tendency to Hypertriglyceridemia",
            "Response to Antidepressants",
            "Autophagy"
          ]
        },
        {
          category: "Intolerances and Dysfunctions",
          conditions: [
            "Hypercholesterolemia (Type B)",
            "Hereditary Familial Hypercholesterolemia",
            "Hyperparathyroidism",
            "Hypothyroidism (Goiter)",
            "Type 1 Diabetes",
            "Type 2 Diabetes",
            "Early Type 2 Diabetes",
            "Lower Bone Mineral Density",
            "Cow's Milk Allergy",
            "Allergy to Egg White",
            "Ulcerative Colitis",
            "Stroke",
            "Acute Myocardial Infarction",
            "Acute Myocardial Infarction (early)",
            "Cardiac Insufficiency",
            "Anorexia Nervosa",
            "Lactose Intolerance",
            "Gluten Intolerance",
            "Colorectal Neoplasia (Meat Consumption)",
            "Irritable Bowel Syndrome",
            "Metabolic Syndrome",
            "Gestational Diabetes",
            "Crohn's Disease",
            "Gastroesophageal Reflux Disease (GERD)",
            "Inflammatory Bowel Disease (IBD)",
            "Chronic Kidney Disease (CKD)",
            "Autoimmune Thyroid Disease (DTA)",
            "Cystic Fibrosis (CF)",
            "Hemochromatosis",
            "Histamine Intolerance",
            "Allergy to Nuts",
            "Glutaric Aciduria Type I (AG1)",
            "Renal Tubular Acidosis (ATR)",
            "Abetalipoproteinemia (Bassen-Kornzweig syndrome)",
            "Reduction in Factor XII Activity (Coagulation)",
            "Attention Deficit Disorder with Food Dyes",
            "Non-Alcoholic Liver Steatosis",
            "Alzheimer's Disease",
            "Parkinson's Disease",
            "Ankylosing Spondylitis",
            "Peanut Allergy",
            "Alcohol Intolerance",
            "Glutamate Intolerance",
            "Mercury Intolerance",
            "Breast Neoplasm",
            "Prostate Neoplasm",
            "Lung Neoplasm"
          ]
        },
        {
          category: "Inflammation and Oxidative Stress",
          conditions: [
            "Need for Detoxification",
            "Tendency to Oxidative Stress",
            "IL-10",
            "IL-1β",
            "IL-6",
            "IL-8",
            "IFN-γ",
            "TNF"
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
