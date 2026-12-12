import React from 'react'

export default function InflamationPanel() {
    const healthData = [
        {
          category: "Joints",
          conditions: [
            "Arthrosis of the Knee",
            "Osteoarthritis",
            "Rheumatoid Arthritis",
            "Hip Osteoarthritis"
          ]
        },
        {
          category: "Intestinal Inflammations",
          conditions: [
            "Crohn's Disease",
            "Inflammatory Bowel Disease (IBD)",
            "Ulcerative Colitis",
            "Leaky Bowel Syndrome",
            "Gluten Intolerance",
            "Lactose Intolerance"
          ]
        },
        {
          category: "Respiratory",
          conditions: [
            "Asthma",
            "Rhinosinusitis",
            "Chronic Obstructive Pulmonary Disease"
          ]
        },
        {
          category: "Skin Inflammations",
          conditions: [
            "Rosacea",
            "Atopic Dermatitis",
            "Contact Dermatitis"
          ]
        },
        {
          category: "Brain Inflammation",
          conditions: [
            "Parkinson's Disease",
            "Alzheimer's Disease",
            "Depression"
          ]
        },
        {
          category: "Autoinflammatory Diseases",
          conditions: [
            "Blau's Syndrome",
            "Family Periodic Fever",
            "Family Mediterranean Fever",
            "Familial Cold Autoinflammatory Syndrome (FCAS)",
            "Behcet's Disease"
          ]
        },
        {
          category: "Inflammatory Markers",
          conditions: [
            "C-Reactive Protein"
          ]
        },
        {
          category: "Pro-Inflammatory Cytokines",
          conditions: [
            "IL-1", "IL-1A", "IL-1B", "IL-1R", "IL-1R2", 
            "IL-2", "IL-2RA", "IL-2RB", "IL-2RG", 
            "IL-6", "IL-6R", "IL-7", "IL-8", "IL-12", 
            "IL-17", "IL-17A", "IL-18", "TNF-A"
          ]
        },
        {
          category: "Anti-Inflammatory Cytokines",
          conditions: [
            "IL-1", "IL-4", "IL-6", "IL-10", "IL-11", 
            "IL-13", "IL-19", "IL-35", "TNF-B", 
            "IFN-A", "IFN-G", "TGF-B", "MIP2"
          ]
        },
        {
          category: "Chemokines",
          conditions: [
            "CCL2", "CCL3", "CCL5", "CCL7", "CCL8", 
            "CCL11", "CCL13", "CCL17", "CCL19", 
            "CCL22", "CCL25", "CCL27", "CCR1", 
            "CCR2", "CCR3", "CCR5", "CXCR3", 
            "CXCR1", "MIP1A", "MIP1B", "MCP1"
          ]
        },
        {
          category: "Hormones and Autoimmune",
          conditions: [
            "Testosterone", 
            "Estradiol", 
            "Hypothyroidism", 
            "Cortisol Level"
          ]
        },
        {
          category: "Others",
          conditions: [
            "Rheumatic Fever"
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
