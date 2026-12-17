// Unified PayZap UPI data store and workspace logic for Opinivra

const STORAGE_KEY = 'opinivra_payzap_workspace_v1';

const THEMES_DATA = [
  {
    id: 'theme-upi-failures',
    name: 'UPI payment failures',
    severity: 'Critical',
    mentions: 418,
    deltaPercent: 140,
    deltaPeriod: 'since v2.1',
    affectedHandles: ['HDFC', 'ICICI', 'Axis'],
    summary:
      'Checkout "Processing..." hangs and 15s NPCI gateway timeouts on HDFC and ICICI handles during peak evening hours.',
    weeklySeries: [112, 134, 298, 364, 418, 342, 289],
  },
  {
    id: 'theme-duplicate-debits',
    name: 'Duplicate debits & auto-refunds',
    severity: 'Improving',
    mentions: 196,
    deltaPercent: -28,
    deltaPeriod: 'since v2.3',
    affectedHandles: ['HDFC', 'SBI'],
    summary:
      'Double debit events during dinner-rush load spikes. v2.3 NPCI idempotency retry prompts reduced support volume by 28% with 12-minute auto-refund SLA.',
    weeklySeries: [272, 268, 255, 241, 219, 204, 196],
  },
  {
    id: 'theme-sbi-timeout',
    name: 'SBI PIN timeout retries',
    severity: 'Elevated',
    mentions: 147,
    deltaPercent: 34,
    deltaPeriod: 'last 14d',
    affectedHandles: ['SBI'],
    summary:
      'SBI savings account holders hitting unrecoverable session state when UPI PIN entry exceeds 25 seconds. Scheduled fix in v2.4.',
    weeklySeries: [78, 86, 94, 108, 121, 135, 147],
  },
  {
    id: 'theme-qr-speed',
    name: 'Merchant QR & biometric fast-path',
    severity: 'Stable',
    mentions: 124,
    deltaPercent: -18,
    deltaPeriod: 'since v2.3',
    affectedHandles: ['All Handles'],
    summary:
      'Post-v2.3 biometric fast-path improved merchant QR scan-to-pay latency; remaining friction concentrated at 8 PM bank settlement windows.',
    weeklySeries: [164, 158, 151, 146, 139, 129, 124],
  },
  {
    id: 'theme-bank-lag',
    name: '8 PM bank settlement lag',
    severity: 'Elevated',
    mentions: 92,
    deltaPercent: 12,
    deltaPeriod: 'last 7d',
    affectedHandles: ['ICICI', 'Kotak', 'PNB'],
    summary:
      'Predictable 7:45 PM – 8:30 PM IST latency spikes on issuer CBS nodes causing delayed confirmation screens.',
    weeklySeries: [64, 71, 74, 80, 84, 89, 92],
  },
  {
    id: 'theme-upi-lite',
    name: 'UPI Lite wallet top-up sync',
    severity: 'Stable',
    mentions: 64,
    deltaPercent: -9,
    deltaPeriod: 'since v2.4',
    affectedHandles: ['Axis', 'HDFC'],
    summary:
      'Small-ticket offline wallet balance refresh delays after ₹2,000 auto-reload triggers.',
    weeklySeries: [76, 74, 71, 70, 68, 66, 64],
  },
];

const PROMISES_DATA = [
  {
    id: 'P-01',
    ticketId: '#PZ-8841',
    customerName: 'Rohan Deshmukh',
    accountType: 'SBI Savings · Power User',
    commitment: 'SBI savings handle UPI PIN timeout retries will ship in PayZap v2.4.',
    targetRelease: 'PayZap v2.4',
    status: 'Pending',
    dueDate: 'Dec 22, 2026',
    owner: 'Ananya Kulkarni',
    themeId: 'theme-sbi-timeout',
  },
  {
    id: 'P-02',
    ticketId: '#PZ-8794',
    customerName: 'Meera Nair (FreshMart POS)',
    accountType: 'Merchant Partner · 42 Stores',
    commitment: 'Pre-checkout HDFC/ICICI handle health indicator to avoid 15s checkout hangs.',
    targetRelease: 'PayZap v2.4',
    status: 'Overdue',
    dueDate: 'Dec 15, 2026',
    owner: 'Vikram Rao',
    themeId: 'theme-upi-failures',
  },
  {
    id: 'P-03',
    ticketId: '#PZ-8760',
    customerName: 'Arjun Mehta',
    accountType: 'Enterprise Payroll · 1,200 Users',
    commitment: 'Instant in-app auto-refund countdown badge when duplicate debit is detected.',
    targetRelease: 'PayZap v2.4',
    status: 'Pending',
    dueDate: 'Dec 24, 2026',
    owner: 'Ananya Kulkarni',
    themeId: 'theme-duplicate-debits',
  },
  {
    id: 'P-04',
    ticketId: '#PZ-8712',
    customerName: 'Kavita Iyer',
    accountType: 'Play Store Beta Reviewer',
    commitment: 'Graceful retry sheet for 8 PM issuer CBS lag instead of generic "Payment Failed".',
    targetRelease: 'PayZap v2.4',
    status: 'Pending',
    dueDate: 'Dec 23, 2026',
    owner: 'Siddharth Jain',
    themeId: 'theme-bank-lag',
  },
  {
    id: 'P-05',
    ticketId: '#PZ-8698',
    customerName: 'Nikhil Verma (ChaiPoint)',
    accountType: 'QR Merchant · High Volume',
    commitment: 'Offline QR queue fallback for sub-2s counter handoff during evening rush.',
    targetRelease: 'PayZap v2.5',
    status: 'Pending',
    dueDate: 'Jan 08, 2027',
    owner: 'Vikram Rao',
    themeId: 'theme-qr-speed',
  },
  {
    id: 'P-06',
    ticketId: '#PZ-8651',
    customerName: 'Priya Subramanian',
    accountType: 'ICICI Priority Handle',
    commitment: 'Suppress duplicate PIN challenge when NPCI idempotency token is already pending.',
    targetRelease: 'PayZap v2.4',
    status: 'Pending',
    dueDate: 'Dec 26, 2026',
    owner: 'Ananya Kulkarni',
    themeId: 'theme-upi-failures',
  },
  {
    id: 'P-07',
    ticketId: '#PZ-8619',
    customerName: 'Devansh Kapoor',
    accountType: 'Support Escalation',
    commitment: 'Automated bank-statement UTR reconciliation receipt within 5 minutes of refund.',
    targetRelease: 'PayZap v2.3',
    status: 'Overdue',
    dueDate: 'Dec 13, 2026',
    owner: 'Siddharth Jain',
    themeId: 'theme-duplicate-debits',
  },
  {
    id: 'P-08',
    ticketId: '#PZ-8502',
    customerName: 'Tanvi Joshi',
    accountType: 'NPS Detractor Follow-up',
    commitment: 'Biometric fast-path for repeat QR merchants under ₹2,000.',
    targetRelease: 'PayZap v2.3',
    status: 'Fixed',
    dueDate: 'Dec 12, 2026',
    owner: 'Ananya Kulkarni',
    themeId: 'theme-qr-speed',
  },
];

const RULES_DATA = [
  {
    id: 'rule-13',
    ruleNumber: 13,
    condition: "'Processing...' hangs during checkout",
    targetTheme: 'UPI payment failures',
    excludeTheme: 'Slow app loading',
    author: 'Ananya Kulkarni',
    createdAt: 'Dec 10, 2026',
    appliedCount: 17,
    active: true,
  },
  {
    id: 'rule-12',
    ruleNumber: 12,
    condition: 'Double charge with auto-refund within 15 minutes',
    targetTheme: 'Duplicate debits & auto-refunds',
    excludeTheme: 'Fraud & Unauthorized',
    author: 'Ananya Kulkarni',
    createdAt: 'Dec 06, 2026',
    appliedCount: 29,
    active: true,
  },
  {
    id: 'rule-11',
    ruleNumber: 11,
    condition: '8 PM / dinner rush latency on ICICI or Kotak',
    targetTheme: '8 PM bank settlement lag',
    excludeTheme: 'Merchant QR & biometric fast-path',
    author: 'Vikram Rao',
    createdAt: 'Nov 28, 2026',
    appliedCount: 41,
    active: true,
  },
  {
    id: 'rule-10',
    ruleNumber: 10,
    condition: 'SBI PIN screen freeze after 20s idle',
    targetTheme: 'SBI PIN timeout retries',
    excludeTheme: 'Wrong PIN Error',
    author: 'Ananya Kulkarni',
    createdAt: 'Nov 24, 2026',
    appliedCount: 21,
    active: true,
  },
  {
    id: 'rule-09',
    ruleNumber: 9,
    condition: 'Hinglish "paise kat gaye" with UTR pending',
    targetTheme: 'Duplicate debits & auto-refunds',
    excludeTheme: 'General Billing',
    author: 'Siddharth Jain',
    createdAt: 'Nov 19, 2026',
    appliedCount: 34,
    active: true,
  },
  {
    id: 'rule-08',
    ruleNumber: 8,
    condition: 'UPI Lite balance not updating after ₹2,000 reload',
    targetTheme: 'UPI Lite wallet top-up sync',
    excludeTheme: 'UPI payment failures',
    author: 'Vikram Rao',
    createdAt: 'Nov 14, 2026',
    appliedCount: 15,
    active: true,
  },
];

const MEMORIES_DATA = [
  // Primary 6 cards preserving Memory.html layout & copy
  {
    id: 'M-101',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 14, 2026',
    usedCount: 12,
    content:
      '"Money got debited from my HDFC account twice on v2.3 during dinner rush, though the auto-refund came through in 12 minutes."',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-102',
    type: 'Releases',
    badgeLabel: 'Release',
    source: 'Release Notes',
    date: 'Dec 12, 2026',
    usedCount: 24,
    content:
      'v2.3 shipped NPCI idempotency retry prompts and biometric fast-path, cutting duplicate-debit support tickets by 28%.',
    themeId: 'theme-duplicate-debits',
  },
  {
    id: 'M-103',
    type: 'Promises',
    badgeLabel: 'Promise',
    source: 'Support Ticket #PZ-8841',
    date: 'Dec 11, 2026',
    usedCount: 9,
    content:
      'Committed to Rohan Deshmukh that SBI savings handle UPI PIN timeout retries will ship in PayZap v2.4.',
    themeId: 'theme-sbi-timeout',
  },
  {
    id: 'M-104',
    type: 'Corrections',
    badgeLabel: 'Correction',
    source: 'PM Correction',
    date: 'Dec 10, 2026',
    usedCount: 17,
    content:
      "Rule #13: Route 'Processing...' hangs during checkout to UPI payment failures rather than Slow app loading.",
    themeId: 'theme-upi-failures',
  },
  {
    id: 'M-105',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 12, 2026',
    usedCount: 6,
    content:
      '"Score 7/10: Merchant QR payments feel snappier since the update, only occasional 8 PM bank lag."',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-106',
    type: 'Releases',
    badgeLabel: 'Release',
    source: 'Slack #upi-oncall',
    date: 'Nov 22, 2026',
    usedCount: 19,
    content:
      'v2.1 introduced a 15s checkout hang on HDFC/ICICI handles during peak hours, driving a +140% spike in UPI failure mentions.',
    themeId: 'theme-upi-failures',
  },

  // Additional Releases (v2.2, v2.4, v2.5)
  {
    id: 'M-107',
    type: 'Releases',
    badgeLabel: 'Release',
    source: 'Release Notes',
    date: 'Dec 02, 2026',
    usedCount: 14,
    content:
      'v2.2 added progressive 8-second gateway timeout warnings for ICICI/HDFC handles, curbing premature user retries by 19%.',
    themeId: 'theme-upi-failures',
  },
  {
    id: 'M-108',
    type: 'Releases',
    badgeLabel: 'Release',
    source: 'Release Notes',
    date: 'Dec 16, 2026',
    usedCount: 11,
    content:
      'v2.4 beta (staged 15% rollout) introduces SBI savings handle PIN-timeout recovery and live bank handle health pills.',
    themeId: 'theme-sbi-timeout',
  },
  {
    id: 'M-109',
    type: 'Releases',
    badgeLabel: 'Release',
    source: 'Roadmap Brief',
    date: 'Dec 15, 2026',
    usedCount: 5,
    content:
      'v2.5 planned milestone: offline QR queue fallback for high-volume kirana and chai merchants plus UPI Lite auto-sync.',
    themeId: 'theme-qr-speed',
  },

  // Additional Promises & Corrections
  {
    id: 'M-110',
    type: 'Promises',
    badgeLabel: 'Promise',
    source: 'Support Ticket #PZ-8794',
    date: 'Dec 09, 2026',
    usedCount: 8,
    content:
      'Committed to Meera Nair (FreshMart POS) that pre-checkout HDFC/ICICI handle health warnings ship before Dec 15.',
    themeId: 'theme-upi-failures',
  },
  {
    id: 'M-111',
    type: 'Corrections',
    badgeLabel: 'Correction',
    source: 'PM Correction',
    date: 'Dec 06, 2026',
    usedCount: 29,
    content:
      'Rule #12: Route double-charge reports with 15-minute auto-refund to Duplicate debits & auto-refunds rather than Fraud & Unauthorized.',
    themeId: 'theme-duplicate-debits',
  },
  {
    id: 'M-112',
    type: 'Corrections',
    badgeLabel: 'Correction',
    source: 'PM Correction',
    date: 'Nov 19, 2026',
    usedCount: 34,
    content:
      'Rule #09: Classify Hinglish "paise kat gaye" complaints with pending UTR as Duplicate debits & auto-refunds.',
    themeId: 'theme-duplicate-debits',
  },

  // 38 more realistic PayZap UPI feedback items (total ~40 feedback items across Play Store, Support Tickets, NPS, Slack, including Hinglish)
  {
    id: 'M-113',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 16, 2026',
    usedCount: 7,
    content:
      '"UPI PIN dalne ke baad bhi Processing pe atak gaya, 2 baar paise kat gaye HDFC se during Swiggy order."',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-114',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8892',
    date: 'Dec 16, 2026',
    usedCount: 5,
    content:
      'Customer reports SBI savings handle froze for 30 seconds on PIN screen at Pune metro kiosk; retry failed with session expired.',
    themeId: 'theme-sbi-timeout',
    currentClassification: 'Wrong PIN Error',
  },
  {
    id: 'M-115',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 15, 2026',
    usedCount: 4,
    content:
      '"Score 9/10: Biometric fast-path under ₹2,000 works mast! Sabzi wale bhaiya ke paas 1 second me payment ho gaya."',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-116',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 15, 2026',
    usedCount: 15,
    content:
      'Alert: ICICI CBS response latency spiked to 11.4s between 8:02 PM and 8:24 PM IST; 312 checkout pending screens triggered.',
    themeId: 'theme-bank-lag',
    currentClassification: '8 PM bank settlement lag',
  },
  {
    id: 'M-117',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 15, 2026',
    usedCount: 6,
    content:
      '"Bhai raat 8 baje ke aas paas ICICI bank server down dikhata hai, baaki din app ekdum smooth chalta hai."',
    themeId: 'theme-bank-lag',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-118',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8877',
    date: 'Dec 14, 2026',
    usedCount: 8,
    content:
      'Merchant at Indiranagar cafe saw QR confirmation spin on "Processing..." for 15s even though customer got debit SMS.',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-119',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 14, 2026',
    usedCount: 3,
    content:
      '"v2.3 update ke baad duplicate debit kam hua hai, par SBI PIN timeout ka issue abhi bhi aa raha hai."',
    themeId: 'theme-sbi-timeout',
    currentClassification: 'SBI PIN timeout retries',
  },
  {
    id: 'M-120',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 14, 2026',
    usedCount: 5,
    content:
      '"Score 5/10: UPI Lite top-up ₹2,000 kiya tha Axis bank se, wallet balance 10 minute baad reflect hua."',
    themeId: 'theme-upi-lite',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-121',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 13, 2026',
    usedCount: 11,
    content:
      'NPCI idempotency token check prevented 480 duplicate debits on HDFC handles during Friday 9 PM Zomato surge.',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-122',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8859',
    date: 'Dec 13, 2026',
    usedCount: 4,
    content:
      '"Mera HDFC account se ₹1,450 cut gaya aur merchant ko nahi mila, 11 min me auto refund aaya par receipt nahi mili."',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Fraud & Unauthorized',
  },
  {
    id: 'M-123',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 13, 2026',
    usedCount: 9,
    content:
      '"Checkout screen pe Processing likha rehta hai aur app hang ho jata hai jab network thoda weak ho."',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-124',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 12, 2026',
    usedCount: 6,
    content:
      '"Score 8/10: Fingerprint se small QR pay karna bahut fast hai, ab PIN baar baar nahi dalna padta."',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-125',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8849',
    date: 'Dec 12, 2026',
    usedCount: 7,
    content:
      'User on PayZap v2.2 attempted ₹6,200 rent transfer via Axis handle; failed after 15s wait with generic "Something went wrong".',
    themeId: 'theme-upi-failures',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-126',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 11, 2026',
    usedCount: 4,
    content:
      '"Kotak bank handle pe shaam 8 baje hamesha delay aata hai, baaki time PayZap best UPI app hai."',
    themeId: 'theme-bank-lag',
    currentClassification: '8 PM bank settlement lag',
  },
  {
    id: 'M-127',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 11, 2026',
    usedCount: 10,
    content:
      'Support escalations for duplicate debit UTR receipts dropped 24% week-over-week after v2.3 rollout reached 80%.',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-128',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8830',
    date: 'Dec 11, 2026',
    usedCount: 5,
    content:
      '"SBI UPI PIN daalte waqt OTP call aa gaya, wapas aaya toh session timeout dikhaya aur retry option nahi tha."',
    themeId: 'theme-sbi-timeout',
    currentClassification: 'SBI PIN timeout retries',
  },
  {
    id: 'M-129',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 10, 2026',
    usedCount: 3,
    content:
      '"Score 6/10: QR camera opens fast but HDFC checkout still stalls occasionally during dinner rush."',
    themeId: 'theme-upi-failures',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-130',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 10, 2026',
    usedCount: 8,
    content:
      '"Chai tapri pe UPI Lite use karta hu, kabhi kabhi ₹500 load karne ke baad balance sync nahi hota turant."',
    themeId: 'theme-upi-lite',
    currentClassification: 'UPI Lite wallet top-up sync',
  },
  {
    id: 'M-131',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8815',
    date: 'Dec 09, 2026',
    usedCount: 6,
    content:
      'FreshMart store #14 reported 6 consecutive HDFC QR timeouts between 8:05 PM and 8:15 PM causing queue backups.',
    themeId: 'theme-upi-failures',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-132',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 09, 2026',
    usedCount: 4,
    content:
      '"Auto-refund 12 minute me wapas aa gaya, accha hai par app ke andar live timer dikhana chahiye."',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-133',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 08, 2026',
    usedCount: 13,
    content:
      'Play Store 1-star cluster analysis: 61% of "app hang" reviews actually describe NPCI U30/U16 gateway timeouts during checkout.',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-134',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 08, 2026',
    usedCount: 5,
    content:
      '"Score 9/10: PayZap QR scan is faster than GPay on my Redmi Note 13, even in dim kirana lighting."',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-135',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8799',
    date: 'Dec 07, 2026',
    usedCount: 7,
    content:
      'PNB issuer node returned 504 at 8:12 PM IST; user retried thrice resulting in two temporary holds.',
    themeId: 'theme-bank-lag',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-136',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 07, 2026',
    usedCount: 5,
    content:
      '"SBI account link karne ke baad har teesre transaction pe PIN timeout error aa jata hai."',
    themeId: 'theme-sbi-timeout',
    currentClassification: 'SBI PIN timeout retries',
  },
  {
    id: 'M-137',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8782',
    date: 'Dec 06, 2026',
    usedCount: 4,
    content:
      'Payroll user Arjun Mehta flagged missing UTR number on auto-refund notification push for ₹3,200 debit.',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-138',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 05, 2026',
    usedCount: 9,
    content:
      'Biometric fast-path adoption crossed 44% of eligible repeat merchant QR payments under ₹2,000.',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-139',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 05, 2026',
    usedCount: 6,
    content:
      '"Paise kat gaye aur screen pe Processing ghoomta raha 20 second tak, bahut tension hoti hai counter pe."',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-140',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 04, 2026',
    usedCount: 3,
    content:
      '"Score 8/10: UPI Lite instant pay without PIN is awesome for metro and auto rides."',
    themeId: 'theme-upi-lite',
    currentClassification: 'UPI Lite wallet top-up sync',
  },
  {
    id: 'M-141',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8755',
    date: 'Dec 04, 2026',
    usedCount: 5,
    content:
      'ICICI Priority handle user Priya Subramanian got prompted for PIN twice after NPCI idempotency check timed out.',
    themeId: 'theme-upi-failures',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-142',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Dec 03, 2026',
    usedCount: 4,
    content:
      '"v2.2 me warning banner aata hai jab HDFC server slow ho, ye accha feature hai par retry button bada karo."',
    themeId: 'theme-upi-failures',
    currentClassification: 'UPI payment failures',
  },
  {
    id: 'M-143',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Dec 02, 2026',
    usedCount: 8,
    content:
      'v2.2 rollout cut duplicate retry clicks on ICICI handle from 18% to 14.5% during 8 PM dinner window.',
    themeId: 'theme-bank-lag',
    currentClassification: '8 PM bank settlement lag',
  },
  {
    id: 'M-144',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Dec 01, 2026',
    usedCount: 3,
    content:
      '"Score 4/10: SBI handle pe PIN dalne me 25 second laga aur poora payment cancel ho gaya."',
    themeId: 'theme-sbi-timeout',
    currentClassification: 'SBI PIN timeout retries',
  },
  {
    id: 'M-145',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8724',
    date: 'Nov 30, 2026',
    usedCount: 6,
    content:
      'ChaiPoint outlet reported 4-second QR confirmation delay during evening rush when store Wi-Fi switches to 4G.',
    themeId: 'theme-qr-speed',
    currentClassification: 'Merchant QR & biometric fast-path',
  },
  {
    id: 'M-146',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Nov 29, 2026',
    usedCount: 7,
    content:
      '"Do baar ₹850 debit hua HDFC se, customer care ne 10 min wait karne bola aur auto refund aa gaya."',
    themeId: 'theme-duplicate-debits',
    currentClassification: 'Duplicate debits & auto-refunds',
  },
  {
    id: 'M-147',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Support Ticket #PZ-8701',
    date: 'Nov 28, 2026',
    usedCount: 4,
    content:
      'Axis Bank UPI Lite auto-topup of ₹2,000 stayed in "Syncing balance" state for 8 minutes on v2.1.',
    themeId: 'theme-upi-lite',
    currentClassification: 'UPI Lite wallet top-up sync',
  },
  {
    id: 'M-148',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Slack #upi-oncall',
    date: 'Nov 26, 2026',
    usedCount: 11,
    content:
      'Kotak & ICICI CBS batch reconciliation causes predictable 7:55 PM – 8:25 PM IST p95 latency spike of 9.2s.',
    themeId: 'theme-bank-lag',
    currentClassification: '8 PM bank settlement lag',
  },
  {
    id: 'M-149',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'Play Store',
    date: 'Nov 25, 2026',
    usedCount: 9,
    content:
      '"v2.1 update ke baad har shaam checkout hang ho raha hai, pehle bilkul mast chalta tha."',
    themeId: 'theme-upi-failures',
    currentClassification: 'Slow app loading',
  },
  {
    id: 'M-150',
    type: 'Feedback',
    badgeLabel: 'Feedback',
    source: 'NPS Survey',
    date: 'Nov 24, 2026',
    usedCount: 5,
    content:
      '"Score 7/10: Clean UI and fast QR scan, just fix the HDFC 8 PM failures."',
    themeId: 'theme-upi-failures',
    currentClassification: 'UPI payment failures',
  },
];

const BASE_TOTALS = {
  total: 1284,
  Feedback: 842,
  Releases: 186,
  Promises: 148,
  Corrections: 108,
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        Array.isArray(parsed.memories) &&
        Array.isArray(parsed.promises) &&
        Array.isArray(parsed.rules) &&
        Array.isArray(parsed.themes)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    themes: clone(THEMES_DATA),
    promises: clone(PROMISES_DATA),
    memories: clone(MEMORIES_DATA),
    rules: clone(RULES_DATA),
    lastSyncedLabel: '4m ago',
  };
}

function saveStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function formatToday() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Required Core Exports

export function getThemes() {
  return loadStore().themes;
}

export function getPromises() {
  return loadStore().promises;
}

export function getMemories() {
  return loadStore().memories;
}

export function getRules() {
  return loadStore().rules;
}

export function getLastSyncedLabel() {
  return loadStore().lastSyncedLabel || '4m ago';
}

export function getMemoryTotals() {
  const memories = getMemories();
  const initialCounts = MEMORIES_DATA.reduce(
    (acc, m) => {
      acc[m.type] = (acc[m.type] || 0) + 1;
      return acc;
    },
    { Feedback: 0, Releases: 0, Promises: 0, Corrections: 0 }
  );
  const currentCounts = memories.reduce(
    (acc, m) => {
      acc[m.type] = (acc[m.type] || 0) + 1;
      return acc;
    },
    { Feedback: 0, Releases: 0, Promises: 0, Corrections: 0 }
  );

  const Feedback = BASE_TOTALS.Feedback + (currentCounts.Feedback - initialCounts.Feedback);
  const Releases = BASE_TOTALS.Releases + (currentCounts.Releases - initialCounts.Releases);
  const Promises = BASE_TOTALS.Promises + (currentCounts.Promises - initialCounts.Promises);
  const Corrections =
    BASE_TOTALS.Corrections + (currentCounts.Corrections - initialCounts.Corrections);

  return {
    total: Feedback + Releases + Promises + Corrections,
    Feedback,
    Releases,
    Promises,
    Corrections,
  };
}

export function saveCorrection(item) {
  const store = loadStore();
  const maxNum = store.rules.reduce((max, r) => Math.max(max, r.ruleNumber || 0), 13);
  const ruleNumber = maxNum + 1;

  const condition = (item.condition || '').trim();
  const targetTheme = (item.targetTheme || 'UPI payment failures').trim();
  const excludeTheme = (item.excludeTheme || '').trim() || undefined;

  const newRule = {
    id: `rule-${ruleNumber}`,
    ruleNumber,
    condition,
    targetTheme,
    excludeTheme,
    author: 'Ananya Kulkarni',
    createdAt: formatToday(),
    appliedCount: 1,
    active: true,
  };

  const excludeClause = excludeTheme ? ` rather than ${excludeTheme}` : '';
  const newMemory = {
    id: `M-${101 + store.memories.length}`,
    type: 'Corrections',
    badgeLabel: 'Correction',
    source: 'PM Correction',
    date: formatToday(),
    usedCount: 1,
    content: `Rule #${ruleNumber}: Route ${condition} to ${targetTheme}${excludeClause}.`,
    themeId:
      store.themes.find((t) => t.name.toLowerCase() === targetTheme.toLowerCase())?.id ||
      undefined,
  };

  // Update the source feedback item's classification if one was selected
  if (item.sourceMemoryId) {
    store.memories = store.memories.map((m) =>
      m.id === item.sourceMemoryId
        ? {
            ...m,
            currentClassification: targetTheme,
            usedCount: m.usedCount + 1,
          }
        : m
    );
  }

  store.rules = [newRule, ...store.rules];
  store.memories = [newMemory, ...store.memories];
  store.lastSyncedLabel = 'Just now';
  saveStore(store);

  return { rule: newRule, memory: newMemory };
}

export function addMemoryEntry(input) {
  const { type, source, content, themeId } = input;
  const store = loadStore();
  const badgeMap = {
    Feedback: 'Feedback',
    Releases: 'Release',
    Promises: 'Promise',
    Corrections: 'Correction',
  };
  const newMemory = {
    id: `M-${101 + store.memories.length}`,
    type,
    badgeLabel: badgeMap[type] || 'Feedback',
    source: (source || 'PM Workspace').trim(),
    date: formatToday(),
    usedCount: 1,
    content: content.trim(),
    themeId: themeId || undefined,
  };
  store.memories = [newMemory, ...store.memories];
  store.lastSyncedLabel = 'Just now';
  saveStore(store);
  return newMemory;
}

export function incrementMemoryUsedCount(id) {
  const store = loadStore();
  store.memories = store.memories.map((m) =>
    m.id === id ? { ...m, usedCount: m.usedCount + 1 } : m
  );
  saveStore(store);
  return store.memories;
}

export function addPromiseEntry(input) {
  const store = loadStore();
  const created = {
    ...input,
    id: `P-${Date.now().toString().slice(-4)}`,
  };
  const memoryEntry = {
    id: `M-${101 + store.memories.length}`,
    type: 'Promises',
    badgeLabel: 'Promise',
    source: `Support Ticket ${created.ticketId}`,
    date: formatToday(),
    usedCount: 1,
    content: `Committed to ${created.customerName} that ${created.commitment}`,
    themeId: created.themeId,
  };
  store.promises = [created, ...store.promises];
  store.memories = [memoryEntry, ...store.memories];
  store.lastSyncedLabel = 'Just now';
  saveStore(store);
  return { promise: created, memory: memoryEntry };
}

export function updatePromiseStatusEntry(id, status) {
  const store = loadStore();
  store.promises = store.promises.map((p) => (p.id === id ? { ...p, status } : p));
  store.lastSyncedLabel = 'Just now';
  saveStore(store);
  return store.promises;
}

export function toggleRuleStatus(id) {
  const store = loadStore();
  store.rules = store.rules.map((r) => (r.id === id ? { ...r, active: !r.active } : r));
  store.lastSyncedLabel = 'Just now';
  saveStore(store);
  return store.rules;
}

export function resetWorkspaceStore() {
  localStorage.removeItem(STORAGE_KEY);
  return loadStore();
}

export function askOpinivra(question, memoryOn) {
  const q = (question || '').trim();
  const lower = q.toLowerCase();

  if (!memoryOn) {
    // Generic, unanchored response with empty Memories Recalled panel
    let genericAnswer =
      'In a typical UPI payments app, checkout delays and transaction drops are usually caused by issuer bank gateway latency, weak mobile connectivity during PIN entry, or user retry loops. Standard mitigations include tuning client timeouts, adding clear retry states, and monitoring bank handle error rates.';

    if (lower.includes('duplicate') || lower.includes('debit') || lower.includes('refund')) {
      genericAnswer =
        'Duplicate debits in UPI workflows generally occur when users tap Pay multiple times during slow network responses before an idempotency key settles. Most PSPs rely on automated reconciliation jobs and clear pending indicators to reduce duplicate support tickets.';
    } else if (lower.includes('sbi') || lower.includes('pin') || lower.includes('promise')) {
      genericAnswer =
        'PIN entry timeouts usually happen when a user switches apps to check an SMS or takes too long on the NPCI PIN pad. Supporting graceful session recovery and tracking customer-facing bug commitments in release milestones helps maintain trust.';
    } else if (lower.includes('rule') || lower.includes('hang') || lower.includes('processing')) {
      genericAnswer =
        'Checkout spinner hangs can easily be misclassified as generic app performance bugs unless product teams explicitly separate network/payment state failures from UI startup latency.';
    }

    return {
      label: 'Opinivra Response (Unanchored)',
      answer: genericAnswer,
      recalledMemories: [],
      memoryOn: false,
    };
  }

  // Memory ON: specific PayZap UPI grounded synthesis + populated Memories Recalled panel
  const store = loadStore();
  const memories = store.memories;

  const findByIds = (ids) =>
    ids.map((id) => memories.find((m) => m.id === id)).filter(Boolean);

  // 1. Check specific high-signal PM question topics
  if (lower.includes('140') || lower.includes('spike') || lower.includes('v2.1') || lower.includes('failure')) {
    const recalled = findByIds(['M-106', 'M-104', 'M-107', 'M-113', 'M-118']);
    return {
      label: 'Opinivra Synthesis',
      answer:
        'PayZap v2.1 (Nov 22) introduced a 15-second checkout hang on HDFC and ICICI handles during peak evening hours, driving a +140% spike in UPI payment failure mentions [M-106].\n\nUnder PM Rule #13, Opinivra routes checkout "Processing..." hangs directly to UPI payment failures rather than Slow app loading—preventing 61% of Play Store 1-star reviews from being misrouted [M-104, M-133]. PayZap v2.2 mitigated premature retries by 19% with 8s timeout warnings [M-107], and v2.4 adds live handle health indicators.',
      recalledMemories: recalled,
      memoryOn: true,
    };
  }

  if (lower.includes('promise') || lower.includes('v2.4') || lower.includes('overdue') || lower.includes('rohan') || lower.includes('sbi')) {
    const recalled = findByIds(['M-103', 'M-108', 'M-110', 'M-114', 'M-128']);
    return {
      label: 'Opinivra Synthesis',
      answer:
        'There are 5 Pending and 2 Overdue commitments tracked across PayZap v2.3–v2.5:\n\n• Overdue: #PZ-8794 (Meera Nair / FreshMart POS) for pre-checkout HDFC/ICICI handle health indicators (due Dec 15) [M-110], and #PZ-8619 (Devansh Kapoor) for 5-minute UTR reconciliation receipts (due Dec 13).\n• Pending for v2.4: #PZ-8841 committed to Rohan Deshmukh for SBI savings handle UPI PIN timeout retries [M-103], which entered 15% beta rollout in v2.4 [M-108].',
      recalledMemories: recalled,
      memoryOn: true,
    };
  }

  if (lower.includes('rule') || lower.includes('13') || lower.includes('classify') || lower.includes('hinglish')) {
    const recalled = findByIds(['M-104', 'M-111', 'M-112', 'M-113', 'M-123']);
    return {
      label: 'Opinivra Synthesis',
      answer:
        'Opinivra currently enforces 6 active PM classification rules in its pipeline:\n\n• Rule #13 routes checkout "Processing..." hangs (including Hinglish complaints like "Processing pe atak gaya") to UPI payment failures rather than Slow app loading [M-104, M-113].\n• Rule #12 & Rule #09 map double charges with 15-minute auto-refunds and Hinglish "paise kat gaye" reports to Duplicate debits & auto-refunds [M-111, M-112].',
      recalledMemories: recalled,
      memoryOn: true,
    };
  }

  if (lower.includes('duplicate') || lower.includes('debit') || lower.includes('v2.3') || lower.includes('refund')) {
    const recalled = findByIds(['M-102', 'M-101', 'M-121', 'M-122', 'M-111']);
    return {
      label: 'Opinivra Synthesis',
      answer:
        'PayZap v2.3 (Dec 12) shipped NPCI idempotency retry prompts and biometric fast-path, cutting duplicate-debit support tickets by 28% and preventing 480 double debits during Friday peak hours [M-102, M-121].\n\nIsolated HDFC dinner-rush double debits still surface in Play Store reviews, though auto-refunds settle within 12 minutes [M-101]. Users like #PZ-8859 continue to ask for instant in-app refund countdowns and UTR receipts [M-122].',
      recalledMemories: recalled,
      memoryOn: true,
    };
  }

  if (lower.includes('qr') || lower.includes('lag') || lower.includes('8 pm') || lower.includes('icici') || lower.includes('biometric')) {
    const recalled = findByIds(['M-105', 'M-102', 'M-116', 'M-117', 'M-138']);
    return {
      label: 'Opinivra Synthesis',
      answer:
        'Post-v2.3 biometric fast-path adoption reached 44% on repeat merchant QR payments under ₹2,000, lifting NPS praise for scan speed [M-105, M-138].\n\nRemaining friction is concentrated between 7:45 PM and 8:30 PM IST on ICICI, Kotak, and PNB issuer CBS nodes, where p95 response latency hits 9.2s–11.4s [M-116, M-117]. Offline QR queuing is scoped for PayZap v2.5 [M-109].',
      recalledMemories: recalled,
      memoryOn: true,
    };
  }

  // Keyword scoring fallback for arbitrary typed questions
  const stopWords = new Set(['what', 'when', 'where', 'which', 'how', 'why', 'the', 'and', 'for', 'with', 'about', 'payzap', 'upi', 'are', 'is', 'in', 'on', 'to', 'of']);
  const tokens = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const scored = memories
    .map((m) => {
      const hay = `${m.source} ${m.content} ${m.badgeLabel}`.toLowerCase();
      let score = 0;
      tokens.forEach((t) => {
        if (hay.includes(t)) score += 2;
      });
      return { memory: m, score };
    })
    .sort((a, b) => b.score - a.score);

  const topMemories =
    scored[0]?.score > 0
      ? scored.filter((s) => s.score > 0).slice(0, 4).map((s) => s.memory)
      : findByIds(['M-101', 'M-102', 'M-103', 'M-104']);

  const summaryBullets = topMemories
    .slice(0, 3)
    .map((m) => `• [${m.id}] (${m.source}): ${m.content}`)
    .join('\n');

  return {
    label: 'Opinivra Synthesis',
    answer: `Across PayZap's ${memories.length} indexed memory records (1,284+ historical signals across releases v2.1–v2.5), here are the most relevant findings for "${q}":\n\n${summaryBullets}\n\nActive PM routing rules (such as Rule #13 for checkout hangs and Rule #09 for Hinglish debit reports) remain applied across all recalled feedback.`,
    recalledMemories: topMemories,
    memoryOn: true,
  };
}
