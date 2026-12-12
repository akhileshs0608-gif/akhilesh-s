import React from 'react'

export default function SusceptibilityPanel() {
    const healthData = [
      
        {
          category: "Amino acids",
          conditions: [
            "N-acetylcysteine"
          ]
        },
        {
          category: "Cardiovascular",
          conditions: [
            "Long QT Syndrome",
            "Romano-Ward Syndrome",
            "Venous Thromboembolism (VTE)"
          ]
        },
        {
          category: "Coronavirus (COVID-19)",
          conditions: [
            "COVID-19-induced respiratory failure",
            "Coronavirus 2019 (COVID-19)",
            "Covid-19 protection",
            "Cytokine Storm",
            "Increased Risk of Intensive Care with Covid-19",
            "Risk of severe COVID-19"
          ]
        },
        {
          category: "Cytokine Storm",
          conditions: [
            "CCL2 (MCP-1)",
            "CXCL10",
            "CXCR2",
            "IL-1",
            "IL-10",
            "IL-10RB",
            "IL-17",
            "IL-1B",
            "IL-6",
            "IL-8 (CXCL8)",
            "MCP1",
            "MEFV",
            "TGF-B",
            "TNFRSF1B",
            "VEGF"
          ]
        },
        {
          category: "Genes",
          conditions: [
            "IFN-A",
            "IL-1R",
            "IL-8"
          ]
        },
        {
          category: "Hematologic system",
          conditions: [
            "Alpha-Defensins Levels",
            "Thrombocytopenia"
          ]
        },
        {
          category: "Immune system",
          conditions: [
            "CCL-3",
            "CCL-5",
            "IFN-γ (Interferon-Gamma)",
            "IFNAR1",
            "IFNAR2",
            "IL-12RB1"
          ]
        },
        {
          category: "Need for Nutrients",
          conditions: [
            "Lycopene",
            "Magnesium",
            "Quercetin",
            "Selenium",
            "Zinc"
          ]
        },
        {
          category: "Respiratory system",
          conditions: [
            "Avian Influenza (H7N9)",
            "Flu (Influenza)",
            "H1N1 flu",
            "H3N2 - Variant of Influenza A",
            "Influenza B",
            "Pneumonia from H1N1",
            "Poor Prognoses in Respiratory Disease",
            "Pulmonary Sepsis",
            "Pulmonary fibrosis",
            "Respiratory Syncytial Virus (RSV)",
            "SARS Pneumonia",
            "Severe Acute Respiratory Syndrome",
            "Tuberculosis"
          ]
        },
        {
          category: "Vitamins",
          conditions: [
            "Vitamin A",
            "Vitamin B1 (Thiamine)",
            "Vitamin B12",
            "Vitamin B6",
            "Vitamin B9 (Folic Acid)",
            "Vitamin C",
            "Vitamin D",
            "Vitamin E"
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
