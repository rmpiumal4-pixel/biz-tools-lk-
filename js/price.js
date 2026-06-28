/* =============================================
   Biz Tools LK — price.js
   Price Calculator logic
   ============================================= */

'use strict';

let currentMode = 'markup';

function switchMode(mode) {
  currentMode = mode;
  ['markup', 'margin', 'reverse'].forEach(m => {
    document.getElementById('mode-' + m).style.display = m === mode ? 'block' : 'none';
    document.getElementById('tab-' + m).classList.toggle('active', m === mode);
  });
  document.getElementById('price-result').style.display = 'none';
}

function showResult({ mainLabel, mainValue, mini1Label, mini1Val, mini2Label, mini2Val,
                      sum1Label, sum1Val, sum2Label, sum2Val, sumProfit, sum3Label, sum3Val }) {
  document.getElementById('price-result-label').textContent = mainLabel;
  document.getElementById('price-result-value').textContent = mainValue;
  document.getElementById('mini-label-1').textContent = mini1Label;
  document.getElementById('mini-val-1').textContent   = mini1Val;
  document.getElementById('mini-label-2').textContent = mini2Label;
  document.getElementById('mini-val-2').textContent   = mini2Val;
  document.getElementById('sum-label-1').textContent  = sum1Label;
  document.getElementById('sum-val-1').textContent    = sum1Val;
  document.getElementById('sum-label-2').textContent  = sum2Label;
  document.getElementById('sum-val-2').textContent    = sum2Val;
  document.getElementById('sum-profit').textContent   = sumProfit;
  document.getElementById('sum-label-3').textContent  = sum3Label;
  document.getElementById('sum-val-3').textContent    = sum3Val;

  const resultEl = document.getElementById('price-result');
  resultEl.style.display = 'block';
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* --- Mode 1: Cost + Markup % → Selling Price --- */
function calcMarkup() {
  const cost   = parseFloat(document.getElementById('mk-cost').value)   || 0;
  const markup = parseFloat(document.getElementById('mk-markup').value) || 0;

  if (!cost)   { showToast('⚠ Enter the cost price!'); return; }
  if (!markup) { showToast('⚠ Enter the markup %!');   return; }

  const profit = cost * (markup / 100);
  const sell   = cost + profit;
  const margin = (profit / sell) * 100;

  showResult({
    mainLabel: 'Selling Price',
    mainValue: formatLKR(sell),
    mini1Label: 'Profit Amount',
    mini1Val:   formatLKR(profit),
    mini2Label: 'Profit Margin',
    mini2Val:   margin.toFixed(1) + '%',
    sum1Label: 'Cost Price',
    sum1Val:   formatLKR(cost),
    sum2Label: 'Markup',
    sum2Val:   markup.toFixed(1) + '%',
    sumProfit: formatLKR(profit),
    sum3Label: 'Selling Price',
    sum3Val:   formatLKR(sell),
  });
}

/* --- Mode 2: Cost + Margin % → Selling Price --- */
function calcMargin() {
  const cost   = parseFloat(document.getElementById('mg-cost').value)   || 0;
  const margin = parseFloat(document.getElementById('mg-margin').value) || 0;

  if (!cost)         { showToast('⚠ Enter the cost price!');         return; }
  if (!margin)       { showToast('⚠ Enter the target margin %!');    return; }
  if (margin >= 100) { showToast('⚠ Margin must be less than 100%!'); return; }

  const sell   = cost / (1 - margin / 100);
  const profit = sell - cost;
  const markup = (profit / cost) * 100;

  showResult({
    mainLabel: 'Selling Price',
    mainValue: formatLKR(sell),
    mini1Label: 'Profit Amount',
    mini1Val:   formatLKR(profit),
    mini2Label: 'Markup %',
    mini2Val:   markup.toFixed(1) + '%',
    sum1Label: 'Cost Price',
    sum1Val:   formatLKR(cost),
    sum2Label: 'Target Margin',
    sum2Val:   margin.toFixed(1) + '%',
    sumProfit: formatLKR(profit),
    sum3Label: 'Selling Price',
    sum3Val:   formatLKR(sell),
  });
}

/* --- Mode 3: Selling Price + Margin % → Cost Price --- */
function calcReverse() {
  const sell   = parseFloat(document.getElementById('rv-sell').value)   || 0;
  const margin = parseFloat(document.getElementById('rv-margin').value) || 0;

  if (!sell)         { showToast('⚠ Enter the selling price!');        return; }
  if (!margin)       { showToast('⚠ Enter the profit margin %!');      return; }
  if (margin >= 100) { showToast('⚠ Margin must be less than 100%!'); return; }

  const cost   = sell * (1 - margin / 100);
  const profit = sell - cost;
  const markup = (profit / cost) * 100;

  showResult({
    mainLabel: 'Cost Price',
    mainValue: formatLKR(cost),
    mini1Label: 'Profit Amount',
    mini1Val:   formatLKR(profit),
    mini2Label: 'Markup %',
    mini2Val:   markup.toFixed(1) + '%',
    sum1Label: 'Selling Price',
    sum1Val:   formatLKR(sell),
    sum2Label: 'Profit Margin',
    sum2Val:   margin.toFixed(1) + '%',
    sumProfit: formatLKR(profit),
    sum3Label: 'Max Cost Price',
    sum3Val:   formatLKR(cost),
  });
}

function resetPrice() {
  document.getElementById('price-result').style.display = 'none';
  ['mk-cost','mk-markup','mg-cost','mg-margin','rv-sell','rv-margin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

/* Enter key support */
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (currentMode === 'markup')  calcMarkup();
    if (currentMode === 'margin')  calcMargin();
    if (currentMode === 'reverse') calcReverse();
  }
});