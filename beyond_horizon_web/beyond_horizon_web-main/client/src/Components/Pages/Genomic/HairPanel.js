import React from 'react'

export default function HairPanel() {
    const healthData = [
        {
          category: "Nutrients",
          conditions: [
            "Omega 3",
            "Omega 6"
          ]
        },
        {
          category: "Hair loss",
          conditions: [
            "Loss of hair",
            "Frontal fibrous alopecia",
            "Congenital Universal Alopecia",
            "Baldness (Androgenetic Alopecia)",
            "Alopecia Areata",
            "Women Baldness",
            "Male Baldness",
            "Calvície Feminina"
          ]
        },
        {
          category: "Hair Features",
          conditions: [
            "Curly hair",
            "Thicker hair",
            "Straighter hair",
            "Red hair",
            "White Hair (Earlier Appearance)",
            "Pseudofoliculite"
          ]
        },
        {
          category: "Structure",
          conditions: [
            "Collagen Degradation",
            "Collagen Synthesis",
            "Ceramides"
          ]
        },
        {
          category: "Oxidative Stress",
          conditions: [
            "Oxidative stress",
            "Antioxidant Capacity of the Skin"
          ]
        },
        {
          category: "Factors of Influence",
          conditions: [
            "Stress",
            "Anxiety",
            "Sleep disorder"
          ]
        },
        {
          category: "Vitamins",
          conditions: [
            "Vitamin B7 (Biotin)",
            "Vitamin A",
            "Vitamin E",
            "Vitamin B6",
            "Vitamin C"
          ]
        },
        {
          category: "Minerals",
          conditions: [
            "Copper",
            "Zinc",
            "Chrome"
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
