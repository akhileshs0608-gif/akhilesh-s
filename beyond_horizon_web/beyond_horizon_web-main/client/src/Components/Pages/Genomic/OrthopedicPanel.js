import React from 'react'

export default function OrthopedicPanel() {
    const healthData = [
        {
          category: 'Cancer',
          conditions: [
            'Cervical Neoplasm',
            'Osteosarcoma',
            'Tumor Necrosis Factor Alpha',
            'Tumor calcinosis'
          ]
        },
        {
          category: 'Dentistry',
          conditions: [
            'Bone resorption for prosthesis implants',
            'Effectiveness in response to bisphosphonates'
          ]
        },
        {
          category: 'Digestive system',
          conditions: [
            'Peroxisomal Enzyme Deficiency'
          ]
        },
        {
          category: 'Drug Reactions',
          conditions: [
            'Better Response to Methotrexate'
          ]
        },
        {
          category: 'Genetic diseases',
          conditions: [
            'Blau\'s Syndrome',
            'Hereditary angioedema',
            'Hypohydrotic Ectodermal Dysplasia',
            'Mucolipidosis Type 4 (Gangliosidosis)',
            'Seckel\'s Syndrome',
            'Weaver syndrome'
          ]
        },
        {
          category: 'Hematologic system',
          conditions: [
            'Neuroferritinopathy'
          ]
        },
        {
          category: 'Hereditary diseases',
          conditions: [
            'Pompe disease'
          ]
        },
        {
          category: 'Hormone',
          conditions: [
            'Acromegaly',
            'Growth Hormone (GH) Deficiency'
          ]
        },
        {
          category: 'Hormones',
          conditions: [
            'Estradiol',
            'Growth Hormone Response',
            'Testosterone'
          ]
        },
        {
          category: 'Immune system',
          conditions: [
            'Ankylosing spondylitis',
            'Lupus',
            'Lymphedema',
            'Psoriatic arthritis'
          ]
        },
        {
          category: 'Inflammations',
          conditions: [
            'Arthrosis of the Knee',
            'Presence of the HLA-B27 Allele',
            'Sciatica',
            'Yao\'s Syndrome'
          ]
        },
        {
          category: 'Injuries',
          conditions: [
            'Fractures',
            'Hip dislocation',
            'Meniscus Injury',
            'Probability of Muscle Injuries',
            'Read - Repetitive strain injury',
            'Shoulder Shift',
            'Sports-Related Musculoskeletal Injuries'
          ]
        },
        {
          category: 'Metabolic',
          conditions: [
            'Mitochondrial Complex Deficiency 1'
          ]
        },
        {
          category: 'Metabolic disorders',
          conditions: [
            'Adenosine Monophosphate Deaminase Deficiency',
            'Homocystinuria',
            'Myoadenylate Deaminase Deficiency'
          ]
        },
        {
          category: 'Muscular system',
          conditions: [
            'Calf muscle hypertrophy',
            'Diastrophic Dysplasia',
            'Dissegmental Dysplasia',
            'Dystonia',
            'Emery-Dreifuss Muscular Dystrophy',
            'Gait Instability',
            'Hand Grip Strength',
            'Hemiplegia',
            'Knee strength',
            'Leigh\'s Syndrome',
            'Ligament Strength',
            'Malignant Hyperthermia',
            'McArdle\'s disease',
            'Melas Syndrome',
            'Muscle Damage Protection',
            'Muscle Hypotonia',
            'Muscle cramps',
            'Muscle stiffness',
            'Muscle strength',
            'Muscular Dystrophy - Congenital Dystroglycanopathy',
            'Myasthenia Grave',
            'Myochemy',
            'Myotonic dystrophy',
            'Nemaline myopathy',
            'Phosphoglycerate mutase deficiency myopathy',
            'Progressive Muscle Atrophy',
            'Progressive Muscular Dystrophy (juvenile)',
            'Pseudorheumatoid Dysplasia',
            'Refsum Disease',
            'Rhabdomyolysis',
            'Rotator Cuff Tendinitis (Tennis Shoulder)',
            'Spinal Muscular Atrophy',
            'Tendon reflex',
            'Vestibular Dysfunction',
            'Von Eulenburg Congenital Paramyotonia',
            'Waist Muscular Dystrophy',
            'X-linked Ectodermal Dysplasia'
          ]
        },
        {
          category: 'Neurodegenerative diseases',
          conditions: [
            'Motor Neuropathy',
            'Peripheral neuropathy',
            'Progressive Supranuclear Palsy'
          ]
        },
        {
          category: 'Neurological',
          conditions: [
            'GLUT1 Deficiency Syndrome'
          ]
        },
        {
          category: 'Pains',
          conditions: [
            'Back pains',
            'Lumbar Disc Disease',
            'Pain Sensitivity'
          ]
        },
        {
          category: 'Pediatric',
          conditions: [
            'Spina bifida'
          ]
        },
        {
          category: 'Personal characteristics',
          conditions: [
            'Antley-Bixley Syndrome with Genital Anomaly',
            'Chondrodysplasia punctate rhizomelic',
            'Height',
            'Spondyloepiphyseal Dysplasia'
          ]
        },
        {
          category: 'Skeletal system (bones)',
          conditions: [
            'Atelosteogenesis',
            'Bone mineral density',
            'Carpal tunnel syndrome',
            'Contracture of lower limb joints',
            'Degenerative Lumbar Disc Disease',
            'Disc herniation',
            'Dupuytren\'s Contracture',
            'Femoral Head Avascular Necrosis',
            'Hip Osteoarthritis',
            'Intervertebral Disc Disease',
            'Lyme Disease (Borreliosis)',
            'Musculoskeletal Pain',
            'Osteoarthritis',
            'Osteogenesis Imperfecta',
            'Osteopenia',
            'Osteopetrosis',
            'Osteophytosis',
            'Osteoporosis',
            'Rheumatoid arthritis',
            'Risk of amputation in case of diabetic foot ulcer',
            'Scoliosis',
            'Skeletal Dysplasia',
            'Ulnar Deviation'
          ]
        },
        {
          category: 'Sports',
          conditions: [
            'Elbow flexion contracture',
            'Knee flexion contracture',
            'Tendon strength'
          ]
        },
        {
          category: 'Vision (Ophthalmology)',
          conditions: [
            'Knobloch Syndrome',
            'Leber\'s Hereditary Optical Neuropathy (LHON)',
            'Oculomotor apraxia'
          ]
        }
      ];
      
  return (
    <div className="table-wrapper">
            <table>
                <thead className=' table-head '>
                    <tr>
                        <th className='text-white'>Categories</th>
                        <th className='text-white'>Conditions Observed</th>
                    </tr>
                </thead>
                <tbody className='table-body '>
                    {healthData.map((item, index) => (
                        <tr key={index}>
                            <td>{item.category}</td>
                            <td>
                                <ul>
                                    {item.conditions.map((condition, idx) => (
                                        <li key={idx} className='b'>{condition}</li>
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
