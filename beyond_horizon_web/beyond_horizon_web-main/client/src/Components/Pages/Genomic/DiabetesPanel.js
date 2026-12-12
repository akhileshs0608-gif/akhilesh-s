import React from 'react'

export default function DiabetesPanel() {
    const healthData = [
        {
          category: "Metabolic Factors",
          conditions: [
            "Waist Measure",
            "Obesity in Adolescents",
            "Obesity",
            "Glycation",
            "Uric Acid (Concentration)",
            "Hypertension (High Blood Pressure)",
            "Adiponectin Levels",
            "C-Reactive Protein",
            "Polycystic Ovary Syndrome",
            "Fasting Glucose Level Increase",
            "Less Use of Glucose After Intake of Carbohydrates",
            "Quantitative Body Mass Index",
            "Decline of NAD",
            "Noradrenaline",
            "Leptin",
            "Resistin",
            "PI3K",
            "AKT",
            "PTEN",
            "P70S6K",
            "GSK3",
            "INSR",
            "Wolfram Syndrome 1",
            "Obesity in Type 2 Diabetes Patients"
          ]
        },
        {
          category: "Cellular Reactions",
          conditions: [
            "ENPP1",
            "IRS-1",
            "GLUT4",
            "CAPN10"
          ]
        },
        {
          category: "Lipid Profile",
          conditions: [
            "HDL Cholesterol Level",
            "Cholesterol Level (LDL)",
            "Triglycerides",
            "Dyslipidemia"
          ]
        },
        {
          category: "Diabetes",
          conditions: [
            "Type 1 Diabetes",
            "Type 2 Diabetes",
            "Early Type 2 Diabetes",
            "Insulin Resistance",
            "Circulating Glycated Hemoglobin (HbA1c)",
            "Impairment of β Cell Function"
          ]
        },
        {
          category: "Diabetes Complications",
          conditions: [
            "Diabetic Neuropathy",
            "Risk of Amputation in Case of Diabetic Foot Ulcer",
            "Diabetic Retinopathy",
            "Increased Risk of Alzheimer's in Diabetics (T2)",
            "Diabetic Heart Disease Ischemic"
          ]
        },
        {
          category: "Insulin Regulation",
          conditions: [
            "Hyperinsulinemia",
            "Higher Insulin Fasting",
            "Hyperinsulinemic Hypoglycemia of Childhood (HHI)",
            "Greater Insulin Sensitivity with Physical Exercise",
            "Insulinogenic Index",
            "Insulin Sensitivity",
            "Lower Insulin Secretion",
            "Improved Insulin Resistance in Diets with More Protein"
          ]
        },
        {
          category: "Diabetes Pharmacogenetics",
          conditions: [
            "Response to Metformin",
            "Weight Reduction in Liraglutide Treatment",
            "GLP-1",
            "DPP-4"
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
