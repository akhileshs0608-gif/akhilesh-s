import React from 'react'

export default function LifeHormonesPanel() {
    const healthData = [
        // Previous data remains the same...
        // Adding the new categories:
      
        {
          category: "Behavioral",
          conditions: [
            "COMT"
          ]
        },
        {
          category: "Hormones",
          conditions: [
            "Oxytocin",
            "Vasopressin (Antidiuretic Hormone - ADH)"
          ]
        },
        {
          category: "Neurological",
          conditions: [
            "Dopamine Receptors",
            "Dopamine Synthesis",
            "Dopamine degradation",
            "Serotonin Receptors",
            "Serotonin Synthesis",
            "Serotonin degradation"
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
