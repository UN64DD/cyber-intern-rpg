export const CHAPTERS = [
  { id: 1, name: 'First Day', summary: 'Meet the team and learn phishing basics.' },
  { id: 2, name: 'Learning the Ropes', summary: 'Password auditing and security awareness.' },
  { id: 3, name: 'First Investigation', summary: 'Investigate suspicious logs and network activity.' },
  { id: 4, name: 'Security Incident', summary: 'Respond to a simulated incident.' },
  { id: 5, name: 'Internship Evaluation', summary: 'Final assessment and internship rank.' }
]

export const MISSIONS = [
  {
    id: 'm1_phishing',
    title: 'Suspicious Email',
    type: 'main', category: 'tutorial', chapter: 1,
    npc: 'Sarah', location: 'terminal',
    description: 'Examine reported emails and identify phishing indicators.',
    objectives: [
      { id: 'review', text: 'Review the 3 reported emails at the IT terminal' },
      { id: 'report', text: 'Report back to Sarah' }
    ],
    rewards: { xp: 100, credits: 50, skills: { threatDetection: 30, technicalKnowledge: 10 }, items: ['Phishing Badge'] },
    requires: { missions: [], level: 1, skills: {} }
  },
  {
    id: 'm2_passwords',
    title: 'Password Audit',
    type: 'main', category: 'tutorial', chapter: 2,
    npc: 'Daniel', location: 'daniel',
    description: 'Evaluate passwords and explain why weak ones fail.',
    objectives: [
      { id: 'audit', text: 'Audit 4 passwords with Daniel' },
      { id: 'report', text: 'Confirm the audit with Daniel' }
    ],
    rewards: { xp: 150, credits: 75, skills: { technicalKnowledge: 35, problemSolving: 15 }, items: ['Password Checklist'] },
    requires: { missions: ['m1_phishing'], level: 2, skills: {} }
  },
  {
    id: 'm3_network',
    title: 'Network Investigation',
    type: 'main', category: 'main', chapter: 3,
    npc: 'Emily', location: 'emily',
    description: 'Analyze simplified network logs for suspicious activity.',
    objectives: [
      { id: 'analyze', text: 'Analyze network logs with Emily' },
      { id: 'report', text: 'Report your findings to Emily' }
    ],
    rewards: { xp: 200, credits: 100, skills: { networkAnalysis: 40, threatDetection: 15 }, items: ['Network Badge'] },
    requires: { missions: ['m2_passwords'], level: 3, skills: { technicalKnowledge: 20 } }
  },
  {
    id: 'm4_incident',
    title: 'Incident Response',
    type: 'main', category: 'main', chapter: 4,
    npc: 'Sarah', location: 'sarah',
    description: 'Choose the right actions during a simulated security incident.',
    objectives: [
      { id: 'respond', text: 'Handle the simulated incident with Sarah' },
      { id: 'report', text: 'Debrief with Sarah' }
    ],
    rewards: { xp: 300, credits: 150, skills: { problemSolving: 35, threatDetection: 25, networkAnalysis: 15 }, items: ['IR Badge'] },
    requires: { missions: ['m3_network'], level: 4, skills: { threatDetection: 25 } }
  },
  {
    id: 'm5_evaluation',
    title: 'Internship Evaluation',
    type: 'main', category: 'main', chapter: 5,
    npc: 'Sarah', location: 'sarah',
    description: 'Complete a final mixed security assessment.',
    objectives: [
      { id: 'exam', text: 'Complete the final assessment' },
      { id: 'report', text: 'Receive your internship evaluation' }
    ],
    rewards: { xp: 350, credits: 200, skills: { technicalKnowledge: 20, threatDetection: 20, problemSolving: 20, networkAnalysis: 20 }, items: ['Internship Certificate'] },
    requires: { missions: ['m4_incident'], level: 6, skills: { problemSolving: 20 } }
  },
  {
    id: 's_daily_coffee',
    title: 'Security Hygiene',
    type: 'side', category: 'daily', chapter: 2,
    npc: 'Daniel', location: 'coffee',
    description: 'Take a quick break and review a security tip.',
    objectives: [{ id: 'check', text: 'Grab a coffee and read the security tip' }],
    rewards: { xp: 30, credits: 10, skills: { technicalKnowledge: 5 }, items: [] },
    requires: { missions: ['m1_phishing'], level: 2, skills: {} },
    repeatableDaily: true
  },
  {
    id: 's_side_policy',
    title: 'Policy Check',
    type: 'side', category: 'side', chapter: 2,
    npc: 'Emily', location: 'emily',
    description: 'Help Emily verify a policy reminder.',
    objectives: [{ id: 'check', text: 'Answer Emily\'s policy question' }],
    rewards: { xp: 60, credits: 30, skills: { problemSolving: 10, technicalKnowledge: 5 }, items: [] },
    requires: { missions: ['m1_phishing'], level: 2, skills: {} }
  }
]

export function getMissionById(id) {
  return MISSIONS.find((m) => m.id === id) || null
}
