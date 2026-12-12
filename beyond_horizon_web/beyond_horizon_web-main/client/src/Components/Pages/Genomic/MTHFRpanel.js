import React from 'react'

export default function MTHFRpanel() {
    const healthData = [
        {
          category: "MTHFR",
          conditions: [
            "MTHFR rs1801131",
            "MTHFR rs1801133",
          ]
        },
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
