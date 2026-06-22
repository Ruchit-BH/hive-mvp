function splitSentences(text) {
  return text.split(/[\.\n;]+/).map(p => p.trim()).filter(Boolean);
}
function normalizeWords(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g,' ').split(/\s+/).filter(w => w.length > 3);
}
function unique(values) { return [...new Set(values)]; }
function titleCase(v) { return v.split(/\s+/).filter(Boolean).map(w => w.charAt(0).toUpperCase()+w.slice(1)).join(' '); }

function getFocusAreas(text) {
  const l = text.toLowerCase(), a = [];
  if (/(onboarding|signup|registration|activation)/.test(l)) a.push('Onboarding');
  if (/(security|audit|compliance|permission|access|rbac|role)/.test(l)) a.push('Security & Access');
  if (/(analytics|track|telemetry|event|reporting)/.test(l)) a.push('Analytics');
  if (/(mobile|responsive|tablet)/.test(l)) a.push('Cross-Platform');
  if (/(performance|speed|latency|scale)/.test(l)) a.push('Performance');
  if (/(notification|alert|email)/.test(l)) a.push('Notifications');
  if (/(api|integration|sync|webhook)/.test(l)) a.push('Integration');
  return a.length ? a : ['Core Functionality','Error Handling','Reporting'];
}

function estimateComplexity(text) {
  const l = text.toLowerCase();
  if (/(security|compliance|integration|migration|rbac|role.*permiss)/.test(l)) return 'Medium-High';
  if (/(onboarding|workflow|form|screen)/.test(l)) return 'Medium';
  return 'Low-Medium';
}

function estimateStoryPoints(theme) {
  if (/security|integration|migration/i.test(theme)) return 8;
  if (/performance|analytics/i.test(theme)) return 5;
  return 3;
}

function today() { return new Date().toISOString().slice(0,10); }
function addDays(n) { const d=new Date(); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10); }
function pickColor(text) {
  const l=text.toLowerCase();
  if (/security|rbac|access/.test(l)) return 'Purple';
  if (/performance|critical/.test(l)) return 'Red';
  if (/onboard/.test(l)) return 'Green';
  return 'Blue';
}
function pickState(complexity) {
  if (complexity==='Medium-High') return 'Implementing';
  if (complexity==='Medium') return 'Defined';
  return 'In-Progress';
}
function prelimSize(points) {
  if (points<=8) return 'S'; if (points<=20) return 'M'; if (points<=40) return 'L'; return 'XL';
}

function buildWhyWhat(title, description) {
  const l = description.toLowerCase();
  const why = l.includes('security')||l.includes('rbac')
    ? `${title} is critical for data integrity, security, and operational efficiency. Restricting access based on defined roles prevents unauthorized changes and ensures compliance across all personas.`
    : l.includes('onboard')
    ? `${title} directly impacts first-time user success and long-term retention. A smooth onboarding experience reduces drop-off and increases feature adoption.`
    : `${title} is essential to product quality and delivery predictability. It enables teams to move fast with confidence and reduces cross-team friction.`;
  const what = description.replace(/^aha feature:\s*/i,'').slice(0,400) + (description.length>400?'...':'');
  return { why, what };
}

function buildFeatureAC(title, description) {
  const l = description.toLowerCase();
  const ac = [
    `Given the feature is implemented, when a user with the appropriate role accesses the system, then they can perform all permitted actions without errors.`,
    `Given a user without the required permission, when they attempt a restricted action, then the system blocks it and shows a clear informative message.`,
    `Given the feature is deployed, when QA runs the acceptance test suite, then all test cases pass with no critical defects.`,
    `Given the feature is live, when a product owner reviews the release, then all acceptance criteria are demonstrably met in production.`
  ];
  if (l.includes('security')||l.includes('rbac')) {
    ac.push('Given a security audit is performed, when access logs are reviewed, then all actions are traceable to an authenticated, role-verified user.');
  }
  if (l.includes('analytic')||l.includes('track')) {
    ac.push('Given the feature is active, when a user completes the target action, then the event appears in the analytics dashboard within 60 seconds.');
  }
  return ac;
}

function buildStoryAC(title, focus, theme) {
  const l = (focus||title).toLowerCase();
  const ac = [
    `Given the user navigates to ${title.toLowerCase()}, when they follow the happy path, then the flow completes without blocking errors.`,
    `Given invalid or missing input, when the user attempts to proceed, then a clear validation message is displayed inline.`,
    `Given a successful state, when the action completes, then a confirmation is shown and the event is logged.`
  ];
  if (/security|access/i.test(theme))
    ac.push('Given a user without permission, when they attempt this action, then the system returns a 403 and logs the attempt.');
  if (/performance/i.test(theme))
    ac.push('Given peak load, when this flow executes, then response time stays within the agreed SLA threshold.');
  ac.push('Given the story is reviewed in Rally, when it is opened, then the Aha! feature reference and context are visible.');
  return ac;
}

function buildNFR(text) {
  const l = text.toLowerCase(), r = [];
  if (/security|rbac|access|audit/.test(l)) r.push('Audit logging required','Role-based access enforced','No PII in logs');
  if (/performance|speed|latency/.test(l)) r.push('Page load < 2 s under normal conditions','API response < 500 ms p95');
  if (/accessibility|a11y/.test(l)) r.push('WCAG 2.1 AA compliance','Keyboard navigation support');
  if (/analytic|track/.test(l)) r.push('Event tracking implemented','Dashboard visibility within 60 s');
  return r.length ? r : ['Standard regression coverage','No degradation to existing flows'];
}

function getReadiness(stories, complexity) {
  const gaps = [];
  if (stories.length < 2) gaps.push('Feature needs more story decomposition before sprint planning');
  if (complexity === 'Medium-High') gaps.push('High complexity — schedule a refinement session with engineering before committing to a sprint');
  return { score: Math.max(55, 100 - gaps.length * 18), gaps };
}

// ── Main export ──────────────────────────────────────────────────────────────
export function generateRallyFeature({ title, description }) {
  const sentences = splitSentences(description);
  const words = unique(normalizeWords(`${title} ${description}`));
  const focusAreas = getFocusAreas(`${title} ${description}`);
  const complexity = estimateComplexity(description);
  const theme = titleCase(words.slice(0,4).join(' '));
  const whyWhat = buildWhyWhat(title, description);
  const featureAC = buildFeatureAC(title, description);

  const storySeeds = sentences.length >= 2 ? sentences : [description];
  const stories = storySeeds.slice(0, Math.min(5, storySeeds.length)).map((seed, i) => {
    const focus = seed.replace(/^(aha feature|feature):\s*/i,'').trim();
    const area = focusAreas[i] || focusAreas[focusAreas.length-1];
    return {
      id: `US-${i+1}`,
      title: focus ? focus.slice(0,72) : `${area} — ${title}`,
      description: focus || `${area} implementation slice for ${title}`,
      acceptanceCriteria: buildStoryAC(title, focus, area),
      nfr: buildNFR(description),
      definitionOfReady: [
        'Linked to parent Aha! feature (feature ID referenced)',
        'Acceptance criteria written in Given/When/Then',
        'Dependencies identified and unblocked',
        'Estimate agreed in refinement session'
      ],
      state: 'Defined',
      estimate: estimateStoryPoints(area),
      dependencies: i===0 ? [] : [`US-${i}`],
      tags: ['ai-generated','rally-ready', area.toLowerCase().replace(/\s+/g,'-')],
      owner: 'dev.lead@yourorg.com'
    };
  });

  const totalPoints = stories.reduce((s,st)=>s+st.estimate,0);
  const valueScore = /security|rbac/.test(description.toLowerCase()) ? 8 : /onboard/.test(description.toLowerCase()) ? 7 : 6;
  const riskScore  = /security|rbac/.test(description.toLowerCase()) ? 9 : /performance/.test(description.toLowerCase()) ? 7 : 4;
  const timeCrit   = /release|deadline|urgent/.test(description.toLowerCase()) ? 8 : 5;
  const jobSize    = stories.length + 1;
  const wsjf       = jobSize > 0 ? Math.round(((valueScore+timeCrit+riskScore)/jobSize)*10)/10 : 0;
  const readiness  = getReadiness(stories, complexity);

  return {
    // Rally Feature (Program Feature level)
    rally: {
      id: 'F' + Math.floor(70000000 + Math.random()*9999999),
      title,
      color: pickColor(description),
      state: pickState(complexity),
      status: 'Ready',
      owner: 'product.owner@yourorg.com',
      project: 'Your Project',
      release: 'R' + new Date().getFullYear() + '.1.0',
      plannedStartDate: today(),
      plannedEndDate: addDays(90),
      creationDate: today(),
      preliminaryEstimate: prelimSize(totalPoints),
      totalPoints,
      donePoints: 0,
      storyCount: stories.length,
      doneStoryCount: 0,
      valueScore,
      riskScore,
      timeCriticality: timeCrit,
      wsjfScore: wsjf,
      refinedEstimate: totalPoints,
      refinedWorkItemCount: stories.length,
      investmentCategory: /security|rbac/.test(description.toLowerCase()) ? 'Regulatory' : 'New Development',
      expedite: false,
      tags: focusAreas,
      description: whyWhat,
      acceptanceCriteria: featureAC,
      children: stories
    },
    // Meta
    theme,
    focusAreas,
    complexity,
    readiness,
    traceability: [
      { source: "Aha! Initiative",  target: "Rally Theme",     value: theme },
      { source: "Aha! Feature",     target: "Rally Feature",   value: title },
      { source: "Aha! Stories",     target: "Rally US Items",  value: `${stories.length} user stories` },
      { source: "Aha! Release",     target: "Rally Iteration", value: 'R' + new Date().getFullYear() + '.1.0' }
    ]
  };
}
