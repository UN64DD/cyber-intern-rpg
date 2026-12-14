export const PASSWORDS = [
  { id: 'p1', value: 'P@ssw0rd!', strong: false, why: 'Common pattern and symbol swap; easy to guess.' },
  { id: 'p2', value: 'N0rthG@te!2026#Vault', strong: true, why: 'Long passphrase with mixed characters and no common word pattern.' },
  { id: 'p3', value: 'emily1998', strong: false, why: 'Name + year is personal and guessable.' },
  { id: 'p4', value: 'correct-horse-battery-staple-7', strong: true, why: 'Long passphrase is hard to brute force and easy to remember.' }
]

export const NETWORK_LOGS = [
  { id: 'n1', text: '10:02 ALLOW DNS 10.0.0.15 -> 10.0.0.2 query northgate-sec.example', suspicious: false, why: 'Normal internal DNS query.' },
  { id: 'n2', text: '10:05 FAILED LOGIN user=intern from 203.0.113.44 (6 attempts)', suspicious: true, why: 'Repeated failed logins from an external IP indicate brute force.' },
  { id: 'n3', text: '10:06 ALLOW HTTPS 10.0.0.22 -> updates.northgate-sec.example', suspicious: false, why: 'Expected update traffic to company domain.' },
  { id: 'n4', text: '10:09 ALERT DATA OUT 10.0.0.15 -> 198.51.100.77 500MB', suspicious: true, why: 'Large outbound transfer to unknown external host is suspicious.' }
]

export const INCIDENT_CHOICES = [
  { id: 'i1', prompt: 'A workstation reports ransomware. What first?', options: [
    { id: 'a', text: 'Disconnect the affected machine from the network', correct: true, why: 'Containment limits spread.' },
    { id: 'b', text: 'Email everyone to ignore it', correct: false, why: 'Delays containment and warns attacker.' },
    { id: 'c', text: 'Pay the ransom immediately', correct: false, why: 'No guarantee and encourages attackers.' }
  ]},
  { id: 'i2', prompt: 'After isolating, what next?', options: [
    { id: 'a', text: 'Delete logs to save space', correct: false, why: 'Logs are evidence.' },
    { id: 'b', text: 'Preserve evidence and notify the security lead', correct: true, why: 'Escalation and evidence preservation are key.' },
    { id: 'c', text: 'Plug it back in to test', correct: false, why: 'Risks reinfection/spread.' }
  ]},
  { id: 'i3', prompt: 'User asks for update. Best response?', options: [
    { id: 'a', text: 'Share details in public chat', correct: false, why: 'Sensitive incident info should be controlled.' },
    { id: 'b', text: 'Use approved incident channel and follow IR plan', correct: true, why: 'Communicate through proper channel.' },
    { id: 'c', text: 'Post passwords so IT can help', correct: false, why: 'Never share credentials.' }
  ]}
]

export const FINAL_EXAM = [
  { id: 'f1', prompt: 'An email from payro11@northgate-sec.example asks for gift cards urgently. Action?', options: [
    { id:'a', text:'Report as phishing/impersonation', correct:true, why:'Misspelled internal-looking domain and urgency/gift cards are red flags.'},
    { id:'b', text:'Buy the cards quickly', correct:false, why:'Urgency is a social-engineering tactic.'}
  ]},
  { id: 'f2', prompt: 'Which password is safest?', options: [
    { id:'a', text:'Summer2024!', correct:false, why:'Predictable seasonal pattern.'},
    { id:'b', text:'river-lamp-battery-forest-29', correct:true, why:'Long passphrase is strongest.'}
  ]},
  { id: 'f3', prompt: 'You see 500MB outbound to unknown IP at 2am. First step?', options: [
    { id:'a', text:'Investigate/contain and escalate per IR process', correct:true, why:'Possible exfiltration; follow incident response.'},
    { id:'b', text:'Ignore it until morning', correct:false, why:'Delays response to active threat.'}
  ]}
]
