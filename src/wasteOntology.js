/**
 * WasteLens — AI-Based Waste Classification System
 * Real-Time Client-Side Computer Vision & Smart Material Ontology
 *
 * Maps MobileNet ImageNet top-K detections into 9 precision sub-materials,
 * then rolls up into 3 clean-future waste streams:
 *   1. biodegradable
 *   2. recyclable
 *   3. non-recyclable
 */

export const CATEGORIES = {
  biodegradable: {
    id: 'biodegradable',
    label: 'BIODEGRADABLE',
    shortLabel: 'Biodegradable',
    badgeClass: 'badge-bio',
    binName: 'Green Wet / Organic Bin',
    binSubtitle: 'Compost & Organics Stream',
    binColor: '#10B981',
    accentColor: '#059669',
  },
  recyclable: {
    id: 'recyclable',
    label: 'RECYCLABLE',
    shortLabel: 'Recyclable',
    badgeClass: 'badge-recyc',
    binName: 'Blue Dry Recycling Bin',
    binSubtitle: 'Clean Material Recovery Stream',
    binColor: '#0EA5E9',
    accentColor: '#0284C7',
  },
  'non-recyclable': {
    id: 'non-recyclable',
    label: 'NON-RECYCLABLE / HAZARDOUS',
    shortLabel: 'Non-Recyclable / Hazardous',
    badgeClass: 'badge-nonrecyc',
    binName: 'Red/Black Reject & E-Waste Bin',
    binSubtitle: 'Residual / Special Handling Stream',
    binColor: '#F97316',
    accentColor: '#EA580C',
  },
  unrecognized: {
    id: 'unrecognized',
    label: 'UNRECOGNIZED / NON-WASTE',
    shortLabel: 'Unrecognized',
    badgeClass: 'badge-unrecognized',
    binName: 'No Disposal Bin Assigned',
    binSubtitle: 'Non-waste graphic or out-of-domain image detected',
    binColor: '#64748B',
    accentColor: '#475569',
  },
};

/**
 * 9 Precision Sub-Material Profiles
 */
export const MATERIAL_RULES = [
  // 1. Biodegradable — Produce, Peels & Plant Scraps
  {
    id: 'produce-peels',
    category: 'biodegradable',
    materialType: 'Biodegradable — Produce, Peels & Plant Scraps',
    weight: 1.02,
    binOverrideName: 'Green Wet/Organic Bin or Home Compost Bin',
    binOverrideSubtitle: 'Aerobic Plant Composting Stream',
    safetyWarning: null,
    keywords: [
      'banana', 'orange', 'lemon', 'lime', 'apple', 'granny smith', 'cabbage',
      'head cabbage', 'broccoli', 'strawberry', 'salad', 'leaf', 'leaves',
      'flower', 'daisy', 'cucumber', 'zucchini', 'cauliflower', 'bell pepper',
      'mushroom', 'corn', 'pineapple', 'pomegranate', 'fig', 'jackfruit',
      'custard apple', 'mango', 'watermelon', 'grape', 'peach', 'pear', 'plum',
      'cherry', 'artichoke', 'acorn squash', 'butternut squash',
      'spaghetti squash', 'cardoon', 'acorn', 'hay', 'straw', 'peel',
      'produce', 'plant', 'compost', 'organic', 'rapeseed'
    ],
    disposalSteps: [
      'Place directly into your Green Wet/Organic Bin or Home Compost Bin without plastic bags.',
      'Remove any small produce PLU stickers or rubber bands before composting.',
      'Layer with dry leaves or shredded paper in home piles to maintain balanced aerobic airflow.'
    ],
    ecoImpact: {
      decomposition: '2–6 weeks in aerobic compost vs. 2+ years trapped in anaerobic landfill (releasing methane)',
      co2SavedKg: 0.42,
      co2Label: '0.42 kg CO₂e avoided',
      resourceStat: 'Produces nutrient-rich humus and prevents landfill methane (28× more potent than CO₂)'
    },
    reuseIdea: 'Simmer citrus or banana peels in water for 48 hours to brew potassium-rich liquid plant fertilizer, or add directly to home aerobic compost.'
  },

  // 2. Biodegradable — Meat, Dairy, Bones & Cooked Food
  {
    id: 'meat-cooked-food',
    category: 'biodegradable',
    materialType: 'Biodegradable — Meat, Dairy, Bones & Cooked Food',
    weight: 1.0,
    binOverrideName: 'Municipal Wet Food-Waste Bin or Sealed Landfill Bag',
    binOverrideSubtitle: 'Industrial Anaerobic / High-Temp Digestion Only',
    safetyWarning: 'Do not add to standard backyard compost or DIY plant fertilizer (attracts pests and spreads pathogens).',
    keywords: [
      'meat loaf', 'butcher shop', 'steak', 'beef', 'chicken', 'fish',
      'cheeseburger', 'pizza', 'bread', 'french loaf', 'hotdog', 'soup',
      'consomme', 'ice cream', 'burrito', 'bagel', 'pretzel', 'carbonara',
      'guacamole', 'mashed potato', 'potpie', 'trifle', 'bakery', 'hot pot',
      'meat', 'dairy', 'cheese', 'bone', 'bones', 'cooked', 'pork', 'lamb',
      'turkey', 'salmon', 'tuna', 'shrimp', 'egg', 'eggnog'
    ],
    disposalSteps: [
      'Place in your Municipal Wet Food-Waste Bin (only if your city runs high-temp industrial composting) or a sealed landfill bag.',
      'Do not add to standard backyard compost or DIY plant fertilizer (attracts pests and spreads pathogens).',
      'Drain excess cooking oils separately into a sealed container rather than pouring down sink drains.'
    ],
    ecoImpact: {
      decomposition: '4–10 weeks in industrial digesters vs. 1–5 years in compacted landfill generating methane',
      co2SavedKg: 0.58,
      co2Label: '0.58 kg CO₂e avoided via biogas',
      resourceStat: 'Commercial anaerobic digesters capture food-waste methane to generate clean electricity & heat'
    },
    reuseIdea: 'If still fresh and refrigerated, freeze immediately or repurpose leftovers into stock/broth; never use raw or spoiled meat for plant fertilizer.'
  },

  // 3. Biodegradable — Clean Paper, Wood & Natural Fibers
  {
    id: 'paper-wood-fibers',
    category: 'biodegradable',
    materialType: 'Biodegradable — Clean Paper, Wood & Natural Fibers',
    weight: 0.94,
    binOverrideName: 'Green Wet/Compost Bin (Soiled) or Blue Dry Bin (Clean)',
    binOverrideSubtitle: 'Cellulose & Natural Fiber Stream',
    safetyWarning: null,
    keywords: [
      'paper towel', 'envelope', 'wooden spoon', 'cork', 'cotton', 'tissue',
      'toilet tissue', 'napkin', 'newspaper', 'book jacket', 'wood', 'bamboo',
      'barrel', 'cask', 'paddle', 'matchstick', 'pencil', 'broom', 'wool',
      'towel', 'bath towel', 'handkerchief', 'wicker', 'hamper', 'paper'
    ],
    disposalSteps: [
      'Route food-soiled napkins or paper towels to the Green Wet/Compost Bin.',
      'Keep clean, dry envelopes, office paper, and newsprint in the Blue Dry Recycling Bin.',
      'Verify wood utensils or corks are unpainted and unvarnished before composting.'
    ],
    ecoImpact: {
      decomposition: '1–6 months for natural fibers/paper; 1–3 years for untreated softwood',
      co2SavedKg: 0.35,
      co2Label: '0.35 kg CO₂e avoided',
      resourceStat: 'Conserves ~7,000 gallons of water per ton when clean cellulose stays in circular recovery'
    },
    reuseIdea: 'Shred clean unbleached paper as brown carbon bedding for compost or fragile-item packaging filler.'
  },

  // 4. Recyclable — Rigid Plastics (PET/HDPE)
  {
    id: 'rigid-plastics',
    category: 'recyclable',
    materialType: 'Recyclable — Rigid Plastics (PET/HDPE)',
    weight: 1.0,
    binOverrideName: 'Blue Dry Recycling Bin',
    binOverrideSubtitle: 'PET #1 / HDPE #2 Polymer Recovery',
    safetyWarning: null,
    keywords: [
      'water bottle', 'pill bottle', 'lotion', 'lotion dispenser', 'detergent',
      'detergent jug', 'plastic cup', 'water jug', 'pop bottle', 'soda bottle',
      'soap dispenser', 'shampoo', 'bucket', 'pail', 'jug', 'plastic',
      'bottle', 'container'
    ],
    disposalSteps: [
      'Empty any remaining liquid completely and rinse clean to prevent contaminating paper.',
      'Crush vertically to save space and twist the plastic cap back onto the bottle.',
      'Place in the Blue Dry Recycling Bin (PET #1 / HDPE #2 rigid stream).'
    ],
    ecoImpact: {
      decomposition: '450 years in landfill/ocean vs. 6 weeks reprocessed into rPET fiber & bottles',
      co2SavedKg: 0.31,
      co2Label: '0.31 kg CO₂e saved',
      resourceStat: 'Recycling 1 PET bottle saves enough electricity to power a 60W LED bulb for 3+ hours'
    },
    reuseIdea: 'Cut the bottom half into a self-watering seedling planter or desk cable organizer.'
  },

  // 5. Recyclable — Metals & Aluminum
  {
    id: 'metals-aluminum',
    category: 'recyclable',
    materialType: 'Recyclable — Metals & Aluminum',
    weight: 1.02,
    binOverrideName: 'Blue Dry Recycling Bin',
    binOverrideSubtitle: 'Infinitely Recyclable Non-Ferrous & Tin Stream',
    safetyWarning: null,
    keywords: [
      'can', 'tin can', 'soda can', 'milk can', 'aluminum', 'aluminum foil',
      'foil', 'aerosol', 'saltshaker', 'cocktail shaker', 'thermos', 'teapot',
      'coffeepot', 'kettle', 'measuring cup', 'beaker', 'strainer', 'steel',
      'metallic', 'stainless', 'metal'
    ],
    disposalSteps: [
      'Rinse clean of food or beverage residue before sorting.',
      'Place in the Blue Dry Recycling Bin (avoid crushing completely flat so optical/eddy sorters read the 3D shape).',
      'Ensure aerosol cans are completely empty before recycling; leave pull-tabs attached.'
    ],
    ecoImpact: {
      decomposition: '200–500 years in landfill vs. back on store shelves in 60 days recycled',
      co2SavedKg: 0.68,
      co2Label: '0.68 kg CO₂e saved',
      resourceStat: 'Saves 95% of the electricity required to smelt virgin aluminum from bauxite ore'
    },
    reuseIdea: 'Clean tin cans make sturdy desk pen holders or herb planters with drainage holes.'
  },

  // 6. Recyclable — Glass Bottles & Jars
  {
    id: 'glass-bottles-jars',
    category: 'recyclable',
    materialType: 'Recyclable — Glass Bottles & Jars',
    weight: 0.98,
    binOverrideName: 'Blue Dry Recycling Bin',
    binOverrideSubtitle: '100% Cullet Glass Recovery Stream',
    safetyWarning: null,
    keywords: [
      'beer bottle', 'wine bottle', 'mason jar', 'perfume bottle', 'perfume',
      'jar', 'goblet', 'vase', 'hourglass', 'glass', 'fishbowl'
    ],
    disposalSteps: [
      'Rinse clean of contents; paper labels can remain attached.',
      'Remove metal lids (place metal lids separately in the Blue Dry Recycling Bin).',
      'Place whole, unbroken glass bottles or jars in the Blue Dry Recycling Bin.'
    ],
    ecoImpact: {
      decomposition: '1,000,000+ years in landfill vs. 30 days remelted into new glass containers',
      co2SavedKg: 0.39,
      co2Label: '0.39 kg CO₂e saved',
      resourceStat: 'Every 10% increase in recycled cullet cuts glass furnace energy consumption by ~3%'
    },
    reuseIdea: 'Sanitize glass jars for bulk pantry storage, overnight oats, or propagating plant cuttings.'
  },

  // 7. Recyclable — Corrugated Cardboard
  {
    id: 'corrugated-cardboard',
    category: 'recyclable',
    materialType: 'Recyclable — Corrugated Cardboard',
    weight: 1.0,
    binOverrideName: 'Blue Dry Recycling Bin',
    binOverrideSubtitle: 'Clean OCC Fiber Recovery Stream',
    safetyWarning: null,
    keywords: [
      'carton', 'shipping box', 'tissue box', 'cardboard', 'crate', 'mailbag',
      'packet', 'binder', 'cardboard box', 'corrugated', 'parcel'
    ],
    disposalSteps: [
      'Flatten boxes completely and remove packing tape, foam inserts, or bubble wrap.',
      'Keep dry and tear off any grease-soaked sections (greasy cardboard goes to Wet/Compost).',
      'Place clean flattened cardboard in the Blue Dry Recycling Bin.'
    ],
    ecoImpact: {
      decomposition: '2–3 months in soil, or 3–4 weeks pulped into recycled packaging',
      co2SavedKg: 0.74,
      co2Label: '0.74 kg CO₂e saved',
      resourceStat: '1 ton of recycled cardboard saves 17 mature trees and ~7,000 gallons of water'
    },
    reuseIdea: 'Cut into custom drawer dividers or lay flat under garden mulch as a biodegradable weed barrier.'
  },

  // 8. Non-Recyclable / Hazardous — E-Waste & Batteries
  {
    id: 'ewaste-batteries',
    category: 'non-recyclable',
    materialType: 'Non-Recyclable / Hazardous — E-Waste & Batteries',
    weight: 1.06,
    binOverrideName: 'Red/Black E-Waste & Hazardous Drop-Off ONLY',
    binOverrideSubtitle: 'Thermal & Heavy-Metal Containment Stream',
    safetyWarning: 'Never put in household trash or blue bins (severe fire & toxic-leach hazard).',
    keywords: [
      'cellular telephone', 'cellphone', 'smartphone', 'laptop', 'notebook',
      'remote control', 'mouse', 'battery', 'lithium', 'circuit', 'charger',
      'typewriter keyboard', 'keyboard', 'space bar', 'combination lock',
      'dumbbell', 'modem', 'hard disc', 'ipod', 'monitor', 'screen',
      'television', 'printer', 'joystick', 'microphone', 'loudspeaker', 'radio',
      'camera', 'polaroid', 'reflex camera', 'lighter', 'power drill', 'switch',
      'flashlight', 'torch', 'plug', 'adapter', 'electronic', 'ewaste', 'e-waste'
    ],
    disposalSteps: [
      'Take ONLY to a certified Red/Black E-Waste & Hazardous Drop-Off kiosk or electronics retailer.',
      'Never put in household trash or blue recycling bins (compactor crushing causes lithium thermal fires).',
      'Cover exposed battery terminals with clear or electrical tape before transport.'
    ],
    ecoImpact: {
      decomposition: '100+ years; leaks cobalt, nickel, lead, and reactive electrolytes into groundwater',
      co2SavedKg: 1.45,
      co2Label: '1.45 kg CO₂e + toxic leach prevented',
      resourceStat: 'Certified e-waste recovery reclaims up to 95% of lithium, cobalt, copper, and gold'
    },
    reuseIdea: 'Trade in working devices, donate to local schools/makerspaces, or salvage intact cables and adapters.'
  },

  // 9. Non-Recyclable / Hazardous — Styrofoam, Ceramics & Multi-Layer Plastics
  {
    id: 'styrofoam-ceramics',
    category: 'non-recyclable',
    materialType: 'Non-Recyclable / Hazardous — Styrofoam, Ceramics & Multi-Layer Plastics',
    weight: 1.0,
    binOverrideName: 'Red/Black Reject / Landfill Bin (or Sharps Container)',
    binOverrideSubtitle: 'Residual / Non-Sortable Composite Stream',
    safetyWarning: null,
    keywords: [
      'coffee mug', 'mug', 'cup', 'styrofoam', 'foam', 'polystyrene',
      'chip bag', 'snack wrapper', 'wrapper', 'syringe', 'rubber',
      'rubber eraser', 'soup bowl', 'bowl', 'ceramic', 'porcelain', 'pottery',
      'diaper', 'bandage', 'mask', 'balloon', 'umbrella', 'shoe', 'sneaker',
      'toothbrush', 'trash', 'multi-layer'
    ],
    disposalSteps: [
      'Place expanded polystyrene, chip bags, and broken ceramics in the Red/Black Reject/Landfill Bin.',
      'For needles or medical sharps, use a sealed puncture-proof certified Medical Sharps container.',
      'Never mix ceramics or foam into Blue recycling — ceramics shatter glass batches and foam jams optical sorters.'
    ],
    ecoImpact: {
      decomposition: '500–1,000+ years (EPS photodegrades into microplastics; kiln ceramics never biodegrade)',
      co2SavedKg: 0.20,
      co2Label: '0.20 kg batch contamination avoided',
      resourceStat: 'Isolating multi-layer wrappers & foam prevents entire bales of Blue recyclables from landfill rejection'
    },
    reuseIdea: 'Clean ceramic mugs work great as succulent planters; reuse clean foam packing peanuts for shipping fragile items.'
  },

  // 10. Bonus Humour Easter Egg — Botox (Biodegradable Protein)
  {
    id: 'botox-humour',
    category: 'biodegradable',
    materialType: 'Biodegradable — Botulinum Protein (Bonus Easter Egg)',
    weight: 1.0,
    binOverrideName: 'Biological Breakdown (3–6 Months Naturally!)',
    binOverrideSubtitle: 'Organic Protein Complex — Humour Demo Sample',
    safetyWarning: 'Plot twist: Botulinum toxin is a natural protein that biodegrades, NOT the plastic syringe — real needles always go in a Red/Black Medical Sharps container!',
    keywords: ['botox'],
    disposalSteps: [
      'Botox (botulinum toxin) is an organic protein complex that enzymatically breaks down in 3–6 months — zero landfill persistence.',
      'Dispose of the actual empty syringe or medical vial in a certified Red/Black Medical Sharps container (never regular trash or Blue recycling).',
      'Schedule your next "biological refresh" in ~4 months when forehead wrinkles start returning.'
    ],
    ecoImpact: {
      decomposition: '3–6 months of natural enzymatic breakdown (until wrinkles start coming back)',
      co2SavedKg: 0.05,
      co2Label: '0.05 kg CO₂e (mostly saved facial expressions)',
      resourceStat: '100% biological peptide breakdown — zero microplastics (excluding the syringe!)'
    },
    reuseIdea: 'Do not reuse medical vials — instead, repurpose that extra smoothness into a calm poker face when someone throws a lithium battery in the Blue recycling bin!'
  }
];

/**
 * Quick-confirm material chips shown when confidence < 30% or unmatched.
 */
export const QUICK_CONFIRM_OPTIONS = [
  { id: 'produce-peels', label: 'Produce/Peels' },
  { id: 'meat-cooked-food', label: 'Meat/Cooked Food' },
  { id: 'rigid-plastics', label: 'Plastic' },
  { id: 'metals-aluminum', label: 'Metal/Glass' },
  { id: 'corrugated-cardboard', label: 'Cardboard/Paper' },
  { id: 'ewaste-batteries', label: 'E-Waste/Trash' },
];

/**
 * Filename / context hint keywords used ONLY as secondary fallback when MobileNet top confidence < 30%
 */
const FILENAME_HINT_RULES = [
  { ruleId: 'meat-cooked-food', tokens: ['steak', 'beef', 'meat', 'chicken', 'pork', 'fish', 'burger', 'pizza', 'bread', 'dairy', 'cheese', 'cooked'] },
  { ruleId: 'produce-peels', tokens: ['banana', 'peel', 'apple', 'orange', 'lemon', 'salad', 'leaf', 'broccoli', 'produce', 'fruit', 'veg'] },
  { ruleId: 'paper-wood-fibers', tokens: ['paper', 'napkin', 'tissue', 'wood', 'cork', 'cotton', 'envelope'] },
  { ruleId: 'rigid-plastics', tokens: ['plastic', 'bottle', 'pet', 'hdpe', 'jug', 'detergent', 'shampoo'] },
  { ruleId: 'metals-aluminum', tokens: ['can', 'soda', 'aluminum', 'foil', 'tin', 'metal', 'steel', 'aerosol'] },
  { ruleId: 'glass-bottles-jars', tokens: ['glass', 'jar', 'wine', 'beer', 'mason', 'perfume'] },
  { ruleId: 'corrugated-cardboard', tokens: ['cardboard', 'box', 'carton', 'parcel', 'shipping'] },
  { ruleId: 'ewaste-batteries', tokens: ['battery', 'lithium', 'accumulator', 'phone', 'laptop', 'ewaste', 'e-waste', 'charger', 'circuit', 'keyboard', 'mouse', 'remote'] },
  { ruleId: 'styrofoam-ceramics', tokens: ['styrofoam', 'foam', 'eps', 'wrapper', 'chip', 'ceramic', 'mug', 'syringe', 'medical', 'rubber'] },
];

export function getRuleById(ruleId) {
  return MATERIAL_RULES.find((r) => r.id === ruleId) || MATERIAL_RULES[0];
}

/**
 * Lightweight color & flat-graphic hint for disambiguation and non-waste logo detection.
 */
export function extractImageColorHint(imgEl) {
  try {
    const canvas = document.createElement('canvas');
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imgEl, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    let brownPixels = 0;
    let metallicGreyPixels = 0;
    let flatBwPixels = 0;
    const total = size * size;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;

      if ((r > 240 && g > 240 && b > 240) || (r < 26 && g < 26 && b < 26)) {
        flatBwPixels++;
      }

      if (r > 110 && r < 205 && g > 75 && g < 160 && b < 115 && r > g && g > b) brownPixels++;
      else if (sat < 0.16 && max > 95 && max < 225) metallicGreyPixels++;
    }

    return {
      brownRatio: brownPixels / total,
      metallicRatio: metallicGreyPixels / total,
      flatGraphicRatio: flatBwPixels / total,
    };
  } catch {
    return null;
  }
}

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function matchRulesForLabel(className) {
  const normalized = className.toLowerCase();
  const tokens = normalized.split(',').map((t) => t.trim());
  const matches = [];

  for (const rule of MATERIAL_RULES) {
    let bestScore = 0;
    for (const kw of rule.keywords) {
      const wordRegex = new RegExp(`\\b${escapeRegex(kw)}\\b`, 'i');
      for (const token of tokens) {
        if (token === kw) {
          bestScore = Math.max(bestScore, 1.0 * rule.weight);
        } else if (wordRegex.test(token)) {
          const specificity = Math.min(1.0, Math.max(0.62, kw.length / Math.max(token.length, 4)));
          bestScore = Math.max(bestScore, specificity * 0.88 * rule.weight);
        }
      }
    }
    if (bestScore > 0) {
      matches.push({ rule, score: bestScore });
    }
  }

  matches.sort((a, b) => b.score - a.score);
  return matches;
}

function matchFilenameHint(sourceName) {
  if (!sourceName) return null;
  const clean = sourceName.toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  for (const entry of FILENAME_HINT_RULES) {
    for (const tok of entry.tokens) {
      if (clean.includes(tok)) {
        return { rule: getRuleById(entry.ruleId), matchedToken: tok };
      }
    }
  }
  return null;
}

/**
 * Core Waste Classification & Material Mapping Engine.
 */
export function mapDetectionsToWaste(predictions, colorHint = null, sourceName = '') {
  const categoryScores = {
    biodegradable: 0,
    recyclable: 0,
    'non-recyclable': 0,
  };

  const ruleAccumulator = new Map();
  let matchedKeywordCount = 0;
  let matchedWasteMass = 0;

  predictions.forEach((pred, idx) => {
    const rankDecay = idx === 0 ? 1.15 : Math.max(0.45, 1 - idx * 0.1);
    const prob = Math.max(0.01, pred.probability);
    const ruleMatches = matchRulesForLabel(pred.className);

    if (ruleMatches.length > 0) {
      matchedKeywordCount++;
      const topMatch = ruleMatches[0];
      const contribution = prob * topMatch.score * rankDecay;
      categoryScores[topMatch.rule.category] += contribution;
      matchedWasteMass += contribution;

      const prev = ruleAccumulator.get(topMatch.rule.id) || { rule: topMatch.rule, score: 0 };
      prev.score += contribution;
      ruleAccumulator.set(topMatch.rule.id, prev);

      if (ruleMatches.length > 1 && ruleMatches[1].rule.category !== topMatch.rule.category) {
        const sec = ruleMatches[1];
        categoryScores[sec.rule.category] += prob * sec.score * 0.22;
      }
    } else {
      categoryScores['non-recyclable'] += prob * 0.12;
      categoryScores['recyclable'] += prob * 0.08;
      categoryScores['biodegradable'] += prob * 0.05;
    }
  });

  // Subtle color tie-breaker for generic vessels
  if (colorHint && predictions.length > 0) {
    const topName = predictions[0].className.toLowerCase();
    if (topName.includes('cup') || topName.includes('mug') || topName.includes('bucket')) {
      if (colorHint.metallicRatio > 0.22 && !topName.includes('coffee mug')) {
        categoryScores.recyclable += 0.18;
      } else {
        categoryScores['non-recyclable'] += 0.18;
      }
    }
    if (topName.includes('carton') || topName.includes('envelope') || topName.includes('packet')) {
      if (colorHint.brownRatio > 0.14) {
        categoryScores.recyclable += 0.22;
      }
    }
  }

  const topProbability = predictions[0]?.probability ?? 0;
  const isLowConfidence =
    topProbability < 0.30 || matchedKeywordCount === 0 || matchedWasteMass < 0.14;

  // Filename / Context Hint fallback when top confidence < 30% or waste match is weak
  let assistedByMetadata = false;
  let metadataToken = null;
  if (isLowConfidence && sourceName) {
    const hintMatch = matchFilenameHint(sourceName);
    if (hintMatch) {
      assistedByMetadata = true;
      metadataToken = hintMatch.matchedToken;
      categoryScores[hintMatch.rule.category] += 0.55;
      matchedWasteMass += 0.55;
      const prev = ruleAccumulator.get(hintMatch.rule.id) || { rule: hintMatch.rule, score: 0 };
      prev.score += 0.55;
      ruleAccumulator.set(hintMatch.rule.id, prev);
    }
  }

  const rawDetections = predictions.slice(0, 4).map((p) => ({
    label: p.className.split(',')[0].trim(),
    fullLabel: p.className,
    confidence: Math.round(p.probability * 1000) / 10,
  }));

  // Playful Bonus Easter Egg for the Botox sample
  if (sourceName && sourceName.toLowerCase().includes('botox')) {
    const botoxRule = getRuleById('botox-humour');
    return buildResultFromRule(botoxRule, {
      distribution: { biodegradable: 91.5, recyclable: 2.0, 'non-recyclable': 6.5 },
      rawDetections,
      topProbability,
      isLowConfidence: false,
      isUnrecognized: false,
      assistedByMetadata: false,
      metadataToken: null,
      confirmedRuleId: null,
    });
  }

  // Non-waste / graphic / unrecognized object guardrail
  const topLabel = (predictions[0]?.className || '').toLowerCase();
  const NON_WASTE_GRAPHIC_CLASSES = [
    'web site', 'crossword puzzle', 'scoreboard', 'street sign',
    'digital clock', 'jigsaw puzzle', 'book jacket', 'menu'
  ];
  const isNonWasteGraphicClass =
    NON_WASTE_GRAPHIC_CLASSES.some((cls) => topLabel.includes(cls)) && matchedWasteMass < 0.08;
  const isFlatGraphic = (colorHint?.flatGraphicRatio || 0) > 0.84;

  if (
    !assistedByMetadata &&
    (matchedKeywordCount === 0 ||
      matchedWasteMass < 0.01 ||
      (isFlatGraphic && topProbability < 0.45 && matchedWasteMass < 0.10) ||
      isNonWasteGraphicClass)
  ) {
    return {
      ruleId: 'unrecognized',
      category: 'unrecognized',
      categoryMeta: CATEGORIES.unrecognized,
      materialType: 'No Physical Waste Material Detected',
      distribution: { biodegradable: 0, recyclable: 0, 'non-recyclable': 0 },
      rawDetections,
      topProbability,
      isLowConfidence: true,
      isUnrecognized: true,
      assistedByMetadata: false,
      metadataToken: null,
      confirmedRuleId: null,
      safetyWarning:
        'This image does not match a recognizable physical waste material (it appears to be a logo, graphic, text, or out-of-domain object).',
      disposalSteps: [
        'No disposal bin has been assigned because no physical waste material was detected.',
        'If this is an actual waste item, tap one of the 6 material buttons above to inspect the correct disposal guide.',
        'For best accuracy, upload a clear photo of a single physical object on a plain surface.'
      ],
      ecoImpact: {
        decomposition: 'N/A — no physical waste material identified',
        co2SavedKg: 0,
        co2Label: '0.00 kg CO₂e (unverified)',
        resourceStat: 'Select a material above or scan a physical waste item to compute CO₂ and resource savings.'
      },
      reuseIdea:
        'Not applicable for logos, screenshots, or non-physical graphics. Scan a physical item or tap a material chip above to explore circular reuse ideas.'
    };
  }

  const rawTotal =
    categoryScores.biodegradable +
    categoryScores.recyclable +
    categoryScores['non-recyclable'];

  let distribution;
  if (rawTotal <= 0.0001) {
    distribution = { biodegradable: 20, recyclable: 30, 'non-recyclable': 50 };
  } else {
    const floor = 0.035;
    const adjBio = categoryScores.biodegradable / rawTotal + floor;
    const adjRec = categoryScores.recyclable / rawTotal + floor;
    const adjNon = categoryScores['non-recyclable'] / rawTotal + floor;
    const adjSum = adjBio + adjRec + adjNon;

    const pBio = Math.round((adjBio / adjSum) * 1000) / 10;
    const pRec = Math.round((adjRec / adjSum) * 1000) / 10;
    const pNon = Math.max(0, Math.round((100 - pBio - pRec) * 10) / 10);

    distribution = {
      biodegradable: pBio,
      recyclable: pRec,
      'non-recyclable': pNon,
    };
  }

  const winningCategoryKey = Object.entries(distribution).sort((a, b) => b[1] - a[1])[0][0];
  const categoryMeta = CATEGORIES[winningCategoryKey];

  const matchingRulesInWinner = Array.from(ruleAccumulator.values())
    .filter((entry) => entry.rule.category === winningCategoryKey)
    .sort((a, b) => b.score - a.score);

  const selectedRule =
    matchingRulesInWinner[0]?.rule ||
    MATERIAL_RULES.find((r) => r.category === winningCategoryKey) ||
    MATERIAL_RULES[0];

  return buildResultFromRule(selectedRule, {
    distribution,
    rawDetections,
    topProbability,
    isLowConfidence,
    isUnrecognized: false,
    assistedByMetadata,
    metadataToken,
    confirmedRuleId: null,
  });
}

/**
 * Apply user manual quick-confirm override for low-confidence/unknown items.
 */
export function overrideResultWithRule(previousResult, ruleId) {
  const rule = getRuleById(ruleId);
  const distribution =
    rule.category === 'biodegradable'
      ? { biodegradable: 92.0, recyclable: 5.0, 'non-recyclable': 3.0 }
      : rule.category === 'recyclable'
      ? { biodegradable: 4.5, recyclable: 92.5, 'non-recyclable': 3.0 }
      : { biodegradable: 3.5, recyclable: 5.5, 'non-recyclable': 91.0 };

  return buildResultFromRule(rule, {
    ...previousResult,
    distribution,
    confirmedRuleId: ruleId,
    isLowConfidence: false,
    isUnrecognized: false,
  });
}

function buildResultFromRule(rule, extras) {
  const baseMeta = CATEGORIES[rule.category];
  return {
    ...extras,
    ruleId: rule.id,
    category: rule.category,
    categoryMeta: {
      ...baseMeta,
      binName: rule.binOverrideName || baseMeta.binName,
      binSubtitle: rule.binOverrideSubtitle || baseMeta.binSubtitle,
    },
    materialType: rule.materialType,
    safetyWarning: rule.safetyWarning || null,
    disposalSteps: rule.disposalSteps,
    ecoImpact: rule.ecoImpact,
    reuseIdea: rule.reuseIdea,
  };
}
