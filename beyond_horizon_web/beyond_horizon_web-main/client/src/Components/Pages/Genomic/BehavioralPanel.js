import React from 'react'

export default function BehavioralPanel() {
    const healthData = [
        {
          category: "Professional",
          conditions: [
            "Openness to New Experiences",
            "Openness to new experiences (Feelings, Actions and Ideas)",
            "Increased Environmental Sensitivity",
            "Self confidence",
            "Ability to Solve Problems",
            "Challenging behavior",
            "Obsessive behavior",
            "Creativity",
            "Distrust",
            "Disinhibition",
            "Manual dexterity",
            "Difficulties in Dealing with Criticism",
            "Ability to Accept Criticism",
            "Cognitive Empathy",
            "Entrepreneurship",
            "Stress",
            "Extroversion",
            "Leadership gene",
            "Cognitive skills, attention and memory",
            "Mathematics Skill",
            "Impulsivity",
            "Intelligence - IQ",
            "Greater learning from mistakes",
            "Memory (long term, logic)",
            "Opportunism",
            "Perfectionism",
            "Willingness to avoid mistakes (worse red)",
            "Resilience",
            "Optimism Trend",
            "Decision making with greater risk",
            "Statistical Association with Vehicle Accidents",
            "Adaptive Capacity",
            "Self-discipline at work",
            "Cognitive Flexibility",
            "Organization",
            "Concern for Details"
          ]
        },
        {
          category: "Neurological Conditions",
          conditions: [
            "Morning Chronotype",
            "Night chronotype",
            "Dyslexia",
            "Sleep disorder",
            "Motion sickness",
            "Hyperactivity",
            "Early Wake Up Time",
            "Time to sleep later",
            "Insomnia",
            "Longer Sleep Duration (Greater Need)",
            "Greater Stimulus with Caffeine",
            "Increased Probability of Fatigue",
            "Memory",
            "Memory (traumatic)",
            "Memory (verbal)",
            "Visuospatial Working Memory",
            "Episodic memory",
            "Less Need for Sleep Hours",
            "Oxytocin",
            "Tendency to sleep late",
            "Type A Personality",
            "Type D Personality"
          ]
        },
        {
          category: "Neurotransmitters",
          conditions: [
            "Dopamine conversion",
            "Dopamine Synthesis",
            "Dopamine receptors",
            "Dopamine degradation",
            "Dopamine transporters",
            "Serotonin degradation",
            "Serotonin receptors",
            "Serotonin Synthesis",
            "Serotonin Transporters"
          ]
        },
        {
          category: "Behavioral Conditions",
          conditions: [
            "Pleasantness (Acceptability) in Men",
            "Pleasantness (Acceptability) in Women",
            "Happiness",
            "Musical Aptitude",
            "Lack of sensitivity to children",
            "Prosocial behavior",
            "Dance",
            "Empathy",
            "Fear of Uncertainties",
            "Lesser Sexual Desire (Female)",
            "Loneliness",
            "Shame",
            "Exploratory Behavior (Novelty Search)",
            "Migratory behavior",
            "Generosity",
            "Fears",
            "Sociability",
            "Trend of Physical Activity Practice at Leisure",
            "Introversion"
          ]
        },
        {
          category: "Psychiatric Conditions",
          conditions: [
            "Anorexia Nervosa",
            "Cataplexy and Narcolepsy (sleep)",
            "Depression",
            "Late dyskinesia",
            "Epilepsy",
            "Schizophrenia",
            "Risk of Depression with Parental Divorce",
            "Suicidal tendencies and thoughts",
            "Attention Deficit",
            "Anxiety"
          ]
        },
        {
          category: "Psychiatric Syndromes",
          conditions: [
            "Brunner Syndrome",
            "Panic Syndrome",
            "Tourette's Syndrome"
          ]
        },
        {
          category: "Personality Traits",
          conditions: [
            "Personality Trait: Extraversion",
            "Personality Trait: Positive Emotions",
            "Personality Traits: Hostility, Impulsiveness, Anxiety",
            "Personality Trait: Assertiveness",
            "Personality Trait: Conscientiousness",
            "Personality Trait: Openness, Altruism, Confidence, and Modesty"
          ]
        },
        {
          category: "Adictions",
          conditions: [
            "Addition to Heroin",
            "Addition to Tobacco",
            "Alcoholism",
            "Cocaine addiction",
            "Nicotine Dependence",
            "Symptoms of Withdrawal in Alcoholism",
            "Addiction tendency (gambling, alcohol, smoking)",
            "Alcohol Aversion"
          ]
        },
        {
          category: "Emotional",
          conditions: [
            "Emotional Insensitivity",
            "Emotional Insecurity",
            "Emotional Maturity",
            "Emotional Negativity",
            "Emotional Vulnerability",
            "Relationship Difficulty"
          ]
        },
        {
          category: "Conflicts",
          conditions: [
            "Aggressiveness",
            "Aggression with alcohol consumption",
            "Antisocial behavior",
            "Externalizing Behavior",
            "Self-centeredness",
            "Indifference",
            "Neuroticism",
            "Anger",
            "Harshness",
            "Explosive Temperament",
            "Greater Tendency to Lie"
          ]
        },
        {
          category: "Disorders",
          conditions: [
            "Seasonal Affective Disorder (SAD)",
            "Bipolar disorder",
            "Social Anxiety Disorder (Social Phobia)",
            "Binge Eating Disorder",
            "Attention Deficit Hyperactivity Disorder (ADHD)",
            "Mood Disorder",
            "Internalizing Disorder",
            "Obsessive-Compulsive Disorder (OCD)",
            "Oppositional Defiant Disorder (ODD)",
            "Transtorno de Personalidade Borderline"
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
