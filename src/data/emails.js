// Fictional mail for the investigation terminal. Every address uses the
// reserved .example TLD, so nothing here can resolve to a real website.

export const EMAILS = [
  {
    id: 'it-password',
    from: 'IT Helpdesk <security@northgate-sec.it-support.example>',
    subject: 'ACTION REQUIRED: Your password expires in 2 hours',
    received: 'Today, 08:14',
    body: [
      'Dear employee,',
      'Our automated audit found that your account password will expire in 2 hours. If it expires, you will lose access to email and the shared drive.',
      'Re-validate your credentials now to keep your account active:',
      'https://northgate-sec.it-support.example/validate',
      'Failure to act will lock your account until IT can reset it manually.',
      'Regards, IT Helpdesk'
    ],
    link: 'https://northgate-sec.it-support.example/validate',
    attachment: null,
    verdict: 'phishing',
    why: 'Real IT notices come from inside the company, and Northgate Secure mail always ends in @northgate-sec.example. This sender puts extra words in front of the company name to look official, and the link goes to that same outside domain. The two-hour deadline is pressure to make you act before you think.',
    clues: [
      'Sender domain is not @northgate-sec.example',
      'Urgent two-hour deadline',
      'Link points to an outside domain',
      'Asks you to re-validate your credentials'
    ]
  },
  {
    id: 'hr-timesheets',
    from: 'Emily Park <emily.park@northgate-sec.example>',
    subject: 'Timesheets due Friday, 17:00',
    received: 'Yesterday, 16:42',
    body: [
      'Hi everyone,',
      'A reminder that October timesheets are due Friday at 17:00. Please submit them through the HR portal on the intranet, the same way you did last month.',
      'If the portal will not load, message me on the internal chat and I will log the hours for you.',
      'Thanks, Emily'
    ],
    link: null,
    attachment: null,
    verdict: 'legitimate',
    why: 'This one is normal. It comes from a real Northgate Secure address, it asks for nothing beyond the usual timesheet routine, and it never sends you to a link or an attachment. It even points you to internal chat instead of asking you to reply with data.',
    clues: [
      'Sender is an internal @northgate-sec.example address',
      'No link and no attachment',
      'Routine request that matches the job',
      'Points to the intranet, not an outside site'
    ]
  },
  {
    id: 'vendor-invoice',
    from: 'Accounts Receivable <billing@vendor-invoices.example>',
    subject: 'Invoice #2941 - payment overdue',
    received: 'Today, 09:03',
    body: [
      'Hello,',
      "Invoice #2941 for last month's services is now overdue. Please open the attached document for the outstanding amount and payment details.",
      'If payment is not received within 24 hours, this account will be referred to our legal department.',
      'You can also review the invoice online:',
      'http://invoices-vendor.example/get/2941',
      'Accounts Receivable'
    ],
    link: 'http://invoices-vendor.example/get/2941',
    attachment: 'Invoice_2941.zip',
    verdict: 'phishing',
    why: 'Northgate Secure does not receive invoices as ZIP files, and this one comes from an outside address nobody here works with. The threat of legal action is there to rush you, and the invoice link goes to a different domain than the sender. Opening that attachment is exactly how ransomware gets in.',
    clues: [
      'Unknown external sender',
      'Invoice attached as a ZIP archive',
      '24-hour deadline and legal threats',
      'Link domain does not match the sender'
    ]
  }
]

export const EMAIL_COUNT = EMAILS.length

export const VERDICT_LABEL = {
  phishing: 'phishing',
  legitimate: 'legitimate'
}
