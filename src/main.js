import { generateRallyFeature } from './mockAi.js';
import { sampleInputs } from './data/sampleInputs.js';

const featureTitle       = document.querySelector('#featureTitle');
const featureDescription = document.querySelector('#featureDescription');
const generateBtn        = document.querySelector('#generateBtn');
const resetBtn           = document.querySelector('#resetBtn');
const loadSampleBtn      = document.querySelector('#loadSample');
const output             = document.querySelector('#output');
const statusEl           = document.querySelector('#status');
const stepEls            = document.querySelectorAll('.step');

function e(v) {
  return String(v ?? '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function setStep(n) {
  stepEls.forEach((el, i) => {
    el.classList.toggle('active', i < n);
    el.classList.toggle('current', i === n - 1);
  });
}

// ── Loader ────────────────────────────────────────────────────────────────────
function showLoader() {
  output.innerHTML = `
    <div class="loader">
      <div class="loader-dots"><span></span><span></span><span></span></div>
      <p>Analysing feature context and generating Rally artifacts&hellip;</p>
    </div>`;
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
let activeTab = 'feature';
function renderTabs(result) {
  const tabs = [
    { id:'feature',      label:'Feature Detail' },
    { id:'stories',      label:`User Stories (${result.rally.children.length})` },
    { id:'traceability', label:'Traceability' },
    { id:'quality',      label:'Quality & Readiness' }
  ];
  return `
    <div class="tab-bar">
      ${tabs.map(t => `<button class="tab-btn${t.id===activeTab?' active':''}" data-tab="${t.id}">${e(t.label)}</button>`).join('')}
    </div>
    <div class="tab-content">
      ${activeTab==='feature'      ? renderFeatureTab(result) : ''}
      ${activeTab==='stories'      ? renderStoriesTab(result) : ''}
      ${activeTab==='traceability' ? renderTraceTab(result)   : ''}
      ${activeTab==='quality'      ? renderQualityTab(result) : ''}
    </div>`;
}

// ── Feature tab (mirrors Rally detail panel) ─────────────────────────────────
function renderFeatureTab({ rally }) {
  const pct = rally.totalPoints > 0 ? Math.round((rally.donePoints / rally.totalPoints) * 100) : 0;
  return `
    <div class="rally-feature">
      <div class="rf-header">
        <div class="rf-id-row">
          <span class="rf-id">${e(rally.id)}</span>
          <span class="rf-status status-${rally.status.toLowerCase()}">${e(rally.status)}</span>
          <span class="color-dot color-${rally.color.toLowerCase()}" title="${e(rally.color)}"></span>
        </div>
        <h2 class="rf-title">${e(rally.title)}</h2>
        <div class="rf-progress-row">
          <span class="muted">Total Accepted Children</span>
          <span>${rally.donePoints}/${rally.totalPoints} pts &nbsp; ${rally.doneStoryCount}/${rally.storyCount} stories</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>

      <div class="rf-body">
        <div class="rf-main">
          <section class="rf-section">
            <h4>Description</h4>
            <p class="rf-why-label">Why?</p>
            <p>${e(rally.description.why)}</p>
            <p class="rf-why-label">What?</p>
            <p>${e(rally.description.what)}</p>
          </section>
          <section class="rf-section">
            <h4>Acceptance Criteria</h4>
            <ul class="ac-list">
              ${rally.acceptanceCriteria.map(ac => `<li>${e(ac)}</li>`).join('')}
            </ul>
          </section>
        </div>

        <aside class="rf-sidebar">
          ${sidebarRow('Owner',               rally.owner)}
          ${sidebarRow('Project',             rally.project)}
          ${sidebarRow('State',               rally.state)}
          ${sidebarRow('Release',             rally.release)}
          ${sidebarRow('Planned Start',       rally.plannedStartDate)}
          ${sidebarRow('Planned End',         rally.plannedEndDate)}
          ${sidebarRow('Creation Date',       rally.creationDate)}
          ${sidebarRow('Preliminary Est.',    rally.preliminaryEstimate)}
          ${sidebarRow('Refined Estimate',    rally.refinedEstimate + ' pts')}
          ${sidebarRow('Investment Category', rally.investmentCategory)}
          ${sidebarRow('Value Score',         rally.valueScore)}
          ${sidebarRow('Risk Score',          rally.riskScore)}
          ${sidebarRow('WSJF Score',          rally.wsjfScore)}
          ${sidebarRow('Expedite',            rally.expedite ? 'Yes' : 'No')}
          <div class="sf-row"><span class="sf-label">Tags</span>
            <div class="pill-row">${rally.tags.map(t=>`<span class="pill">${e(t)}</span>`).join('')}</div>
          </div>
        </aside>
      </div>
    </div>`;
}

function sidebarRow(label, value) {
  return `<div class="sf-row"><span class="sf-label">${e(label)}</span><span class="sf-value">${e(value)}</span></div>`;
}

// ── Stories tab ───────────────────────────────────────────────────────────────
function renderStoriesTab({ rally }) {
  return rally.children.map(s => `
    <div class="story" data-id="${e(s.id)}">
      <div class="story-head">
        <span class="story-id">${e(s.id)}</span>
        <span class="story-title">${e(s.title)}</span>
        <span class="story-pts">${s.estimate} pts</span>
        <span class="story-state">${e(s.state)}</span>
        <div class="story-actions">
          <button class="btn-approve" data-id="${e(s.id)}">Approve</button>
          <button class="btn-flag secondary" data-id="${e(s.id)}">Flag</button>
        </div>
      </div>
      <p class="story-desc">${e(s.description)}</p>
      <details class="story-details">
        <summary>Acceptance Criteria (${s.acceptanceCriteria.length})</summary>
        <ul class="ac-list">${s.acceptanceCriteria.map(ac=>`<li>${e(ac)}</li>`).join('')}</ul>
      </details>
      <details class="story-details">
        <summary>Definition of Ready</summary>
        <ul>${s.definitionOfReady.map(d=>`<li>${e(d)}</li>`).join('')}</ul>
      </details>
      <details class="story-details">
        <summary>Non-Functional Requirements</summary>
        <ul>${s.nfr.map(n=>`<li>${e(n)}</li>`).join('')}</ul>
      </details>
      <div class="pill-row" style="margin-top:10px">
        ${s.tags.map(t=>`<span class="pill">${e(t)}</span>`).join('')}
        ${s.dependencies.length ? `<span class="pill pill-warn">Depends on: ${s.dependencies.join(', ')}</span>` : ''}
      </div>
    </div>`).join('');
}

// ── Traceability tab ──────────────────────────────────────────────────────────
function renderTraceTab({ traceability, rally }) {
  return `
    <div class="trace-grid">
      ${traceability.map(t => `
        <div class="trace-card">
          <div class="trace-source">${e(t.source)}</div>
          <div class="trace-arrow">&#8594;</div>
          <div class="trace-target">${e(t.target)}</div>
          <div class="trace-value">${e(t.value)}</div>
        </div>`).join('')}
    </div>
    <section class="rf-section" style="margin-top:20px">
      <h4>Children (User Stories)</h4>
      <table class="children-table">
        <thead><tr><th>ID</th><th>Title</th><th>Points</th><th>State</th><th>Owner</th></tr></thead>
        <tbody>${rally.children.map(c=>`
          <tr>
            <td><span class="story-id">${e(c.id)}</span></td>
            <td>${e(c.title)}</td>
            <td>${c.estimate}</td>
            <td><span class="story-state">${e(c.state)}</span></td>
            <td class="muted">${e(c.owner)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </section>`;
}

// ── Quality tab ───────────────────────────────────────────────────────────────
function renderQualityTab({ readiness, rally }) {
  const pct = readiness.score;
  const color = pct >= 80 ? '#22c55e' : pct >= 60 ? '#f59e0b' : '#ef4444';
  return `
    <div class="quality-grid">
      <div class="quality-card">
        <h4>Readiness Score</h4>
        <div class="big-score" style="color:${color}">${pct}%</div>
        <div class="progress-bar" style="margin-top:8px">
          <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
        </div>
        <ul style="margin-top:12px">
          ${readiness.gaps.length
            ? readiness.gaps.map(g=>`<li class="gap-item">${e(g)}</li>`).join('')
            : '<li class="pass-item">No major readiness gaps detected.</li>'}
        </ul>
      </div>
      <div class="quality-card">
        <h4>WSJF Scores</h4>
        ${scoreRow('Value Score',         rally.valueScore, 10)}
        ${scoreRow('Risk Reduction',      rally.riskScore,  10)}
        ${scoreRow('Time Criticality',    rally.timeCriticality, 10)}
        <div class="wsjf-total">WSJF: <strong>${rally.wsjfScore}</strong></div>
      </div>
      <div class="quality-card">
        <h4>Story Point Breakdown</h4>
        ${rally.children.map(s => `
          <div class="sp-row">
            <span class="story-id">${e(s.id)}</span>
            <div class="sp-bar-wrap"><div class="sp-bar" style="width:${(s.estimate/13)*100}%"></div></div>
            <span>${s.estimate} pts</span>
          </div>`).join('')}
        <div class="sp-total">Total: <strong>${rally.totalPoints} pts</strong> &bull; Size: <strong>${rally.preliminaryEstimate}</strong></div>
      </div>
    </div>`;
}

function scoreRow(label, value, max) {
  return `
    <div class="score-row">
      <span>${e(label)}</span>
      <div class="score-bar-wrap"><div class="score-bar" style="width:${(value/max)*100}%"></div></div>
      <span>${value}/${max}</span>
    </div>`;
}

// ── Wire up ───────────────────────────────────────────────────────────────────
let lastResult = null;

function render(result) {
  output.innerHTML = renderTabs(result);
  // copy button
  const copyBtn = document.createElement('button');
  copyBtn.className = 'secondary copy-btn';
  copyBtn.textContent = 'Copy JSON';
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(JSON.stringify(result.rally, null, 2));
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy JSON'; }, 1500);
  });
  output.prepend(copyBtn);

  output.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render(result);
    });
  });

  output.querySelectorAll('.btn-approve').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.story');
      card.classList.toggle('approved');
      btn.textContent = card.classList.contains('approved') ? 'Approved' : 'Approve';
    });
  });

  output.querySelectorAll('.btn-flag').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.story');
      card.classList.toggle('flagged');
      btn.textContent = card.classList.contains('flagged') ? 'Flagged' : 'Flag';
    });
  });
}

generateBtn.addEventListener('click', () => {
  const title = featureTitle.value.trim();
  const description = featureDescription.value.trim();
  if (!title || !description) {
    statusEl.textContent = 'Please enter both a feature title and description.';
    return;
  }
  setStep(2);
  showLoader();
  statusEl.textContent = 'Generating Rally artifacts...';
  setTimeout(() => {
    lastResult = generateRallyFeature({ title, description });
    activeTab = 'feature';
    setStep(3);
    statusEl.textContent = `Generated ${lastResult.rally.children.length} user stories — ready for review.`;
    render(lastResult);
  }, 900);
});

loadSampleBtn.addEventListener('click', () => {
  const s = sampleInputs[0];
  featureTitle.value = s.title;
  featureDescription.value = s.description;
  statusEl.textContent = 'Sample loaded. Click Generate Rally artifacts to proceed.';
  setStep(1);
});

resetBtn.addEventListener('click', () => {
  featureTitle.value = '';
  featureDescription.value = '';
  output.innerHTML = '';
  statusEl.textContent = 'Ready to generate.';
  activeTab = 'feature';
  setStep(0);
});
