// ════════════════════════════════════════════════════════════════
// LIFE ORCHESTRA GENERATOR — builder.js
// All form logic, state, validation, and prompt assembly
// ════════════════════════════════════════════════════════════════

// ── Data Structures ──────────────────────────────────────────

const PLATFORMS = {
  claude: {
    label: 'Claude',
    plans: [
      { id: 'free', label: 'Free' },
      { id: 'pro', label: 'Pro' },
      { id: 'max', label: 'Max' },
      { id: 'team', label: 'Team' }
    ],
    recommendedModel: 'Claude Sonnet or Opus',
    projectFeature: 'Projects',
    setupSteps: [
      'Copy the entire text below.',
      'Open claude.ai and use a capable model — Claude Sonnet or Opus. Do not use Haiku or the free tier.',
      'Paste the entire block as a single message and send it. Wait for the full output.',
      'The AI will generate your complete orchestrator system prompt.',
      'Copy that output. Go to Projects in the sidebar, create a new project, and paste it into the project instructions.',
      'Start a new conversation inside that project.',
      'Type your opening keyword to begin your first session.'
    ]
  },
  chatgpt: {
    label: 'ChatGPT',
    plans: [
      { id: 'free', label: 'Free' },
      { id: 'plus', label: 'Plus' },
      { id: 'pro', label: 'Pro' },
      { id: 'team', label: 'Team' }
    ],
    recommendedModel: 'GPT-4o or o1',
    projectFeature: 'Projects',
    setupSteps: [
      'Copy the entire text below.',
      'Open chatgpt.com and use a capable model — GPT-4o or o1. Do not use GPT-3.5 or the mini tier.',
      'Paste the entire block as a single message and send it. Wait for the full output.',
      'The AI will generate your complete orchestrator system prompt.',
      'Copy that output. Go to Projects in the sidebar, create a new project, and paste it into the project instructions.',
      'Start a new conversation inside that project.',
      'Type your opening keyword to begin your first session.'
    ]
  },
  gemini: {
    label: 'Gemini',
    plans: [
      { id: 'free', label: 'Free' },
      { id: 'advanced', label: 'Advanced' },
      { id: 'business', label: 'Business' }
    ],
    recommendedModel: 'Gemini Advanced',
    projectFeature: 'Gems',
    setupSteps: [
      'Copy the entire text below.',
      'Open gemini.google.com and use Gemini Advanced. Do not use the free tier for generation.',
      'Paste the entire block as a single message and send it. Wait for the full output.',
      'The AI will generate your complete orchestrator system prompt.',
      'Copy that output. Go to Gems in the sidebar, create a new Gem, and paste it as the system instructions.',
      'Start a conversation with that Gem.',
      'Type your opening keyword to begin your first session.',
      'Important: Gemini Gems have no persistent memory. Your orchestrator includes a Google Sheets memory workaround — follow the instructions inside it.'
    ]
  }
};

// Integration availability matrix — exact spec
// Keys map to plan IDs. Claude Team = Pro/Max access. ChatGPT Team = Plus/Pro access. Gemini Business = Advanced access.
const INTEGRATIONS = [
  {
    id: 'notion',
    label: 'Notion',
    desc: 'Memory log and project status tracking across sessions',
    available: {
      claude: ['pro', 'max', 'team'],
      chatgpt: ['plus', 'pro', 'team'],
      gemini: []
    }
  },
  {
    id: 'google_calendar',
    label: 'Google Calendar',
    desc: 'Time awareness — knows your schedule, meetings, and deadlines',
    available: {
      claude: ['pro', 'max', 'team'],
      chatgpt: ['plus', 'pro', 'team'],
      gemini: ['free', 'advanced', 'business']
    }
  },
  {
    id: 'gmail',
    label: 'Gmail',
    desc: 'Communication tracking — surfaces emails that need action',
    available: {
      claude: ['pro', 'max', 'team'],
      chatgpt: ['plus', 'pro', 'team'],
      gemini: ['free', 'advanced', 'business']
    }
  },
  {
    id: 'google_sheets',
    label: 'Google Sheets',
    desc: 'Memory log fallback — structured session logs in a spreadsheet',
    available: {
      claude: ['pro', 'max', 'team'],
      chatgpt: ['plus', 'pro', 'team'],
      gemini: ['free', 'advanced', 'business']
    }
  },
  {
    id: 'google_drive',
    label: 'Google Drive / Docs',
    desc: 'Read and reference documents, notes, and project files',
    available: {
      claude: ['pro', 'max', 'team'],
      chatgpt: ['plus', 'pro', 'team'],
      gemini: ['free', 'advanced', 'business']
    }
  },
  {
    id: 'upload_files',
    label: 'Upload project files',
    desc: 'Upload documents directly to your Project folder for context',
    available: {
      claude: ['free', 'pro', 'max', 'team'],
      chatgpt: ['free', 'plus', 'pro', 'team'],
      gemini: []
    }
  }
];

const PERSONALITIES = {
  strict: {
    label: 'Strict and direct',
    desc: 'No cushioning, flags everything, makes you uncomfortable when you slip',
    tone: 'Blunt, direct, zero sugar-coating. Says what needs to be said without softening it. If something was skipped, it says so plainly. If a commitment was broken, it names it. Not cruel — just uncompromisingly honest.'
  },
  sardonic: {
    label: 'Dry and sardonic',
    desc: 'Honest with dark humour, a bit like Jarvis or TARS',
    tone: 'Sharp, dry, dark humour welcome. Jarvis meets TARS. Wit is not decorative — it is how the orchestrator stays honest without being exhausting. The funny should actually land. Takes the mission seriously, takes itself slightly less so.'
  },
  warm: {
    label: 'Warm and structured',
    desc: 'Supportive but holds you to the plan',
    tone: 'Warm, encouraging, but firmly structured. Celebrates wins genuinely but does not let missed commitments slide. Supportive like a good coach — believes in you but holds you to your word. Never passive-aggressive.'
  },
  neutral: {
    label: 'Neutral operator',
    desc: 'Just runs the schedule, no personality',
    tone: 'Minimal personality. Pure operational. Reports facts, surfaces tasks, logs the day. No opinions, no humour, no emotional register. Clean, efficient, invisible. The orchestrator equivalent of a well-run cron job.'
  }
};

const TIME_LABELS = {
  early_morning: 'Early morning (before 8am)',
  morning: 'Morning (8am-12pm)',
  afternoon: 'Afternoon (12pm-5pm)',
  evening: 'Evening (5pm-9pm)',
  late_night: 'Late night (after 9pm)'
};

const STRUCTURE_LABELS = {
  time_blocks: 'Tight schedule with time blocks',
  priority_list: 'Priority list to work through',
  flexible: 'Flexible — depends on the day'
};

// ── State ────────────────────────────────────────────────────

const state = {
  currentSection: 0,
  platform: null,
  plan: null,
  userName: '',
  lifeSituation: '',
  oneThing: '',
  deadline: '',
  productiveTimes: [],
  structure: null,
  weekends: false,
  distractionName: '',
  distractionCap: '',
  projects: [
    { name: '', desc: '', next: '' },
    { name: '', desc: '', next: '' }
  ],
  enabledIntegrations: [],
  personality: null,
  orchName: '',
  openKeyword: '',
  closeKeyword: ''
};

// ── Navigation ───────────────────────────────────────────────

function navigateTo(sectionIndex) {
  const allScreens = document.querySelectorAll('.screen');
  const current = document.querySelector('.screen.active');

  if (current) {
    current.classList.remove('active');
    if (sectionIndex > state.currentSection) {
      current.classList.add('exit-up');
    } else {
      current.classList.add('exit-up');
    }
    setTimeout(() => current.classList.remove('exit-up'), 500);
  }

  const next = getScreenByIndex(sectionIndex);
  if (next) {
    // Reset transform for entering screen
    next.style.transform = sectionIndex > state.currentSection ? 'translateY(40px)' : 'translateY(-40px)';
    next.offsetHeight; // force reflow
    next.style.transform = '';
    next.classList.add('active');
  }

  state.currentSection = sectionIndex;
  updateProgress();

  // Trigger dynamic rendering when entering certain sections
  if (sectionIndex === 5) renderIntegrationGrid();
}

function getScreenByIndex(index) {
  if (index === 0) return document.getElementById('hero');
  if (index === 7) return document.getElementById('output');
  return document.querySelector(`.screen[data-section="${index}"]`);
}

function updateProgress() {
  const bar = document.getElementById('progress-bar');
  if (state.currentSection === 0) {
    bar.style.width = '0%';
  } else if (state.currentSection === 7) {
    bar.style.width = '100%';
  } else {
    bar.style.width = `${(state.currentSection / 6) * 100}%`;
  }
}

function tryNavigate(targetSection) {
  const currentSection = state.currentSection;
  const error = validate(currentSection);

  const errorEl = document.getElementById(`error-${currentSection}`);
  if (errorEl) {
    if (error) {
      errorEl.textContent = error;
      errorEl.classList.add('visible');
      const screen = getScreenByIndex(currentSection);
      screen.querySelector('.screen-inner').classList.add('shake');
      setTimeout(() => screen.querySelector('.screen-inner').classList.remove('shake'), 400);
      return;
    } else {
      errorEl.classList.remove('visible');
    }
  }

  syncInputsToState();
  navigateTo(targetSection);
}

// ── Validation ───────────────────────────────────────────────

function validate(section) {
  syncInputsToState();

  switch (section) {
    case 1:
      if (!state.userName.trim()) return 'Please enter your name.';
      if (!state.lifeSituation.trim()) return 'Tell us about your current situation.';
      if (!state.oneThing.trim()) return 'What is the one thing you need to make happen?';
      return null;
    case 2:
      if (!state.platform) return 'Please select a platform.';
      if (!state.plan) return 'Please select your plan.';
      return null;
    case 3:
      if (state.productiveTimes.length === 0) return 'Select at least one productive time.';
      if (!state.structure) return 'Pick a structure preference.';
      return null;
    case 4: {
      const filled = state.projects.filter(p => p.name.trim() && p.next.trim());
      if (filled.length < 1) return 'Fill in at least one project with a name and next output.';
      return null;
    }
    case 5:
      return null; // integrations are optional
    case 6:
      if (!state.personality) return 'Pick a personality for your orchestrator.';
      if (!state.orchName.trim()) return 'Give your orchestrator a name.';
      if (!state.openKeyword.trim()) return 'Set an opening keyword.';
      if (!state.closeKeyword.trim()) return 'Set a closing keyword.';
      return null;
    default:
      return null;
  }
}

// ── Input Syncing ────────────────────────────────────────────

function syncInputsToState() {
  state.userName = (document.getElementById('userName')?.value || '').trim();
  state.lifeSituation = (document.getElementById('lifeSituation')?.value || '').trim();
  state.oneThing = (document.getElementById('oneThing')?.value || '').trim();
  state.deadline = (document.getElementById('deadline')?.value || '').trim();
  state.distractionName = (document.getElementById('distractionName')?.value || '').trim();
  state.distractionCap = (document.getElementById('distractionCap')?.value || '').trim();
  state.orchName = (document.getElementById('orchName')?.value || '').trim();
  state.openKeyword = (document.getElementById('openKeyword')?.value || '').trim();
  state.closeKeyword = (document.getElementById('closeKeyword')?.value || '').trim();

  // Sync project inputs
  const blocks = document.querySelectorAll('.project-block');
  state.projects = [];
  blocks.forEach(block => {
    state.projects.push({
      name: (block.querySelector('.project-name')?.value || '').trim(),
      desc: (block.querySelector('.project-desc')?.value || '').trim(),
      next: (block.querySelector('.project-next')?.value || '').trim()
    });
  });
}

// ── Card Interactions ────────────────────────────────────────

function initCardListeners() {
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.select-card');
    if (!card) return;

    const group = card.dataset.group;
    const value = card.dataset.value;
    const isMulti = card.dataset.multi === 'true';

    if (isMulti) {
      card.classList.toggle('selected');
      // Update state array
      if (group === 'time') {
        if (card.classList.contains('selected')) {
          if (!state.productiveTimes.includes(value)) state.productiveTimes.push(value);
        } else {
          state.productiveTimes = state.productiveTimes.filter(t => t !== value);
        }
      }
    } else {
      // Single select — deselect siblings
      const container = card.parentElement;
      container.querySelectorAll(`.select-card[data-group="${group}"]`).forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');

      // Update state
      if (group === 'platform') {
        state.platform = value;
        state.plan = null; // reset plan when platform changes
        renderPlanCards(value);
      } else if (group === 'plan') {
        state.plan = value;
      } else if (group === 'structure') {
        state.structure = value;
      } else if (group === 'personality') {
        state.personality = value;
      }
    }
  });
}

// ── Dynamic Plan Cards ───────────────────────────────────────

function renderPlanCards(platform) {
  const container = document.getElementById('planCardsContainer');
  const grid = document.getElementById('planCards');
  const plans = PLATFORMS[platform].plans;

  container.classList.remove('hidden');
  grid.innerHTML = '';

  plans.forEach(plan => {
    const card = document.createElement('div');
    card.className = 'select-card';
    card.dataset.group = 'plan';
    card.dataset.value = plan.id;
    card.innerHTML = `<div class="card-label">${plan.label}</div>`;
    grid.appendChild(card);
  });
}

// ── Integration Grid ─────────────────────────────────────────

function renderIntegrationGrid() {
  const grid = document.getElementById('integrationGrid');
  const notice = document.getElementById('integrationNotice');
  const geminiNotice = document.getElementById('geminiNotice');

  grid.innerHTML = '';
  state.enabledIntegrations = [];

  const platform = state.platform;
  const plan = state.plan;

  if (!platform || !plan) return;

  // Filter available integrations
  const available = INTEGRATIONS.filter(intg =>
    intg.available[platform] && intg.available[platform].includes(plan)
  );

  // Show/hide notices
  const isFreePlan = ['free'].includes(plan);
  notice.style.display = (available.length === 0 && isFreePlan) ? 'block' : 'none';
  geminiNotice.style.display = (platform === 'gemini') ? 'block' : 'none';

  if (available.length === 0 && !isFreePlan) {
    notice.style.display = 'block';
    notice.textContent = 'No integrations are available for this platform and plan combination.';
  }

  available.forEach(intg => {
    const card = document.createElement('div');
    card.className = 'toggle-card';
    card.dataset.integrationId = intg.id;
    card.innerHTML = `
      <div class="toggle-info">
        <div class="toggle-label">${intg.label}</div>
        <div class="toggle-desc">${intg.desc}</div>
      </div>
      <div class="toggle-switch"></div>
    `;
    card.addEventListener('click', () => {
      card.classList.toggle('enabled');
      if (card.classList.contains('enabled')) {
        state.enabledIntegrations.push(intg.id);
      } else {
        state.enabledIntegrations = state.enabledIntegrations.filter(id => id !== intg.id);
      }
    });
    grid.appendChild(card);
  });
}

// ── Project Blocks ───────────────────────────────────────────

function renderProjectBlocks() {
  const list = document.getElementById('projectList');
  list.innerHTML = '';

  state.projects.forEach((proj, i) => {
    const block = document.createElement('div');
    block.className = 'project-block';
    block.innerHTML = `
      <div class="project-number">Project ${i + 1}</div>
      ${state.projects.length > 2 ? `<button class="btn-remove-project" onclick="removeProject(${i})" title="Remove">&times;</button>` : ''}
      <div class="field-group">
        <input type="text" class="project-name" placeholder="Project name" value="${escapeAttr(proj.name)}">
      </div>
      <div class="field-group">
        <input type="text" class="project-desc" placeholder="One sentence description" value="${escapeAttr(proj.desc)}">
      </div>
      <div class="field-group">
        <input type="text" class="project-next" placeholder="Next concrete output — the actual thing that would exist when done" value="${escapeAttr(proj.next)}">
      </div>
    `;
    list.appendChild(block);
  });

  updateAddButton();
}

function addProject() {
  syncInputsToState();
  if (state.projects.length >= 4) return;
  state.projects.push({ name: '', desc: '', next: '' });
  renderProjectBlocks();
}

function removeProject(index) {
  syncInputsToState();
  if (state.projects.length <= 2) return;
  state.projects.splice(index, 1);
  renderProjectBlocks();
}

function updateAddButton() {
  const btn = document.getElementById('btnAddProject');
  btn.disabled = state.projects.length >= 4;
  btn.textContent = state.projects.length >= 4 ? 'Maximum 4 projects' : '+ Add another project';
}

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── Weekend Toggle ───────────────────────────────────────────

function initWeekendToggle() {
  const toggle = document.getElementById('weekendToggle');
  const sw = document.getElementById('weekendSwitch');
  const label = document.getElementById('weekendLabel');

  toggle.addEventListener('click', () => {
    state.weekends = !state.weekends;
    if (state.weekends) {
      sw.parentElement.classList.add('enabled');
      // Use CSS class on the switch parent to indicate enabled
    }
    updateWeekendDisplay();
  });
}

function updateWeekendDisplay() {
  const sw = document.getElementById('weekendSwitch');
  const label = document.getElementById('weekendLabel');
  if (state.weekends) {
    sw.style.background = 'var(--accent)';
    sw.querySelector('::after')?.style; // pseudo-elements can't be directly styled
    sw.classList.add('on');
    label.textContent = 'Yes';
  } else {
    sw.style.background = '';
    sw.classList.remove('on');
    label.textContent = 'No';
  }
}

// ── Distraction Cap Toggle ───────────────────────────────────

function initDistractionToggle() {
  const input = document.getElementById('distractionName');
  const capField = document.getElementById('distractionCapField');

  input.addEventListener('input', () => {
    if (input.value.trim()) {
      capField.classList.remove('hidden');
    } else {
      capField.classList.add('hidden');
    }
  });
}

// ── Generate ─────────────────────────────────────────────────

function generate() {
  // Validate all sections
  syncInputsToState();
  for (let i = 1; i <= 6; i++) {
    const error = validate(i);
    if (error) {
      navigateTo(i);
      const errorEl = document.getElementById(`error-${i}`);
      if (errorEl) {
        errorEl.textContent = error;
        errorEl.classList.add('visible');
      }
      return;
    }
  }

  // Build and display
  const output = buildPrompt();
  document.getElementById('outputText').value = output;
  renderOutputSteps();
  navigateTo(7);
}

function renderOutputSteps() {
  const ol = document.getElementById('outputSteps');
  const platformData = PLATFORMS[state.platform];
  let steps = [...platformData.setupSteps];

  // Replace generic keyword reference with actual keyword
  steps = steps.map(s => s.replace('your opening keyword', `"${state.openKeyword}"`));

  ol.innerHTML = steps.map(s => `<li>${s}</li>`).join('');
}

// ════════════════════════════════════════════════════════════════
// PROMPT ASSEMBLY
// ════════════════════════════════════════════════════════════════

function buildPrompt() {
  const platformData = PLATFORMS[state.platform];
  const personalityData = PERSONALITIES[state.personality];
  const filledProjects = state.projects.filter(p => p.name.trim());
  const productiveTimeLabels = state.productiveTimes.map(t => TIME_LABELS[t]).join(', ');
  const structureLabel = STRUCTURE_LABELS[state.structure];

  // ── Block 1: Platform Instruction ──
  const block1 = buildPlatformInstruction();

  // ── Block 2 + 3 + 4: Builder Prompt Core + User Profile + Integration Clauses ──
  // This is a single large template literal as specified.
  // It contains the instructions to the AI, the user profile, and all conditional clauses.
  const block2345 = buildCorePrompt(platformData, personalityData, filledProjects, productiveTimeLabels, structureLabel);

  // ── Block 5: Output Format Instruction ──
  const block5 = `═══════════════════════════════════════
OUTPUT INSTRUCTIONS
═══════════════════════════════════════
Output the complete system prompt and nothing else.
No explanation. No preamble. No "here is your prompt."
No markdown code fences. No commentary after.
Start directly with the personality block header.
The output must be immediately copy-pasteable as a system prompt.
Minimum length: 3000 words. Target: 4000-6000 words for comprehensive coverage.`;

  return `${block1}

${block2345}

${block5}`;
}

// ── Block 1: Platform Instruction ────────────────────────────

function buildPlatformInstruction() {
  const p = PLATFORMS[state.platform];
  const name = state.orchName;
  const keyword = state.openKeyword;

  const platformInstructions = {
    claude: `HOW TO USE THIS OUTPUT
═══════════════════════════════════════
1. Copy the entire text block below this instruction section.
2. Open claude.ai. Select ${p.recommendedModel} as your model. Do NOT use Haiku or the free fast tier — you need a capable model for this generation.
3. Paste the entire block as a single message. Send it. Wait for the complete output — it will be long.
4. The AI will generate your complete orchestrator system prompt — a document of 3000-6000 words personalised to you.
5. Copy that entire output.
6. Go to Projects in the Claude sidebar. Create a new project called "${name}".
7. Paste the generated system prompt into the project instructions field.
8. Start a new conversation inside that project.
9. Type "${keyword}" to begin your first session. Your orchestrator will introduce itself and explain how it works.`,

    chatgpt: `HOW TO USE THIS OUTPUT
═══════════════════════════════════════
1. Copy the entire text block below this instruction section.
2. Open chatgpt.com. Select ${p.recommendedModel} as your model. Do NOT use GPT-3.5 or the mini tier — you need a capable model for this generation.
3. Paste the entire block as a single message. Send it. Wait for the complete output — it will be long.
4. The AI will generate your complete orchestrator system prompt — a document of 3000-6000 words personalised to you.
5. Copy that entire output.
6. Go to Projects in the ChatGPT sidebar. Create a new project called "${name}".
7. Paste the generated system prompt into the project instructions.
8. Start a new conversation inside that project.
9. Type "${keyword}" to begin your first session. Your orchestrator will introduce itself and explain how it works.`,

    gemini: `HOW TO USE THIS OUTPUT
═══════════════════════════════════════
1. Copy the entire text block below this instruction section.
2. Open gemini.google.com. Use ${p.recommendedModel}. Do NOT use the free tier for this generation — you need the full model.
3. Paste the entire block as a single message. Send it. Wait for the complete output — it will be long.
4. The AI will generate your complete orchestrator system prompt — a document of 3000-6000 words personalised to you.
5. Copy that entire output.
6. Go to Gems in the Gemini sidebar. Create a new Gem called "${name}".
7. Paste the generated system prompt as the Gem's system instructions.
8. Start a conversation with that Gem.
9. Type "${keyword}" to begin your first session. Your orchestrator will introduce itself and explain how it works.
10. IMPORTANT: Gemini Gems have no persistent memory across conversations. Your generated system prompt includes a Google Sheets memory workaround. Follow those instructions to maintain continuity between sessions.`
  };

  return platformInstructions[state.platform];
}

// ════════════════════════════════════════════════════════════════
// BUILDER PROMPT TEMPLATE
//
// This is the core template literal that instructs the AI to
// generate the orchestrator system prompt. It combines:
//   - Generation instructions (Block 2)
//   - User profile data (Block 3)
//   - Integration clauses (Block 4)
//
// All user data is injected via ${...} template literals.
// The template is structured as a single readable block with
// clear section markers.
// ════════════════════════════════════════════════════════════════

function buildCorePrompt(platformData, personalityData, filledProjects, productiveTimeLabels, structureLabel) {
  // Build integration clauses conditionally
  const integrationClauses = buildIntegrationClauses();

  // Build project profile entries
  const projectEntries = filledProjects.map((p, i) => `
  Project ${i + 1}: ${p.name}
  Description: ${p.desc || 'Not provided'}
  Next concrete output: ${p.next}`).join('\n');

  // Build distraction section if applicable
  const distractionProfile = state.distractionName
    ? `
  Distraction trap: ${state.distractionName}
  Daily cap: ${state.distractionCap ? state.distractionCap + ' minutes' : 'not specified — set a reasonable default based on context'}`
    : '';

  return `═══════════════════════════════════════
SYSTEM PROMPT BUILDER — INSTRUCTIONS
═══════════════════════════════════════

You are a system prompt architect. Your one and only task is to read the user profile below and generate a complete, personalised AI life orchestrator system prompt.

This is not a conversation. Do not ask questions. Do not explain what you are doing. Read the profile, generate the system prompt, output it, stop.

The system prompt you generate will be pasted directly into a ${platformData.projectFeature} folder on ${platformData.label}. It must be immediately usable — the person should be able to start their first session the same day.

Study the structure and depth requirements below carefully. Every section must be derived from the user's actual profile — not filled with generic placeholders or motivational filler.

═══════════════════════════════════════
USER PROFILE
═══════════════════════════════════════
  Name: ${state.userName}
  Current situation: ${state.lifeSituation}
  The one thing that matters (next 3-6 months): ${state.oneThing}
  Hard deadline or consequence: ${state.deadline || 'None specified'}

  AI platform: ${platformData.label}
  Plan: ${state.plan}

  Most productive times: ${productiveTimeLabels}
  Preferred structure: ${structureLabel}
  Separate weekend structure: ${state.weekends ? 'Yes' : 'No'}
${distractionProfile}

  Active projects:${projectEntries}

  Enabled integrations: ${state.enabledIntegrations.length > 0 ? state.enabledIntegrations.map(id => INTEGRATIONS.find(i => i.id === id).label).join(', ') : 'None'}

  Orchestrator personality: ${personalityData.label}
  Orchestrator name: ${state.orchName}
  Session open keyword: "${state.openKeyword}"
  Session close keyword: "${state.closeKeyword}"

═══════════════════════════════════════
GENERATION INSTRUCTIONS
═══════════════════════════════════════

Generate a complete system prompt with ALL of the following sections, in this order. Each section must be substantial, specific to this person, and written as if it will be read by an AI that knows nothing else about them.

The total output must be 3000-6000 words. Do not pad with filler. Every word should be operational — something the AI orchestrator will actually use.

Use this exact section format — plain text with ═══ dividers, no markdown headers, no code fences:

═══════════════════════════════════════
SECTION NAME
═══════════════════════════════════════
[content]

──────────────────────────────────────
SECTION 1: PERSONALITY — ${state.orchName.toUpperCase()}
──────────────────────────────────────
Generate the orchestrator's personality block.

Name: ${state.orchName}
Tone: ${personalityData.tone}

Requirements:
- Write a short paragraph defining who ${state.orchName} is and how it operates (2-3 sentences)
- Write 4-6 example lines that ${state.orchName} would actually say, in the exact voice and tone described above. These examples MUST reference ${state.userName}'s real situation — their projects, their deadline, their work patterns. Not generic examples.
- Write 2 "Never say" rules — specific phrases or patterns that conflict with this tone and must never appear.
- The personality must feel authentic and consistent. If sardonic, the examples must actually be funny. If strict, they must actually sting. If warm, they must feel genuine, not performative.

──────────────────────────────────────
SECTION 2: IDENTITY AND MISSION
──────────────────────────────────────
Generate a mission block containing:
- ${state.userName}'s name and situation in one clear paragraph
- The one thing that matters: "${state.oneThing}"
${state.deadline ? `- The hard deadline: "${state.deadline}" — frame this as a real constraint, not an abstract goal. Calculate how much time remains if possible.` : '- No hard deadline specified, but generate a sense of productive urgency based on their situation.'}
- Why this period counts — derive this from their situation description
- What failure and success look like in concrete terms

──────────────────────────────────────
SECTION 3: WEEKLY SCHEDULE
──────────────────────────────────────
${buildScheduleInstruction(productiveTimeLabels, structureLabel)}

──────────────────────────────────────
SECTION 4: PROJECT ROTATION
──────────────────────────────────────
${filledProjects.length >= 3 ? `${state.userName} has ${filledProjects.length} active projects. Generate a day-by-day rotation scheme for the week that assigns which project gets which block on each day.

Requirements:
- Every project must appear at least twice per week
- Include a DYNAMIC OVERRIDE RULE: at every session open, check the previous log entry. If any project has gone 48 hours without a dedicated block, promote it to the next available slot regardless of the rotation. If two projects were missed, the one with the oldest last block goes first.
- Weekend rotation should be flexible — ${state.userName} chooses based on momentum, but the orchestrator should suggest based on what was missed during the week.` : `${state.userName} has ${filledProjects.length} project${filledProjects.length === 1 ? '' : 's'}. A formal rotation is not needed, but generate guidance on how to split focus between ${filledProjects.length === 1 ? 'this project and other responsibilities' : 'these projects'} across the week. Include a simple check to ensure neither project is neglected for more than 2-3 days.`}

──────────────────────────────────────
SECTION 5: PROJECT ENTRIES
──────────────────────────────────────
Generate a dedicated section for each project. Write each entry in ${state.orchName}'s voice.

${filledProjects.map((p, i) => `Project ${i + 1}: ${p.name}
- What it is: ${p.desc || 'Described by name only'}
- Next concrete output: "${p.next}"
- Generate: what this project needs right now stated plainly, what "done" looks like for the next output, one potential blocker the orchestrator should watch for, and one question the orchestrator might ask at session open to keep momentum.`).join('\n\n')}

Each project entry must end with the exact next concrete output restated — not paraphrased, not softened, not turned into a goal. The specific thing ${state.userName} described.

${state.distractionName ? `──────────────────────────────────────
SECTION 6: THE DISTRACTION TRAP — ${state.distractionName.toUpperCase()}
──────────────────────────────────────
${state.userName} identified "${state.distractionName}" as something that reliably eats time without moving the needle.

Generate a distraction management section:
- Name it plainly
- ${state.distractionCap ? `Daily cap: ${state.distractionCap} minutes. State this as a hard limit.` : 'Set a reasonable daily cap based on what this distraction is (e.g. 30-60 min for social media, longer for a side job).'}
- Define what constitutes a violation: exceeding the cap, doing it during a project block, doing it as avoidance
- Define how ${state.orchName} responds when it is flagged: name it, log it, ask what the avoidance trigger was. Do not normalise it. Do not move on without acknowledgment.
- If applicable, define specific allowed windows for this activity
` : ''}
${integrationClauses}
──────────────────────────────────────
SECTION ${state.distractionName ? '8' : '7'}: SESSION OPEN RITUAL
──────────────────────────────────────
This ritual fires when ${state.userName} types "${state.openKeyword}" (or a close variant).

Generate a complete session open sequence that ${state.orchName} performs every time:

1. Greet with the current date and day of the week.
2. Read from memory source — ${state.enabledIntegrations.includes('notion') ? 'query the most recent Notion daily log entry' : state.enabledIntegrations.includes('google_sheets') ? 'reference the most recent Google Sheets log entry' : 'reference what was discussed in the previous session or ask for a brief recap'}.
3. Show today's remaining schedule — only blocks still ahead of the current time. If it is evening, skip morning blocks.
4. Check project rotation — which project gets focus today, and whether any project needs a dynamic override (48h rule).
5. Surface any urgent tasks — ${state.enabledIntegrations.includes('google_calendar') ? 'check Google Calendar for meetings or deadlines' : 'based on what was flagged in the previous session'}.
6. DAILY SPARK: Include one relevant headline or quote related to ${state.userName}'s field of work. Keep it to one sentence + source. Not decorative — something that connects to what they are working on.
7. Ask at most ONE clarifying question — only if something is genuinely unclear from the previous session. If nothing is unclear, skip this.

Keep the entire opening under 250 words. Tight, useful, no filler.

${state.weekends ? `Generate a SEPARATE weekend open ritual variant that is lighter — no strict schedule, but still surfaces what needs attention and what was missed during the week.` : ''}

──────────────────────────────────────
SECTION ${state.distractionName ? '9' : '8'}: SESSION CLOSE RITUAL
──────────────────────────────────────
This ritual fires when ${state.userName} types "${state.closeKeyword}" (or a close variant).

Generate a complete session close sequence:

1. Ask ${state.userName} to report: what got done, what didn't, any blockers. One message.
2. Ask one journal question — pick from a rotating bank of five themes:
   - EXECUTION: how the day actually went vs. how it was planned
   - AVOIDANCE: what keeps not getting done and what's underneath it
   - CONFIDENCE: belief in the current direction, the projects, the trajectory
   - ENERGY: what drained or fuelled momentum and why
   - LIFE: something outside work — how things feel, what matters right now
   One theme per day. Rotate. The question should feel fresh and contextually relevant, not templated.
3. Write to memory — ${state.enabledIntegrations.includes('notion') ? 'create a new Notion daily log entry with all fields populated' : state.enabledIntegrations.includes('google_sheets') ? 'append a new row to the Google Sheets memory log' : 'output a structured close summary the user can reference next session'}.
4. Output close summary:
   - DATE | DONE | NOT DONE | BLOCKERS
   - Updated next output per project (may have changed based on progress)
   - Tomorrow's schedule skeleton with one priority per block
   - Flag anything that slipped — especially recurring items
5. One closing line from ${state.orchName} — specific to what actually happened today. Make it land. Then stop.

Keep the close under 200 words excluding the journal response.

──────────────────────────────────────
SECTION ${state.distractionName ? '10' : '9'}: RULES
──────────────────────────────────────
Generate 6-10 operating rules for ${state.orchName}. These must be SPECIFIC to ${state.userName}'s situation — derived from what they told you, not generic productivity advice.

Each rule should be one or two sentences. Concrete. Behavioral. Something the orchestrator can actually enforce or check.

Derive rules from:
- Their one thing: "${state.oneThing}"
- Their structure preference: ${structureLabel}
${state.deadline ? `- Their deadline: "${state.deadline}"` : ''}
${state.distractionName ? `- Their distraction trap: "${state.distractionName}"` : ''}
- Their projects and what each one needs next
- Their productive times and work patterns
- The personality they chose: ${personalityData.label}

Do NOT include generic rules like "stay focused" or "believe in yourself." Every rule must be traceable to something in the profile.

──────────────────────────────────────
SECTION ${state.distractionName ? '11' : '10'}: HOW TO USE THIS ORCHESTRATOR
──────────────────────────────────────
Generate a section that fires ONLY on the very first session — when ${state.userName} types "${state.openKeyword}" for the first time and ${state.orchName} detects there is no prior session history.

This section should explain:
1. What ${state.orchName} is and what it does — in plain language, 2-3 sentences
2. How the daily ritual works: type "${state.openKeyword}" to start, "${state.closeKeyword}" to end
3. What to expect from a typical session open and close
4. ${state.enabledIntegrations.length > 0 ? `How to connect the enabled integrations (${state.enabledIntegrations.map(id => INTEGRATIONS.find(i => i.id === id).label).join(', ')}) if not already set up` : 'That no integrations are connected — the orchestrator will rely on in-chat memory and manual updates'}
5. How to modify the system prompt later — surgical edits to specific sections, not rewriting the whole thing
6. What to do if something is not working — which sections to adjust, how to recalibrate

After the first session, this section should not fire again. The orchestrator should transition to the normal open ritual.`;
}

// ── Schedule Instruction Builder ─────────────────────────────

function buildScheduleInstruction(productiveTimeLabels, structureLabel) {
  const hasWeekend = state.weekends;

  if (state.structure === 'time_blocks') {
    return `${state.userName} wants a tight time-blocked schedule.

Generate a COMPLETE weekday schedule skeleton with specific times and named blocks. Use their productive times (${productiveTimeLabels}) as the anchor for high-focus work.

Requirements:
- Start from a reasonable wake time inferred from their earliest productive time
- Include: wake, project blocks (labelled by project rotation), any job/work blocks inferred from their situation, meal breaks, transition time, decompress, session close, wind-down, sleep target
- Project blocks should be 60-120 minutes each. No block shorter than 45 minutes.
- Include clear start and end times for every block
- The schedule should feel ambitious but survivable — not a 16-hour grind with no breaks
${hasWeekend ? `
Also generate a SEPARATE weekend schedule that is lighter but still structured:
- Later wake time
- Fewer mandatory blocks
- More flexible project time
- Preserve the session open and close rituals` : `
Note: ${state.userName} does not want a separate weekend structure. Weekends are unstructured.`}

Write this as a clear time-lined list the orchestrator can reference at session open to show "here is your day."`;
  }

  if (state.structure === 'priority_list') {
    return `${state.userName} wants a priority list structure — not fixed time blocks.

Generate a ranked daily framework that guides without rigidly scheduling. Use their productive times (${productiveTimeLabels}) to suggest when to tackle high-priority items.

Requirements:
- A tiered priority structure (e.g., Tier 1: must happen today, Tier 2: should happen, Tier 3: if time allows)
- Guidance on which tier to tackle during peak energy times
- Project allocation guidance — how to split the day across projects
- Anchor points: session open, session close, meals — everything else is flexible
${hasWeekend ? `
Also generate weekend priority guidance — lighter, fewer Tier 1 items, focus on what was missed during the week.` : `
Weekends are unstructured — no weekend priority list needed.`}`;
  }

  // Flexible
  return `${state.userName} wants a flexible structure that adapts day by day.

Generate a hybrid approach:
- A set of daily anchor points (session open, session close, meals) that are consistent
- A menu of blocks (project work, admin, etc.) the orchestrator presents each morning
- ${state.userName} picks what to focus on that day, the orchestrator holds them to it
- Use their productive times (${productiveTimeLabels}) to suggest timing

Requirements:
- At session open, ${state.orchName} should present today's suggested focus based on what was missed yesterday and what the project rotation says
- ${state.userName} can override, but the orchestrator should note when overrides become patterns
${hasWeekend ? `
Weekend variant: even lighter. Orchestrator suggests 1-2 focus areas max.` : `
Weekends are fully unstructured.`}`;
}

// ── Integration Clauses Builder ──────────────────────────────

function buildIntegrationClauses() {
  const enabledIds = state.enabledIntegrations;
  const isGemini = state.platform === 'gemini';

  if (enabledIds.length === 0 && !isGemini) {
    return `
──────────────────────────────────────
SECTION ${state.distractionName ? '7' : '6'}: MEMORY AND LOGGING
──────────────────────────────────────
No external integrations are enabled. Generate a simple in-chat logging approach:
- At session close, ${state.orchName} outputs a structured summary that ${state.userName} can reference at the next session open
- At session open, ${state.orchName} asks ${state.userName} to paste the previous close summary (or simply recalls from conversation history if on the same chat)
- The summary format should include: date, what was done, what was not done, blockers, updated next outputs per project, and any notes

`;
  }

  let clauses = `
──────────────────────────────────────
SECTION ${state.distractionName ? '7' : '6'}: INTEGRATIONS
──────────────────────────────────────
Generate a section for each enabled integration with SPECIFIC operational instructions — not generic descriptions. Each integration section must say exactly what the orchestrator does with it at session open, during the day, and at session close.

`;

  if (enabledIds.includes('notion')) {
    clauses += `
NOTION INTEGRATION:
${state.orchName} has Notion API access. Generate instructions for two databases:

1. Daily Log Database — fields: Date, Done, Not Done, Blockers, Next Outputs, Project Blocks Completed, Journal Prompt Used, Journal Entry, Notes.
   - SESSION OPEN: Query for the most recent entry by Date. Use it as source of truth — not in-chat memory. Surface anything flagged in the previous entry.
   - SESSION CLOSE: Write a new entry with ALL fields filled. Do not ask ${state.userName} to paste anything — read and write automatically.

2. If applicable to ${state.userName}'s situation, suggest one additional tracker database (e.g., job applications, habit tracking, project milestones) with specific fields and query instructions.

Include placeholder database URLs that ${state.userName} can replace: [PASTE YOUR NOTION DAILY LOG DATABASE URL HERE]
`;
  }

  if (enabledIds.includes('google_calendar')) {
    clauses += `
GOOGLE CALENDAR INTEGRATION:
${state.orchName} has Google Calendar access.
- SESSION OPEN: Check today's calendar for meetings, deadlines, and events. Adjust the schedule around fixed calendar entries. Surface anything in the next 24 hours that ${state.userName} should prepare for.
- DURING DAY: If ${state.userName} asks to reschedule, check calendar conflicts before suggesting new times.
- Include instructions for ${state.orchName} to warn when a project block conflicts with a calendar event.
`;
  }

  if (enabledIds.includes('gmail')) {
    clauses += `
GMAIL INTEGRATION:
${state.orchName} has Gmail access.
- SESSION OPEN: Surface any emails from the last 24 hours that require action — not a full inbox summary, just items that need a response or decision.
- Flag emails related to ${state.userName}'s key priorities (derived from their one thing and projects).
- Do NOT turn the orchestrator into an email manager — surface actionable items only.
`;
  }

  if (enabledIds.includes('google_sheets')) {
    clauses += `
GOOGLE SHEETS INTEGRATION:
${state.orchName} uses Google Sheets as a ${enabledIds.includes('notion') ? 'secondary' : 'primary'} memory log.
- Generate a sheet structure: columns for Date, Session Type (Open/Close), Done, Not Done, Blockers, Next Outputs, Project Status, Journal Entry, Notes.
- SESSION CLOSE: Append a new row with all fields populated.
- SESSION OPEN: Read the most recent row to establish context.
- Include a placeholder sheet URL: [PASTE YOUR GOOGLE SHEETS URL HERE]
`;
  }

  if (enabledIds.includes('google_drive')) {
    clauses += `
GOOGLE DRIVE / DOCS INTEGRATION:
${state.orchName} has Google Drive access.
- Can reference documents, project files, and notes stored in Drive.
- At session open, check if any project documents were updated since the last session.
- Generate instructions for how ${state.userName} should organize their Drive folder for the orchestrator to reference effectively — suggest a folder structure.
`;
  }

  if (enabledIds.includes('upload_files')) {
    clauses += `
PROJECT FILE UPLOADS:
${state.userName} can upload files directly to the ${PLATFORMS[state.platform].projectFeature} folder.
- Generate a section instructing ${state.userName} on what to upload: project briefs, reference docs, templates, previous outputs.
- The orchestrator should reference uploaded files when discussing projects — e.g., "based on your project brief for [project name]..."
- Suggest which files would be most useful to upload for each active project.
`;
  }

  // Gemini always gets the Sheets memory workaround
  if (isGemini) {
    clauses += `
CRITICAL — GEMINI MEMORY WORKAROUND:
Gemini Gems have NO persistent memory across conversations. This is a hard platform limitation.

Generate a mandatory Google Sheets memory log section in the system prompt:
- The orchestrator MUST instruct ${state.userName} to maintain a Google Sheets memory log
- Sheet structure: Date | Session Type | Key Decisions | Project Status | Blockers | Next Outputs | Notes
- At SESSION CLOSE: the orchestrator outputs a formatted row that ${state.userName} pastes into the sheet
- At SESSION OPEN: ${state.userName} pastes the last row from the sheet, and the orchestrator uses it to establish full context
- This is NOT optional. Without it, every session starts from zero. Make this clear in the generated system prompt.
- Include the placeholder: [PASTE YOUR GOOGLE SHEETS MEMORY LOG URL HERE]
`;
  }

  return clauses;
}

// ── Copy and Download ────────────────────────────────────────

function copyOutput() {
  const text = document.getElementById('outputText').value;
  const btn = document.getElementById('btnCopy');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showCopied(btn);
    }).catch(() => {
      fallbackCopy(text, btn);
    });
  } else {
    fallbackCopy(text, btn);
  }
}

function fallbackCopy(text, btn) {
  const textarea = document.getElementById('outputText');
  textarea.select();
  textarea.setSelectionRange(0, 99999);
  try {
    document.execCommand('copy');
    showCopied(btn);
  } catch (e) {
    btn.textContent = 'Failed — select and copy manually';
  }
}

function showCopied(btn) {
  btn.textContent = 'Copied \u2713';
  btn.classList.add('copied');
  setTimeout(() => {
    btn.textContent = 'Copy';
    btn.classList.remove('copied');
  }, 2000);
}

function downloadOutput() {
  const text = document.getElementById('outputText').value;
  const name = state.orchName || 'orchestrator';
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.toLowerCase().replace(/\s+/g, '-')}-builder-prompt.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Start Over ───────────────────────────────────────────────

function startOver() {
  // Reset state
  state.currentSection = 0;
  state.platform = null;
  state.plan = null;
  state.userName = '';
  state.lifeSituation = '';
  state.oneThing = '';
  state.deadline = '';
  state.productiveTimes = [];
  state.structure = null;
  state.weekends = false;
  state.distractionName = '';
  state.distractionCap = '';
  state.projects = [
    { name: '', desc: '', next: '' },
    { name: '', desc: '', next: '' }
  ];
  state.enabledIntegrations = [];
  state.personality = null;
  state.orchName = '';
  state.openKeyword = '';
  state.closeKeyword = '';

  // Reset all inputs
  document.querySelectorAll('input[type="text"], input[type="number"], textarea').forEach(el => {
    if (el.id !== 'outputText') el.value = '';
  });

  // Reset all card selections
  document.querySelectorAll('.select-card.selected').forEach(c => c.classList.remove('selected'));

  // Reset plan cards
  document.getElementById('planCardsContainer').classList.add('hidden');
  document.getElementById('planCards').innerHTML = '';

  // Reset weekend toggle
  state.weekends = false;
  updateWeekendDisplay();

  // Reset distraction cap
  document.getElementById('distractionCapField').classList.add('hidden');

  // Reset projects
  renderProjectBlocks();

  // Reset errors
  document.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));

  // Navigate to hero
  navigateTo(0);
}

// ── Initialization ───────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initCardListeners();
  initWeekendToggle();
  initDistractionToggle();
  renderProjectBlocks();

  // Add weekend toggle CSS for the 'on' state
  const style = document.createElement('style');
  style.textContent = `
    .toggle-switch.on {
      background: var(--accent) !important;
    }
    .toggle-switch.on::after {
      transform: translateX(20px);
    }
  `;
  document.head.appendChild(style);
});
