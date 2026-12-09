/**
 * WasteLens — AI-Based Waste Classification System
 * Real-Time Client-Side Computer Vision & Smart Material Ontology
 */

import { classifyWasteImage, ensureImageLoaded, initNeuralEngine } from './aiEngine.js';
import { QUICK_CONFIRM_OPTIONS, overrideResultWithRule } from './wasteOntology.js';

const DEMO_SAMPLES = [
  {
    id: 'banana-peel',
    name: 'Banana Peel',
    src: 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Banana_peel.jpg',
  },
  {
    id: 'plastic-water-bottle',
    name: 'Plastic Water Bottle',
    src: './samples/plastic-water-bottle.jpg',
  },
  {
    id: 'aluminum-soda-can',
    name: 'Aluminum Soda Can',
    src: './samples/aluminum-soda-can.jpg',
  },
  {
    id: 'styrofoam-cup',
    name: 'Styrofoam Cup',
    src: './samples/styrofoam-cup.jpg',
  },
  {
    id: 'lithium-battery',
    name: 'Lithium Battery',
    src: 'https://upload.wikimedia.org/wikipedia/commons/9/99/Lithium-Ionen-Accumulator.jpg',
  },
  {
    id: 'cardboard-box',
    name: 'Cardboard Box',
    src: './samples/cardboard-box.jpg',
  },
  {
    id: 'botox-humour',
    name: 'Botox (Bonus)',
    src: './samples/botox-humour.jpg',
    isBonus: true,
  },
];

// DOM References
const bokehLayer = document.getElementById('bokehLayer');
const sparkleLayer = document.getElementById('sparkleLayer');
const bubbleLayer = document.getElementById('bubbleLayer');
const snowLayer = document.getElementById('snowLayer');
const statusOrb = document.getElementById('statusOrb');
const engineStatusText = document.getElementById('engineStatusText');
const modelProgressTrack = document.getElementById('modelProgressTrack');
const modelProgressFill = document.getElementById('modelProgressFill');
const backendTag = document.getElementById('backendTag');

const chimeToggleBtn = document.getElementById('chimeToggleBtn');
const chimeLabel = document.getElementById('chimeLabel');
const muteCross1 = document.getElementById('muteCross1');
const muteCross2 = document.getElementById('muteCross2');

const dropzoneStage = document.getElementById('dropzoneStage');
const dropzoneEmpty = document.getElementById('dropzoneEmpty');
const fileInput = document.getElementById('fileInput');
const browseFileBtn = document.getElementById('browseFileBtn');
const replaceImageBtn = document.getElementById('replaceImageBtn');
const rescanBtn = document.getElementById('rescanBtn');

const activeViewportWrap = document.getElementById('activeViewportWrap');
const hydroViewport = document.getElementById('hydroViewport');
const activePreviewImg = document.getElementById('activePreviewImg');
const activeItemName = document.getElementById('activeItemName');
const samplesGrid = document.getElementById('samplesGrid');

const standbyState = document.getElementById('standbyState');
const scanningState = document.getElementById('scanningState');
const resultsContent = document.getElementById('resultsContent');

const categoryBadge = document.getElementById('categoryBadge');
const categoryBadgeIcon = document.getElementById('categoryBadgeIcon');
const categoryBadgeText = document.getElementById('categoryBadgeText');
const uncertainBadge = document.getElementById('uncertainBadge');
const metadataAssistBadge = document.getElementById('metadataAssistBadge');
const inferenceTimeChip = document.getElementById('inferenceTimeChip');
const materialTitle = document.getElementById('materialTitle');

const quickConfirmBar = document.getElementById('quickConfirmBar');
const quickConfirmPills = document.getElementById('quickConfirmPills');
const rawDetectionsList = document.getElementById('rawDetectionsList');

const pctBio = document.getElementById('pctBio');
const pctRecyc = document.getElementById('pctRecyc');
const pctNonRecyc = document.getElementById('pctNonRecyc');
const barBio = document.getElementById('barBio');
const barRecyc = document.getElementById('barRecyc');
const barNonRecyc = document.getElementById('barNonRecyc');

const tabButtons = Array.from(document.querySelectorAll('.aero-tab-btn'));
const tabPanelContent = document.getElementById('tabPanelContent');
const pipelineTelemetry = document.getElementById('pipelineTelemetry');

const totalSortedCount = document.getElementById('totalSortedCount');
const totalCo2Saved = document.getElementById('totalCo2Saved');
const segBio = document.getElementById('segBio');
const segRecyc = document.getElementById('segRecyc');
const segNonRecyc = document.getElementById('segNonRecyc');
const dockHistory = document.getElementById('dockHistory');

const openHowItWorksBtn = document.getElementById('openHowItWorksBtn');
const howItWorksModal = document.getElementById('howItWorksModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalDoneBtn = document.getElementById('modalDoneBtn');
const ecoBins = Array.from(document.querySelectorAll('#ecoBinsTrio .eco-bin'));

// App State
const state = {
  activeSampleId: null,
  activeImageSrc: null,
  activeTitle: '',
  activeHistoryId: null,
  currentTab: 'disposal',
  currentResult: null,
  isScanning: false,
  scanToken: 0,
  chimeEnabled: false,
  audioCtx: null,
  history: [],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Soft Frutiger Aero glass-water marimba chime via Web Audio API (muted by default).
 */
function playAeroChime(category = 'recyclable') {
  if (!state.chimeEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!state.audioCtx) {
      state.audioCtx = new AudioCtx();
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }

    const now = state.audioCtx.currentTime;
    const notes =
      category === 'biodegradable'
        ? [523.25, 659.25, 783.99] // C5 - E5 - G5
        : category === 'recyclable'
        ? [587.33, 739.99, 880.0] // D5 - F#5 - A5
        : [440.0, 523.25, 659.25]; // A4 - C5 - E5

    notes.forEach((freq, idx) => {
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.065, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.42);

      osc.connect(gain);
      gain.connect(state.audioCtx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.45);
    });
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

/**
 * Populate living Frutiger Aero floating bubbles and soft aqua bokeh orbs.
 */
function spawnAtmosphericEffects() {
  const bubbleFrag = document.createDocumentFragment();
  for (let i = 0; i < 18; i++) {
    const b = document.createElement('div');
    b.className = 'aero-bubble';
    const size = 14 + Math.round(Math.random() * 48);
    b.style.width = `${size}px`;
    b.style.height = `${size}px`;
    b.style.left = `${Math.round(Math.random() * 96)}%`;
    b.style.setProperty('--dur', `${(13 + Math.random() * 14).toFixed(1)}s`);
    b.style.setProperty('--delay', `${(-Math.random() * 18).toFixed(1)}s`);
    b.style.setProperty('--drift', `${Math.round((Math.random() - 0.5) * 70)}px`);
    bubbleFrag.appendChild(b);
  }
  bubbleLayer.appendChild(bubbleFrag);

  const bokehFrag = document.createDocumentFragment();
  for (let i = 0; i < 8; i++) {
    const orb = document.createElement('div');
    orb.className = 'bokeh-orb';
    const size = 80 + Math.round(Math.random() * 110);
    orb.style.width = `${size}px`;
    orb.style.height = `${size}px`;
    orb.style.left = `${Math.round(Math.random() * 92)}%`;
    orb.style.top = `${Math.round(Math.random() * 88)}%`;
    orb.style.setProperty('--dur', `${(16 + Math.random() * 12).toFixed(1)}s`);
    orb.style.setProperty('--delay', `${(-Math.random() * 14).toFixed(1)}s`);
    orb.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 60)}px`);
    orb.style.setProperty('--dy', `${Math.round((Math.random() - 0.5) * 50)}px`);
    bokehFrag.appendChild(orb);
  }
  bokehLayer.appendChild(bokehFrag);

  // Subtle Sky Star Sparkles
  if (sparkleLayer) {
    const sparkleFrag = document.createDocumentFragment();
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('div');
      s.className = 'sky-sparkle';
      const size = 10 + Math.round(Math.random() * 12);
      s.style.width = `${size}px`;
      s.style.height = `${size}px`;
      s.style.left = `${Math.round(Math.random() * 96)}%`;
      s.style.top = `${Math.round(Math.random() * 82)}%`;
      s.style.setProperty('--dur', `${(3.2 + Math.random() * 3.5).toFixed(1)}s`);
      s.style.setProperty('--delay', `${(-Math.random() * 5).toFixed(1)}s`);
      s.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"/></svg>`;
      sparkleFrag.appendChild(s);
    }
    sparkleLayer.appendChild(sparkleFrag);
  }

  // Winter Snowfall Effect (gentle soft snow chunks + crystal flakes)
  if (snowLayer) {
    const snowFrag = document.createDocumentFragment();
    for (let i = 0; i < 36; i++) {
      const flake = document.createElement('div');
      const isCrystal = i % 4 === 0;
      flake.className = isCrystal ? 'aero-snow flake-crystal' : 'aero-snow';

      const size = isCrystal ? 15 + Math.round(Math.random() * 9) : 7 + Math.round(Math.random() * 9);
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${Math.round(Math.random() * 98)}%`;
      flake.style.setProperty('--dur', `${(11 + Math.random() * 12).toFixed(1)}s`);
      flake.style.setProperty('--delay', `${(-Math.random() * 22).toFixed(1)}s`);
      flake.style.setProperty('--sway', `${Math.round((Math.random() - 0.5) * 76)}px`);
      flake.style.setProperty('--alpha', (0.55 + Math.random() * 0.4).toFixed(2));

      if (isCrystal) {
        flake.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="3.3" y1="7" x2="20.7" y2="17"/><line x1="20.7" y1="7" x2="3.3" y2="17"/><polyline points="9 5 12 7.5 15 5"/><polyline points="9 19 12 16.5 15 19"/></svg>`;
      }

      snowFrag.appendChild(flake);
    }
    snowLayer.appendChild(snowFrag);
  }
}

/**
 * Render the 6 one-click glossy sample cards.
 */
function renderDemoSamples() {
  samplesGrid.innerHTML = '';
  DEMO_SAMPLES.forEach((sample) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = sample.isBonus ? 'sample-card bonus-card' : 'sample-card';
    btn.dataset.sampleId = sample.id;
    btn.setAttribute('aria-label', `Classify ${sample.name}`);

    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'sample-thumb-wrap';

    const img = document.createElement('img');
    img.crossOrigin = 'anonymous';
    img.src = sample.src;
    img.alt = sample.name;
    img.loading = 'eager';

    const label = document.createElement('span');
    label.textContent = sample.name;

    thumbWrap.appendChild(img);
    btn.appendChild(thumbWrap);
    btn.appendChild(label);

    if (sample.isBonus) {
      const tag = document.createElement('em');
      tag.className = 'bonus-tag';
      tag.textContent = 'Humour Easter Egg';
      btn.appendChild(tag);
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      loadAndAnalyzeImage(sample.src, sample.name, sample.id);
    });

    samplesGrid.appendChild(btn);
  });
}

function updateActiveSampleHighlight(sampleId) {
  const cards = samplesGrid.querySelectorAll('.sample-card');
  cards.forEach((card) => {
    card.classList.toggle('active', card.dataset.sampleId === sampleId);
  });
}

/**
 * Pre-warm TensorFlow.js MobileNet on page init with glossy progress bar & backend telemetry.
 */
async function warmUpModel() {
  try {
    await initNeuralEngine(({ percent, stage, backend }) => {
      modelProgressFill.style.width = `${percent}%`;
      const upperBackend = backend ? backend.toUpperCase() : 'WEBGL';
      backendTag.textContent = `${upperBackend} • 224×224×3`;

      if (percent >= 100) {
        engineStatusText.textContent = `MobileNet Ready • ${upperBackend} • 224×224×3`;
        statusOrb.classList.add('ready');
        setTimeout(() => {
          modelProgressTrack.classList.add('hidden');
        }, 650);
      } else {
        engineStatusText.textContent = stage;
      }
    });
  } catch (err) {
    statusOrb.classList.add('error');
    engineStatusText.textContent = 'Neural Engine Error — Check network for TF.js CDN';
    console.error('Model warmup error:', err);
  }
}

/**
 * Load image into the hydro-optic viewport, wait for onLoad, run live MobileNet CNN.
 */
async function loadAndAnalyzeImage(src, title, sampleId = null, existingHistoryEntry = null) {
  const myToken = ++state.scanToken;
  state.activeSampleId = sampleId;
  state.activeImageSrc = src;
  state.activeTitle = title;
  updateActiveSampleHighlight(sampleId);

  dropzoneEmpty.style.display = 'none';
  activeViewportWrap.style.display = 'block';
  dropzoneStage.classList.add('has-image');
  activeItemName.textContent = title;

  // Important: set crossOrigin BEFORE setting src so canvas/WebGL reads never taint
  activePreviewImg.crossOrigin = 'anonymous';
  if (activePreviewImg.src !== src) {
    activePreviewImg.src = src;
  }

  // If revisiting a scanned item from the bottom dock, display cached analysis smoothly
  if (existingHistoryEntry) {
    hydroViewport.classList.remove('scanning');
    state.isScanning = false;
    state.activeHistoryId = existingHistoryEntry.id;
    displayClassificationResult(existingHistoryEntry.result, false);
    highlightHistoryThumb(existingHistoryEntry.id);
    return;
  }

  // Trigger Hydro-Optic Scan Animation
  state.isScanning = true;
  hydroViewport.classList.add('scanning');
  standbyState.style.display = 'none';
  resultsContent.style.display = 'none';
  scanningState.style.display = 'flex';

  try {
    await ensureImageLoaded(activePreviewImg);

    const [result] = await Promise.all([
      classifyWasteImage(activePreviewImg, title),
      sleep(850),
    ]);

    if (myToken !== state.scanToken) return;

    hydroViewport.classList.remove('scanning');
    state.isScanning = false;

    const historyId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    state.activeHistoryId = historyId;

    displayClassificationResult(result, true, {
      id: historyId,
      title,
      src,
      sampleId,
      result,
    });

    playAeroChime(result.category);
  } catch (err) {
    if (myToken !== state.scanToken) return;
    hydroViewport.classList.remove('scanning');
    state.isScanning = false;
    scanningState.style.display = 'none';
    standbyState.style.display = 'flex';
    standbyState.querySelector('h3').textContent = 'Vision Scan Interrupted';
    standbyState.querySelector('p').textContent =
      err?.message || 'Unable to decode image for TensorFlow.js analysis. Try another JPG/PNG image.';
    console.error('Classification error:', err);
  }
}

/**
 * Render classification badge, guardrail controls, raw detections, liquid bars, 3-tab guide, and pipeline telemetry.
 */
function displayClassificationResult(result, recordInHistory = true, historyEntry = null) {
  state.currentResult = result;
  standbyState.style.display = 'none';
  scanningState.style.display = 'none';

  // Retrigger crisp reveal animation
  resultsContent.style.display = 'none';
  void resultsContent.offsetWidth;
  resultsContent.style.display = 'block';

  const {
    categoryMeta,
    materialType,
    distribution,
    rawDetections,
    inferenceMs,
    backend,
    tensorShape,
    isLowConfidence,
    assistedByMetadata,
    confirmedRuleId,
  } = result;

  backendTag.textContent = `${backend} • ${tensorShape}`;

  // 3D Glossy Category Badge
  categoryBadge.className = `category-badge-3d ${categoryMeta.badgeClass} specular-sheen`;
  categoryBadgeIcon.innerHTML = getCategoryBadgeIcon(categoryMeta.id);
  categoryBadgeText.textContent = categoryMeta.label;
  inferenceTimeChip.textContent = `${inferenceMs} ms`;
  materialTitle.textContent = materialType;

  // Uncertain Match & Metadata Assist Badges
  uncertainBadge.style.display = isLowConfidence ? 'inline-flex' : 'none';
  metadataAssistBadge.style.display = assistedByMetadata ? 'inline-flex' : 'none';

  // Quick-Confirm Material 1-Row Selector when confidence < 30% or previously overridden
  if (isLowConfidence || confirmedRuleId) {
    quickConfirmBar.style.display = 'block';
    renderQuickConfirmPills(confirmedRuleId);
  } else {
    quickConfirmBar.style.display = 'none';
  }

  // Raw AI Vision Detections
  rawDetectionsList.innerHTML = '';
  rawDetections.forEach((det) => {
    const chip = document.createElement('span');
    chip.className = 'raw-chip mono';
    chip.textContent = `${det.label} (${det.confidence.toFixed(1)}%)`;
    rawDetectionsList.appendChild(chip);
  });

  // Reset & Animate Liquid-Fill Confidence Bars
  barBio.style.width = '0%';
  barRecyc.style.width = '0%';
  barNonRecyc.style.width = '0%';

  pctBio.textContent = `${distribution.biodegradable.toFixed(1)}%`;
  pctRecyc.textContent = `${distribution.recyclable.toFixed(1)}%`;
  pctNonRecyc.textContent = `${distribution['non-recyclable'].toFixed(1)}%`;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      barBio.style.width = `${distribution.biodegradable}%`;
      barRecyc.style.width = `${distribution.recyclable}%`;
      barNonRecyc.style.width = `${distribution['non-recyclable']}%`;
    });
  });

  // Render active tab & pipeline telemetry footer
  if (result.isUnrecognized) {
    state.currentTab = 'disposal';
  }
  ecoBins.forEach((bin) => {
    bin.classList.toggle('active-bin', bin.dataset.bin === result.category);
  });
  renderActiveTab();
  pipelineTelemetry.textContent = `AI Pipeline • Backend: ${backend} | Input Tensor: ${tensorShape} | Inference: ${inferenceMs} ms`;

  // Push to Bottom Impact Dock if new scan
  if (recordInHistory && historyEntry) {
    state.history.unshift(historyEntry);
    updateBottomImpactDock(historyEntry.id);
  }
}

/**
 * Render the 1-row "Tap to Confirm Material" selector pills.
 */
function renderQuickConfirmPills(confirmedRuleId) {
  quickConfirmPills.innerHTML = '';
  QUICK_CONFIRM_OPTIONS.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'confirm-chip-btn';
    if (confirmedRuleId === opt.id) {
      btn.classList.add('selected');
    }
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      if (!state.currentResult) return;
      const updated = overrideResultWithRule(state.currentResult, opt.id);
      const activeEntry = state.history.find((h) => h.id === state.activeHistoryId);
      if (activeEntry) {
        activeEntry.result = updated;
      }
      displayClassificationResult(updated, false);
      updateBottomImpactDock(state.activeHistoryId);
    });
    quickConfirmPills.appendChild(btn);
  });
}

function getCategoryBadgeIcon(categoryId) {
  if (categoryId === 'biodegradable') {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
  }
  if (categoryId === 'recyclable') {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/></svg>`;
  }
  if (categoryId === 'unrecognized') {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
  }
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
}

function getBinSvg() {
  return `
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6"/>
      <path d="M14 11v6"/>
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  `;
}

/**
 * Render the selected tab inside the 3-Tab Disposal Guide.
 */
function renderActiveTab() {
  const r = state.currentResult;
  if (!r) return;

  tabButtons.forEach((btn) => {
    const active = btn.dataset.tab === state.currentTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  if (state.currentTab === 'disposal') {
    const binBg =
      r.category === 'biodegradable'
        ? 'linear-gradient(180deg, #6ee7b7, #059669)'
        : r.category === 'recyclable'
        ? 'linear-gradient(180deg, #7dd3fc, #0284c7)'
        : r.category === 'unrecognized'
        ? 'linear-gradient(180deg, #cbd5e1, #475569)'
        : 'linear-gradient(180deg, #fdba74, #dc2626)';

    const warningHtml = r.safetyWarning
      ? `<div class="safety-warning-box" role="alert">
           <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" style="flex-shrink:0; margin-top:1px;">
             <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
             <line x1="12" y1="9" x2="12" y2="13"/>
             <line x1="12" y1="17" x2="12.01" y2="17"/>
           </svg>
           <span>${r.safetyWarning}</span>
         </div>`
      : '';

    tabPanelContent.innerHTML = `
      <div class="bin-banner">
        <div class="glossy-bin-icon" style="background: ${binBg};">
          ${getBinSvg()}
        </div>
        <div>
          <h4>${r.categoryMeta.binName}</h4>
          <p>${r.categoryMeta.binSubtitle}</p>
        </div>
      </div>
      ${warningHtml}
      <ol class="steps-list">
        ${r.disposalSteps
          .map(
            (step, idx) => `
          <li>
            <span class="step-num">${idx + 1}</span>
            <span>${step}</span>
          </li>`
          )
          .join('')}
      </ol>
    `;
  } else if (state.currentTab === 'impact') {
    tabPanelContent.innerHTML = `
      <div class="impact-cards-grid">
        <div class="impact-metric-box full">
          <label>Decomposition &amp; Recovery Timeline</label>
          <p>${r.ecoImpact.decomposition}</p>
        </div>
        <div class="impact-metric-box">
          <label>Estimated CO₂ Impact</label>
          <p class="mono" style="color: #059669;">${r.ecoImpact.co2Label}</p>
        </div>
        <div class="impact-metric-box">
          <label>Water &amp; Resource Conservation</label>
          <p>${r.ecoImpact.resourceStat}</p>
        </div>
      </div>
    `;
  } else {
    tabPanelContent.innerHTML = `
      <div class="upcycle-card">
        <div class="upcycle-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
            <path d="M19 3v4"/>
            <path d="M21 5h-4"/>
          </svg>
        </div>
        <div>
          <h4>Circular Reuse &amp; Upcycle Idea</h4>
          <p>${r.reuseIdea}</p>
        </div>
      </div>
    `;
  }
}

/**
 * Update the bottom Frutiger Aero Impact Counter & clickable thumbnail dock.
 */
function updateBottomImpactDock(activeHistoryId = null) {
  const total = state.history.length;

  let co2Sum = 0;
  let bioCount = 0;
  let recycCount = 0;
  let nonRecycCount = 0;

  state.history.forEach((item) => {
    co2Sum += item.result.ecoImpact.co2SavedKg || 0;
    if (item.result.category === 'biodegradable') bioCount++;
    else if (item.result.category === 'recyclable') recycCount++;
    else if (item.result.category === 'non-recyclable') nonRecycCount++;
  });

  const validSortedCount = bioCount + recycCount + nonRecycCount;
  totalSortedCount.textContent = String(validSortedCount);
  totalCo2Saved.textContent = `${co2Sum.toFixed(2)} kg`;

  if (validSortedCount > 0) {
    segBio.style.width = `${(bioCount / validSortedCount) * 100}%`;
    segRecyc.style.width = `${(recycCount / validSortedCount) * 100}%`;
    segNonRecyc.style.width = `${(nonRecycCount / validSortedCount) * 100}%`;
  } else {
    segBio.style.width = '0%';
    segRecyc.style.width = '0%';
    segNonRecyc.style.width = '0%';
  }

  dockHistory.innerHTML = '';
  if (total === 0) {
    dockHistory.innerHTML = `<span class="dock-empty-hint">Scanned items appear here for instant replay</span>`;
    return;
  }

  state.history.slice(0, 14).forEach((entry) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-thumb-btn';
    if (entry.id === activeHistoryId) {
      btn.classList.add('active');
    }
    btn.dataset.historyId = entry.id;
    btn.title = `${entry.title} — ${entry.result.categoryMeta.shortLabel}`;

    const img = document.createElement('img');
    img.src = entry.src;
    img.alt = entry.title;
    img.crossOrigin = 'anonymous';

    const dot = document.createElement('span');
    dot.className = 'history-dot';
    dot.style.background = entry.result.categoryMeta.binColor;

    btn.appendChild(img);
    btn.appendChild(dot);

    btn.addEventListener('click', () => {
      loadAndAnalyzeImage(entry.src, entry.title, entry.sampleId, entry);
    });

    dockHistory.appendChild(btn);
  });
}

function highlightHistoryThumb(historyId) {
  const btns = dockHistory.querySelectorAll('.history-thumb-btn');
  btns.forEach((b) => {
    b.classList.toggle('active', b.dataset.historyId === historyId);
  });
}

function isSupportedImageFile(file) {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp|avif|jfif)$/i.test(file.name || '');
}

function handleSelectedFile(file) {
  if (!isSupportedImageFile(file)) {
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      loadAndAnalyzeImage(reader.result, file.name, null);
    }
  };
  reader.onerror = () => {
    const fallbackUrl = URL.createObjectURL(file);
    loadAndAnalyzeImage(fallbackUrl, file.name, null);
  };
  reader.readAsDataURL(file);
}

function extractDroppedImage(dataTransfer) {
  if (!dataTransfer) return null;

  // 1. Direct File from OS File Explorer / Desktop
  if (dataTransfer.files && dataTransfer.files.length > 0) {
    return { type: 'file', file: dataTransfer.files[0] };
  }

  // 2. DataTransferItem file fallback
  if (dataTransfer.items && dataTransfer.items.length > 0) {
    for (const item of Array.from(dataTransfer.items)) {
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (f) return { type: 'file', file: f };
      }
    }
  }

  // 3. Dragged web image (from browser tab / Google Images)
  const uri = dataTransfer.getData('text/uri-list') || dataTransfer.getData('text/plain') || '';
  if (/^(https?:\/\/|data:image\/)/i.test(uri.trim())) {
    const cleanUrl = uri.trim().split(/\r?\n/)[0];
    return { type: 'url', url: cleanUrl, name: cleanUrl.split('/').pop()?.split('?')[0] || 'Dragged Image' };
  }

  const html = dataTransfer.getData('text/html') || '';
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && match[1]) {
    return { type: 'url', url: match[1], name: match[1].split('/').pop()?.split('?')[0] || 'Dragged Image' };
  }

  return null;
}

function wireEvents() {
  // Aero Chime Toggle
  chimeToggleBtn.addEventListener('click', () => {
    state.chimeEnabled = !state.chimeEnabled;
    chimeToggleBtn.classList.toggle('on', state.chimeEnabled);
    chimeToggleBtn.setAttribute('aria-pressed', String(state.chimeEnabled));
    chimeLabel.textContent = state.chimeEnabled ? 'Aero Chime: On' : 'Aero Chime: Off';
    muteCross1.style.display = state.chimeEnabled ? 'none' : 'inline';
    muteCross2.style.display = state.chimeEnabled ? 'none' : 'inline';
    if (state.chimeEnabled) {
      playAeroChime('recyclable');
    }
  });

  // Tab switching
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.currentTab = btn.dataset.tab;
      renderActiveTab();
    });
  });

  // Dropzone clicks & keyboard
  browseFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  replaceImageBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  rescanBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (state.activeImageSrc) {
      loadAndAnalyzeImage(state.activeImageSrc, state.activeTitle, state.activeSampleId);
    }
  });

  dropzoneStage.addEventListener('click', () => {
    if (!dropzoneStage.classList.contains('has-image')) {
      fileInput.click();
    }
  });

  dropzoneStage.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !dropzoneStage.classList.contains('has-image')) {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleSelectedFile(file);
      fileInput.value = '';
    }
  });

  // Prevent browser from opening dropped files anywhere on the page
  ['dragenter', 'dragover', 'drop'].forEach((evt) => {
    window.addEventListener(evt, (e) => e.preventDefault(), false);
  });

  // Bulletproof drag-and-drop across uploadPanel & dropzoneStage
  const uploadSection = document.getElementById('uploadPanel') || dropzoneStage;

  const onDragEnterOrOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    dropzoneStage.classList.add('drag-over');
  };

  uploadSection.addEventListener('dragenter', onDragEnterOrOver, false);
  uploadSection.addEventListener('dragover', onDragEnterOrOver, false);

  uploadSection.addEventListener('dragleave', (e) => {
    e.preventDefault();
    if (!e.relatedTarget || !uploadSection.contains(e.relatedTarget)) {
      dropzoneStage.classList.remove('drag-over');
    }
  }, false);

  uploadSection.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzoneStage.classList.remove('drag-over');
    const dropped = extractDroppedImage(e.dataTransfer);
    if (!dropped) return;
    if (dropped.type === 'file') {
      handleSelectedFile(dropped.file);
    } else if (dropped.type === 'url') {
      loadAndAnalyzeImage(dropped.url, dropped.name, null);
    }
  }, false);

  // Also allow pasting an image from clipboard (Ctrl+V)
  document.addEventListener('paste', (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    const file = imgItem?.getAsFile?.();
    if (file) {
      handleSelectedFile(file);
    }
  });

  // Modal controls
  const openModal = () => howItWorksModal.classList.add('open');
  const closeModal = () => howItWorksModal.classList.remove('open');

  openHowItWorksBtn.addEventListener('click', openModal);
  closeModalBtn.addEventListener('click', closeModal);
  modalDoneBtn.addEventListener('click', closeModal);

  howItWorksModal.addEventListener('click', (e) => {
    if (e.target === howItWorksModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && howItWorksModal.classList.contains('open')) {
      closeModal();
    }
  });
}

// Initialize WasteLens
spawnAtmosphericEffects();
renderDemoSamples();
wireEvents();
warmUpModel();
