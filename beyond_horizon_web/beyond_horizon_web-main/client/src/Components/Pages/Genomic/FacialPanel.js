import React from 'react'

export default function FacialPanel() {
    const healthData = [
        {
          category: "Facial Aging and Skin Conditions",
          conditions: [
            "Facial Harmonization",
            "Collagen Degradation",
            "Eyelid Sagging",
            "Neck Sagging",
            "Nasogenian Line (Nasolabial Groove)",
            "Periocular Lines",
            "Perioral Lines",
            "Puppet Line",
            "Forehead Wrinkles",
            "Expression Marks (Glabela)",
            "Dark Circles",
            "Jowl",
            "Volume Loss and Facial Contour",
            "Downturned Mouth Corners",
            "Permanent Static Wrinkles",
            "Nasal Wrinkles",
            "Chin Wrinkles",
            "Gravitational Wrinkles",
            "Collagen Synthesis",
            "Hydration Capacity",
            "Eyelid Bags",
            "Skin Elasticity"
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
