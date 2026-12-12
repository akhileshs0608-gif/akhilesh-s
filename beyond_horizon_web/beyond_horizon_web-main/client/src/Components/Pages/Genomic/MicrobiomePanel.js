import React from 'react'

export default function MicrobiomePanel() {
    const healthData = [
        {
          category: "General",
          conditions: [
            "Aestuariispira",
            "Bacteroides_nordii",
            "Deltaproteobacteria",
            "EscherichiaShigella",
            "Klebsiella",
            "Klebsiella_variicola",
            "Lactivibrio",
            "Murimonas",
            "Paenibacillus",
            "Pelotomaculum",
            "Peptoniphilaceae",
            "Peptoniphilus"
          ]
        },
        {
          category: "Microbiome",
          conditions: [
            "Abiotrophy",
            "Acidaminococcaceae",
            "Acidaminococcus",
            "Acinetobacter",
            "Actinobacteria",
            "Actinobacteriaphylum",
            "Aestuariispira insulae",
            "Aggregatibacter",
            "Aggregatibacter actinomycetemcomitans",
            "Akkermansia",
            "Alistipes shahii",
            "Anaerofilum",
            "Anaerotruncus",
            "Anaerotruncus colihominis",
            "Anaerotypes",
            "Atopobium",
            "Bacilli",
            "Bacteroidales",
            "Bacteroides",
            "Bacteroides caccae",
            "Bacteroides dorei",
            "Bacteroides thetaiotamicron",
            "Bacteroidetes",
            "Barnesiellaceae",
            "Bifidobacterium",
            "Bifidobacterium angulatum",
            "Bifidobacterium catenulatum",
            "Blautia",
            "Blautia coccoides",
            "Blautia_glucerasea",
            "Blautia_stercoris",
            "Blautiagenus",
            "Burkholderiales",
            "Butyricicoccus Pullicaecorum",
            "Butyricimonas",
            "Butyricimonas paravirosa",
            "Butyricoccus",
            "Carnobacteriaceae",
            "Choriobacteriaceae",
            "Clostridium",
            "Clostridium IV",
            "Clostridium celerecrescens",
            "Clostridium difficile",
            "Clostridium xylanovorans",
            "Clostridium_cellulolyticum",
            "Clostridium_propionicum",
            "Coprococcus",
            "Coprococcus eats",
            "Corynebacterium Jeikeium",
            "Cyanobacteria",
            "Desulfovibrio",
            "Dialister",
            "Dialister invisus",
            "Dorea",
            "Eggerthella",
            "Eggerthella sinensis",
            "Enterobacteriaceae",
            "Erysipelothrix",
            "Erysipelotrichaceae family; Erysipelotrichales order; Erysipelotrichia class",
            "Erysipelotrichales",
            "Erysipelotrichia class, Erysipelotrichales order, Erysipelotrichaceae family",
            "Eubacterium",
            "Eubacterium Eligens",
            "Eubacterium ruminantium",
            "Euryarchaeota",
            "Faecalibacterium",
            "Faecalibacterium prausnitzii",
            "Firmicuts",
            "Fusobacterium",
            "Gammaproteobacteria",
            "Gordonibacter",
            "Gordonibacter pamelaeae",
            "Holdemania",
            "Klebsiella variicola",
            "Lachnobacterium",
            "Lachnospira",
            "Lachnospiraceae bacterium 1 1 57FAA",
            "Lachnospiraceae noname",
            "Lactivibrio alcoholicus",
            "Lactobacillales",
            "Lactobacillalesorder",
            "Lactobacillus",
            "Lactobacillus acidophilus",
            "Lactococcus lactis",
            "Lenta",
            "Lentisphaerae",
            "Leuconostoc",
            "Listipes",
            "Marinilabiliaceae",
            "Megamonas",
            "Megamonas rupelensis",
            "Methanobacteriaceae",
            "Methanobrevibacter",
            "Micrococcaceae",
            "Mogibacterium",
            "Murimonas intestini",
            "Negatives",
            "Oscillating",
            "Oscillibacter",
            "Peptoniphilus Asaccharolyticus",
            "Peptostreptococcaceae",
            "Phascolarctobacterium",
            "Phylum Proteobacteria",
            "Porphyromonadaceae",
            "Prevotelella",
            "Prevotella bivia",
            "Pseudobutyrivibrio",
            "Rhizobiales",
            "Rikenellaceae",
            "Rosebury",
            "Ruminococcus",
            "Ruminococcus flavefaciens",
            "Ruminococcus gnavus",
            "Ruminococcus obeum",
            "S_Clostridium_citroniae.chr1",
            "S_Clostridium_hathewayi.chr12",
            "S_Clostridium_innocuum.chr12",
            "S_Clostridium_symbiosum.chr13",
            "S_Lactococcus_phage_P680.chr11",
            "S_Streptococcus_mutans.chr2",
            "Selenomonadals",
            "Slackia",
            "Sporacetigenium",
            "Streptococcaceae",
            "Streptococcus",
            "Sutterellaceae",
            "Tenericutes",
            "Victivalaceae",
            "Victivallis",
            "Victivallis vadensis",
            "Weissella",
            "Xylanisolven Bacteroides"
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
