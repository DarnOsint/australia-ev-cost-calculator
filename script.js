/* ============================================================
   Australia EV Cost Calculator 2025 — script.js
   All data sourced from 2025 Australian government and
   industry reports. Values are averages and estimates.
   ============================================================ */

'use strict';

// ----------------------------------------------------------------
// DATA: EV Models (2025 Australian driveaway prices, WLTP+15% adj.)
// ----------------------------------------------------------------
const EV_MODELS = {
  tesla_model3: {
    name:           'Tesla Model 3 (Standard Range)',
    price:          59990,
    kwhPer100km:    14.5,   // WLTP 14.1 + 15% real-world adj. → rounded
    batteryKwh:     60,
    rangeKm:        513,
    servicePerYear: 300,
    regoPerYear:    380,
    eligible89k:    true,
  },
  byd_atto3: {
    name:           'BYD Atto 3 (Extended)',
    price:          44990,
    kwhPer100km:    15.2,
    batteryKwh:     60.5,
    rangeKm:        420,
    servicePerYear: 280,
    regoPerYear:    350,
    eligible89k:    true,
  },
  mg_zs_ev: {
    name:           'MG ZS EV (Long Range)',
    price:          38990,
    kwhPer100km:    15.8,
    batteryKwh:     72.6,
    rangeKm:        439,
    servicePerYear: 280,
    regoPerYear:    340,
    eligible89k:    true,
  },
  kia_ev6: {
    name:           'Kia EV6 (Standard Range)',
    price:          67500,
    kwhPer100km:    14.8,
    batteryKwh:     58,
    rangeKm:        384,
    servicePerYear: 320,
    regoPerYear:    390,
    eligible89k:    true,
  },
  hyundai_ioniq5: {
    name:           'Hyundai Ioniq 5 (Long Range)',
    price:          74900,
    kwhPer100km:    16.0,
    batteryKwh:     77.4,
    rangeKm:        507,
    servicePerYear: 320,
    regoPerYear:    390,
    eligible89k:    true,
  },
  nissan_leaf: {
    name:           'Nissan Leaf (40kWh)',
    price:          42490,
    kwhPer100km:    16.5,
    batteryKwh:     40,
    rangeKm:        270,
    servicePerYear: 290,
    regoPerYear:    345,
    eligible89k:    true,
  },
  polestar2: {
    name:           'Polestar 2 (Standard Range)',
    price:          65900,
    kwhPer100km:    15.4,
    batteryKwh:     69,
    rangeKm:        476,
    servicePerYear: 310,
    regoPerYear:    385,
    eligible89k:    true,
  },
};

// ----------------------------------------------------------------
// DATA: State electricity rates (AER 2025, avg standing offer c/kWh)
// ----------------------------------------------------------------
const STATE_RATES = {
  NSW: {
    homeRate:    0.30,   // $/kWh
    label:       'NSW avg: ~30c/kWh (AER 2025)',
    incentives:  [
      {
        type:    'caution',
        icon:    '⚠️',
        title:   'NSW $3,000 EV Rebate — Check Current Status',
        desc:    'The NSW EV rebate ($3,000 for EVs under $68,750) had limited allocations. Verify current availability at Service NSW before budgeting for this.',
      },
      {
        type:    'info',
        icon:    'ℹ️',
        title:   'NSW Stamp Duty Exemption',
        desc:    'Zero stamp duty on new and second-hand EVs and PHEVs under $78,000 in NSW. Saves ~$3,000–$4,000 vs petrol equivalent.',
      },
      {
        type:    'info',
        icon:    '🛣️',
        title:   'NSW Toll Relief',
        desc:    'EV drivers spending over $375/year on tolls in NSW receive 40% toll relief — up to $750/year credit.',
      },
    ],
  },
  VIC: {
    homeRate:    0.28,
    label:       'VIC avg: ~28c/kWh (AER 2025)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'VIC Stamp Duty Exemption',
        desc:    'Zero stamp duty on new zero-emission vehicles in Victoria. On a $60,000 EV this saves approximately $2,870.',
      },
      {
        type:    'info',
        icon:    'ℹ️',
        title:   'VIC Zero Emissions Vehicle Loan',
        desc:    'Interest-free loans of up to $15,000 for eligible Victorian households to buy an EV — repaid over 4 years with no interest.',
      },
    ],
  },
  QLD: {
    homeRate:    0.27,
    label:       'QLD avg: ~27c/kWh (AER 2025)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'QLD EV Registration Discount',
        desc:    'Queensland offers reduced registration fees for eligible zero-emission vehicles. Savings vary by vehicle weight class.',
      },
      {
        type:    'info',
        icon:    '🔌',
        title:   'QLD Fast-Charging Network Expansion',
        desc:    'The Queensland government has committed to building fast-charging stations every 200km along major highways by end-2025.',
      },
    ],
  },
  SA: {
    homeRate:    0.38,
    label:       'SA avg: ~38c/kWh (AER 2025, highest in AU)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'SA Stamp Duty Exemption (3 Years)',
        desc:    'South Australia provides a 3-year stamp duty exemption on new battery electric vehicles, saving up to $4,000 on a typical EV purchase.',
      },
      {
        type:    'info',
        icon:    '🔋',
        title:   'SA Home Battery Scheme',
        desc:    'SA offers subsidised home battery installations. Pairing a home battery with solar can significantly reduce EV charging costs below the grid average.',
      },
    ],
  },
  WA: {
    homeRate:    0.31,
    label:       'WA avg: ~31c/kWh (Synergy tariff 2025)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'WA Zero Stamp Duty',
        desc:    'Western Australia exempts zero-emission vehicles priced under $70,000 from stamp duty. Saves approximately $2,100 on a $60,000 vehicle.',
      },
      {
        type:    'info',
        icon:    'ℹ️',
        title:   'WA EV Ready Homes Program',
        desc:    'Rebates available for eligible WA households installing EV charging-ready infrastructure, making home charging setup more affordable.',
      },
    ],
  },
  TAS: {
    homeRate:    0.27,
    label:       'TAS avg: ~27c/kWh (Aurora Energy 2025)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'TAS Registration Concession',
        desc:    'Tasmania provides a vehicle registration concession for eligible zero-emission vehicles, reducing annual rego costs.',
      },
      {
        type:    'info',
        icon:    '💚',
        title:   'TAS Renewable Electricity Advantage',
        desc:    'Tasmania generates ~100% renewable electricity from hydro. Driving an EV in Tasmania has virtually zero direct carbon emissions.',
      },
    ],
  },
  NT: {
    homeRate:    0.26,
    label:       'NT avg: ~26c/kWh (Power and Water 2025)',
    incentives:  [
      {
        type:    'info',
        icon:    'ℹ️',
        title:   'NT EV Incentives — Limited',
        desc:    'The Northern Territory currently has limited state-level EV incentives. Federal FBT exemption and federal Clean Energy Finance programs apply.',
      },
    ],
  },
  ACT: {
    homeRate:    0.22,
    label:       'ACT avg: ~22c/kWh (Evoenergy 2025, lowest in AU)',
    incentives:  [
      {
        type:    'success',
        icon:    '✅',
        title:   'ACT Zero Emissions Vehicle Discount',
        desc:    'The ACT offers a two-year registration fee exemption and a stamp duty concession for new zero-emission vehicles.',
      },
      {
        type:    'success',
        icon:    '💡',
        title:   'ACT Sustainable Household Scheme',
        desc:    'Interest-free loans up to $15,000 for ACT residents to purchase EVs, solar panels, or home batteries through the Sustainable Household Scheme.',
      },
      {
        type:    'info',
        icon:    '💚',
        title:   'ACT 100% Renewable Electricity',
        desc:    'The ACT runs on 100% renewable electricity. EV charging in Canberra is powered entirely by wind and solar — the lowest carbon footprint in Australia.',
      },
    ],
  },
};

// ----------------------------------------------------------------
// DATA: Petrol car servicing (NRMA / RAA average 2024-2025)
// ----------------------------------------------------------------
const PETROL_SERVICE_PER_YEAR = 1500;   // avg incl. oil, filters, belts, brakes
const PETROL_REGO_PER_YEAR    = 850;    // avg across all states

// ----------------------------------------------------------------
// DATA: Public DC Fast Charging rate (average 2025)
// ----------------------------------------------------------------
const PUBLIC_CHARGE_RATE = 0.60;        // $/kWh (Chargefox, Evie, Tesla SC avg)

// ----------------------------------------------------------------
// DATA: CO2 emissions factors
// ----------------------------------------------------------------
// Average Australian grid: ~0.63 kg CO2/kWh (AEMO 2025 avg)
// Petrol: ~2.31 kg CO2/L (Dept of Climate Change standard)
const GRID_CO2_KG_PER_KWH   = 0.63;
const PETROL_CO2_KG_PER_L   = 2.31;

// ----------------------------------------------------------------
// DATA: Petrol price escalation (conservative 2% / year)
// ----------------------------------------------------------------
const PETROL_ESCALATION = 0.02;

// ----------------------------------------------------------------
// Australian marginal tax rates 2024-25 (simplified)
// ----------------------------------------------------------------
function getMarginalRate(salary) {
  if (salary <= 18200)  return 0;
  if (salary <= 45000)  return 0.19;
  if (salary <= 120000) return 0.325;
  if (salary <= 180000) return 0.37;
  return 0.45;
}

// ----------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------
function fmt(n) {
  return '$' + Math.round(n).toLocaleString('en-AU');
}

function fmtDec(n, d = 1) {
  return n.toFixed(d);
}

function el(id) {
  return document.getElementById(id);
}

// ----------------------------------------------------------------
// Init — populate defaults on load
// ----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  updateEvSpecs();
  updateElectricityDisplay();
  updateIncentiveHint();
  updateSliderLabels();

  el('evModel').addEventListener('change', () => {
    updateEvSpecs();
    updateIncentiveHint();
  });
  el('state').addEventListener('change', () => {
    updateElectricityDisplay();
    updateIncentiveHint();
  });
  el('homeChargePct').addEventListener('input', updateSliderLabels);
  el('fbtEligible').addEventListener('change', () => {
    el('fbtFields').style.display = el('fbtEligible').checked ? 'block' : 'none';
  });
});

function updateEvSpecs() {
  const model = EV_MODELS[el('evModel').value];
  el('evPurchasePrice').value = model.price;

  el('evSpecsDisplay').innerHTML = `
    <div class="spec-item">
      <div class="spec-value">${model.kwhPer100km} kWh</div>
      <div class="spec-label">per 100km</div>
    </div>
    <div class="spec-item">
      <div class="spec-value">${model.rangeKm} km</div>
      <div class="spec-label">real-world range</div>
    </div>
    <div class="spec-item">
      <div class="spec-value">${model.batteryKwh} kWh</div>
      <div class="spec-label">battery capacity</div>
    </div>
  `;
}

function updateElectricityDisplay() {
  const state = STATE_RATES[el('state').value];
  el('electricityRateDisplay').innerHTML = `
    <strong>${(state.homeRate * 100).toFixed(0)}c/kWh</strong> — ${state.label}
  `;
}

function updateIncentiveHint() {
  const state   = el('state').value;
  const model   = EV_MODELS[el('evModel').value];
  const price   = model.price;
  let hints = [];

  if (state === 'NSW') {
    hints.push('NSW stamp duty exemption applies. $3,000 rebate — verify current availability.');
  } else if (state === 'VIC') {
    hints.push('VIC stamp duty exemption applies on new EVs. Enter $0 or your actual stamp duty saving.');
  } else if (state === 'SA') {
    hints.push('SA 3-year stamp duty exemption applies.');
  } else if (state === 'WA' && price <= 70000) {
    hints.push('WA stamp duty exemption applies (vehicle under $70,000).');
  } else if (state === 'ACT') {
    hints.push('ACT offers stamp duty concession and 2-year registration exemption.');
  }

  if (!model.eligible89k) {
    hints.push('This vehicle exceeds $89,332 — FBT exemption does not apply.');
  }

  el('incentiveHint').innerHTML = hints.join(' ');
}

function updateSliderLabels() {
  const pct = parseInt(el('homeChargePct').value);
  el('homeChargePctLabel').textContent    = `${pct}% Home`;
  el('publicChargePctLabel').textContent  = `${100 - pct}% Public DC`;
}

// ----------------------------------------------------------------
// MAIN CALCULATE
// ----------------------------------------------------------------
function calculate() {
  const model           = EV_MODELS[el('evModel').value];
  const state           = el('state').value;
  const stateData       = STATE_RATES[state];
  const homeRate        = stateData.homeRate;
  const evPurchase      = parseFloat(el('evPurchasePrice').value) || model.price;
  const incentive       = parseFloat(el('evIncentive').value) || 0;
  const petrolEff       = parseFloat(el('petrolEfficiency').value) || 8.5;
  const petrolPurchase  = parseFloat(el('petrolPurchasePrice').value) || 35000;
  const petrolPrice     = parseFloat(el('petrolPrice').value) || 2.00;
  const annualKm        = parseFloat(el('annualKm').value) || 15000;
  const homeChargePct   = parseInt(el('homeChargePct').value) / 100;
  const publicChargePct = 1 - homeChargePct;
  const fbtEligible     = el('fbtEligible').checked;
  const annualSalary    = parseFloat(el('annualSalary').value) || 100000;
  const YEARS           = 5;

  // ---- EV Annual Charging Cost ----
  const kwhPerYear       = (model.kwhPer100km / 100) * annualKm;
  const homeChargeAnnual = kwhPerYear * homeChargePct * homeRate;
  const pubChargeAnnual  = kwhPerYear * publicChargePct * PUBLIC_CHARGE_RATE;
  const evFuelAnnual     = homeChargeAnnual + pubChargeAnnual;
  const evBlendedRate    = kwhPerYear > 0 ? evFuelAnnual / kwhPerYear : homeRate;

  // ---- Petrol Annual Fuel Cost (with escalation) ----
  let petrolFuelTotal = 0;
  let petrolFuelYear1 = (petrolEff / 100) * annualKm * petrolPrice;
  for (let y = 0; y < YEARS; y++) {
    petrolFuelTotal += petrolFuelYear1 * Math.pow(1 + PETROL_ESCALATION, y);
  }
  const petrolFuelAnnual = petrolFuelYear1;

  // ---- 5-Year running costs ----
  const evFuel5yr      = evFuelAnnual * YEARS;
  const evService5yr   = model.servicePerYear * YEARS;
  const evRego5yr      = model.regoPerYear * YEARS;
  const petrolService5yr = PETROL_SERVICE_PER_YEAR * YEARS;
  const petrolRego5yr    = PETROL_REGO_PER_YEAR * YEARS;

  // ---- Totals ----
  const evNet5yr    = (evPurchase - incentive) + evFuel5yr + evService5yr + evRego5yr;
  const petrol5yr   = petrolPurchase + petrolFuelTotal + petrolService5yr + petrolRego5yr;
  const saving5yr   = petrol5yr - evNet5yr;

  // ---- Annual saving (fuel + service + rego) ----
  const annualEvRunning     = evFuelAnnual + model.servicePerYear + model.regoPerYear;
  const annualPetrolRunning = petrolFuelAnnual + PETROL_SERVICE_PER_YEAR + PETROL_REGO_PER_YEAR;
  const annualRunSaving     = annualPetrolRunning - annualEvRunning;

  // ---- Break-even ----
  // How many years of running savings to recoup EV price premium?
  const pricePremium = (evPurchase - incentive) - petrolPurchase;
  let breakEvenStr;
  if (annualRunSaving <= 0) {
    breakEvenStr = 'Never';
  } else if (pricePremium <= 0) {
    breakEvenStr = 'Immediate';
  } else {
    const breakEvenYrs = pricePremium / annualRunSaving;
    if (breakEvenYrs <= 1) {
      breakEvenStr = `~${Math.ceil(breakEvenYrs * 12)} months`;
    } else {
      breakEvenStr = `~${fmtDec(breakEvenYrs, 1)} years`;
    }
  }

  // ---- CO2 ----
  const evCO2Annual     = kwhPerYear * GRID_CO2_KG_PER_KWH;
  const petrolCO2Annual = (petrolEff / 100) * annualKm * PETROL_CO2_KG_PER_L;
  const co2SavedAnnual  = (petrolCO2Annual - evCO2Annual) / 1000;   // tonnes

  // ---- FBT ----
  let fbtSaving = 0;
  if (fbtEligible && model.eligible89k && evPurchase <= 89332) {
    const marginalRate = getMarginalRate(annualSalary);
    // FBT base value: typically 20% of vehicle base price per year (statutory formula)
    // Gross-up factor for Type 2: 1.8868
    const fbtBaseValue = evPurchase * 0.20;
    const fbtGrossed   = fbtBaseValue * 1.8868;
    const fbtTaxRate   = 0.47;
    const fbtEmployerCost = fbtGrossed * fbtTaxRate;
    // Employee saving = pre-tax salary sacrifice value vs post-tax equivalent
    // Simplified: employee gets vehicle valued at fbtBaseValue, saves marginal rate on that
    fbtSaving = fbtBaseValue * marginalRate * YEARS;
  }

  // ---- Render Results ----
  renderResults({
    saving5yr,
    annualRunSaving,
    annualFuelSaving:   petrolFuelAnnual - evFuelAnnual,
    breakEvenStr,
    co2SavedAnnual,
    evCO2Annual,
    petrolCO2Annual,
    evPurchase,
    incentive,
    evFuel5yr,
    evService5yr,
    evRego5yr,
    evNet5yr,
    petrolPurchase,
    petrolFuelTotal,
    petrolService5yr,
    petrolRego5yr,
    petrol5yr,
    evFuelAnnual,
    petrolFuelAnnual,
    homeChargeAnnual,
    pubChargeAnnual,
    kwhPerYear,
    homeRate,
    evBlendedRate,
    fbtEligible,
    fbtSaving,
    model,
    stateData,
    state,
    annualKm,
    homeChargePct,
    publicChargePct,
    petrolEff,
    annualEvRunning,
    annualPetrolRunning,
    petrolPrice,
  });
}

// ----------------------------------------------------------------
// RENDER
// ----------------------------------------------------------------
function renderResults(d) {
  el('resultsPlaceholder').style.display = 'none';
  el('resultsContent').style.display     = 'block';

  // Summary cards
  el('res5YearSaving').textContent    = d.saving5yr >= 0 ? fmt(d.saving5yr) : '−' + fmt(Math.abs(d.saving5yr));
  el('res5YearSavingNote').textContent = d.saving5yr >= 0
    ? 'EV is cheaper over 5 years'
    : 'Petrol car cheaper over 5 years (consider longer horizon)';

  el('resAnnualFuelSaving').textContent = d.annualFuelSaving >= 0
    ? fmt(d.annualFuelSaving) + '/yr'
    : '−' + fmt(Math.abs(d.annualFuelSaving)) + '/yr';

  el('resBreakEven').textContent = d.breakEvenStr;

  el('resCO2').textContent = fmtDec(d.co2SavedAnnual, 1) + ' tonnes/yr';

  // TCO Table
  el('tco-ev-purchase').textContent   = fmt(d.evPurchase);
  el('tco-pet-purchase').textContent  = fmt(d.petrolPurchase);
  el('tco-ev-incentive').textContent  = fmt(d.incentive);
  el('tco-pet-incentive').textContent = '—';
  el('tco-ev-fuel').textContent       = fmt(d.evFuel5yr);
  el('tco-pet-fuel').textContent      = fmt(d.petrolFuelTotal);
  el('tco-ev-service').textContent    = fmt(d.evService5yr);
  el('tco-pet-service').textContent   = fmt(d.petrolService5yr);
  el('tco-ev-rego').textContent       = fmt(d.evRego5yr);
  el('tco-pet-rego').textContent      = fmt(d.petrolRego5yr);
  el('tco-ev-total').textContent      = fmt(d.evNet5yr);
  el('tco-pet-total').textContent     = fmt(d.petrol5yr);

  // Bar Chart
  const maxAnnual = Math.max(d.annualEvRunning, d.annualPetrolRunning, 1);
  const barItems = [
    { label: 'Fuel / Charging',  ev: d.evFuelAnnual,             pet: d.petrolFuelAnnual },
    { label: 'Servicing',        ev: d.model.servicePerYear,      pet: PETROL_SERVICE_PER_YEAR },
    { label: 'Registration',     ev: d.model.regoPerYear,         pet: PETROL_REGO_PER_YEAR },
    { label: 'Total Annual Cost', ev: d.annualEvRunning,          pet: d.annualPetrolRunning },
  ];

  el('barChart').innerHTML = `
    <div class="bar-legend">
      <div class="legend-item"><div class="legend-dot ev"></div> EV</div>
      <div class="legend-item"><div class="legend-dot petrol"></div> Petrol Car</div>
    </div>
    ${barItems.map(item => {
      const evW  = Math.round((item.ev  / maxAnnual) * 100);
      const petW = Math.round((item.pet / maxAnnual) * 100);
      return `
        <div class="bar-item">
          <div class="bar-meta">
            <span class="bar-meta-label">${item.label}</span>
            <span class="bar-meta-values">EV: ${fmt(item.ev)} &nbsp;|&nbsp; Petrol: ${fmt(item.pet)}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ev" style="width:${evW}%"></div>
          </div>
          <div class="bar-track" style="margin-top:3px">
            <div class="bar-fill petrol" style="width:${petW}%"></div>
          </div>
        </div>
      `;
    }).join('')}
  `;

  // Charging detail
  el('chargingDetail').innerHTML = `
    <div class="detail-row">
      <div class="detail-row-label">Energy used per year</div>
      <div class="detail-row-value">${Math.round(d.kwhPerYear).toLocaleString()} kWh</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Home charging (${Math.round(d.homeChargePct * 100)}% at ${(d.homeRate * 100).toFixed(0)}c/kWh)</div>
      <div class="detail-row-value green">${fmt(d.homeChargeAnnual)}/yr</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Public DC fast charging (${Math.round(d.publicChargePct * 100)}% at ${(PUBLIC_CHARGE_RATE * 100).toFixed(0)}c/kWh)</div>
      <div class="detail-row-value amber">${fmt(d.pubChargeAnnual)}/yr</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Total annual charging cost</div>
      <div class="detail-row-value">${fmt(d.evFuelAnnual)}/yr</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">vs Petrol fuel cost (${d.petrolEff} L/100km @ ${fmt(d.petrolPrice)}/L)</div>
      <div class="detail-row-value">${fmt(d.petrolFuelAnnual)}/yr</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Annual fuel/charging saving</div>
      <div class="detail-row-value green">+${fmt(d.petrolFuelAnnual - d.evFuelAnnual)}/yr</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Cost per 100km (EV)</div>
      <div class="detail-row-value">${fmtDec(d.evBlendedRate * d.model.kwhPer100km, 2)}/100km</div>
    </div>
    <div class="detail-row">
      <div class="detail-row-label">Cost per 100km (petrol)</div>
      <div class="detail-row-value">${fmtDec((d.petrolEff * d.petrolPrice), 2)}/100km</div>
    </div>
  `;

  // State incentives
  const incentiveItems = d.stateData.incentives;
  const federalItem = {
    type:  'success',
    icon:  '🏛️',
    title: `Federal FBT Exemption (EVs under $89,332)`,
    desc:  d.model.eligible89k
      ? `The ${d.model.name} is eligible for the FBT exemption. If used under a salary sacrifice arrangement, this can save significant income tax — see the FBT section below.`
      : `The selected vehicle exceeds $89,332 and is NOT eligible for the FBT exemption.`,
  };

  el('incentivesContent').innerHTML = `
    <div class="incentive-list">
      <div class="incentive-item ${federalItem.type === 'success' ? '' : 'caution'}">
        <div class="incentive-icon">${federalItem.icon}</div>
        <div class="incentive-content">
          <div class="incentive-title">${federalItem.title}</div>
          <div class="incentive-desc">${federalItem.desc}</div>
        </div>
      </div>
      ${incentiveItems.map(i => `
        <div class="incentive-item ${i.type === 'success' ? '' : i.type}">
          <div class="incentive-icon">${i.icon}</div>
          <div class="incentive-content">
            <div class="incentive-title">${i.title}</div>
            <div class="incentive-desc">${i.desc}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // FBT
  if (d.fbtEligible && d.fbtSaving > 0) {
    el('fbtCard').style.display = 'block';
    el('fbtContent').innerHTML = `
      <div class="fbt-result">
        <div class="fbt-saving-label">Estimated 5-Year FBT Tax Saving</div>
        <div class="fbt-saving-value">${fmt(d.fbtSaving)}</div>
        <div class="fbt-note">
          Based on salary sacrifice. Your actual saving depends on your employer's novated lease arrangement,
          running costs packaged, and ATO-approved method. Consult a tax adviser or fleet specialist for
          a personalised novated lease quote. This estimate uses the statutory formula method (20% of vehicle price per year).
        </div>
      </div>
      <div class="detail-rows" style="margin-top:14px">
        <div class="detail-row">
          <div class="detail-row-label">Vehicle price</div>
          <div class="detail-row-value">${fmt(d.evPurchase)}</div>
        </div>
        <div class="detail-row">
          <div class="detail-row-label">FBT taxable value (statutory, 20%/yr)</div>
          <div class="detail-row-value">${fmt(d.evPurchase * 0.20)}/yr</div>
        </div>
        <div class="detail-row">
          <div class="detail-row-label">FBT exemption status</div>
          <div class="detail-row-value green">EXEMPT ✓</div>
        </div>
      </div>
    `;
  } else if (d.fbtEligible && !d.model.eligible89k) {
    el('fbtCard').style.display = 'block';
    el('fbtContent').innerHTML = `
      <div class="detail-row">
        <div class="detail-row-label">FBT Exemption Status</div>
        <div class="detail-row-value" style="color:var(--red)">NOT ELIGIBLE — vehicle over $89,332</div>
      </div>
    `;
  } else {
    el('fbtCard').style.display = 'none';
  }

  // CO2
  el('co2Detail').innerHTML = `
    <div class="co2-visual">
      <div class="co2-number">${fmtDec(d.co2SavedAnnual, 2)}</div>
      <div class="co2-unit">tonnes CO₂ saved per year</div>
      <div class="co2-equiv">≈ ${Math.round(d.co2SavedAnnual / 0.12)} trees planted annually, or ${Math.round(d.co2SavedAnnual * 4000)} km of petrol driving avoided</div>
    </div>
    <div class="detail-rows">
      <div class="detail-row">
        <div class="detail-row-label">EV annual CO₂ (grid: ${(GRID_CO2_KG_PER_KWH * 1000).toFixed(0)}g/kWh)</div>
        <div class="detail-row-value">${fmtDec(d.evCO2Annual / 1000, 2)} tonnes</div>
      </div>
      <div class="detail-row">
        <div class="detail-row-label">Petrol car annual CO₂ (${(PETROL_CO2_KG_PER_L * 1000).toFixed(0)}g/L)</div>
        <div class="detail-row-value">${fmtDec(d.petrolCO2Annual / 1000, 2)} tonnes</div>
      </div>
      <div class="detail-row">
        <div class="detail-row-label">Net CO₂ saving per year</div>
        <div class="detail-row-value green">${fmtDec(d.co2SavedAnnual, 2)} tonnes</div>
      </div>
      <div class="detail-row">
        <div class="detail-row-label">5-year CO₂ saving</div>
        <div class="detail-row-value green">${fmtDec(d.co2SavedAnnual * 5, 1)} tonnes</div>
      </div>
    </div>
    <div class="disclaimer" style="margin-top:12px">
      CO₂ figures use the AEMO 2025 average national grid intensity of 0.63 kg CO₂/kWh.
      States with higher renewable penetration (ACT, TAS) have significantly lower real emissions.
      As the grid decarbonises, EV emissions will continue to fall year over year.
    </div>
  `;

  // Scroll results into view on mobile
  if (window.innerWidth <= 900) {
    el('resultsPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ----------------------------------------------------------------
// Copy address to clipboard
// ----------------------------------------------------------------
function copyAddress(el) {
  const text = el.textContent.trim();
  navigator.clipboard.writeText(text).then(() => {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity  = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  });
}
