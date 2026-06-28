/* =============================================
   Biz Tools LK — profit.js
   Profit Calculator logic
   ============================================= */

'use strict';

const costInput    = document.getElementById('cost-price');
const sellInput    = document.getElementById('sell-price');
const qtyInput     = document.getElementById('quantity');
const calcBtn      = document.getElementById('calc-btn');
const resetBtn     = document.getElementById('reset-btn');
const resultSec    = document.getElementById('result-section');
const lossWarning  = document.getElementById('loss-warning');

function calculate() {
  const cost = parseFloat(costInput.value) || 0;
  const sell = parseFloat(sellInput.value) || 0;
  const qty  = parseInt(qtyInput.value)    || 1;

  if (!cost && !sell) { showToast('⚠ Enter cost and selling price!'); return; }
  if (!cost) { showToast('⚠ Enter the cost price!'); return; }
  if (!sell) { showToast('⚠ Enter the selling price!'); return; }

  const profitPerUnit = sell - cost;
  const margin  = sell !== 0 ? (profitPerUnit / sell) * 100 : 0;
  const markup  = cost !== 0 ? (profitPerUnit / cost) * 100 : 0;
  const totalProfit  = profitPerUnit * qty;
  const totalRevenue = sell * qty;
  const totalCost    = cost * qty;

  /* Result card */
  document.getElementById('res-profit').textContent = formatLKR(Math.abs(profitPerUnit));
  document.getElementById('res-sub').textContent    = profitPerUnit < 0 ? 'loss per unit' : 'per unit';
  document.getElementById('res-margin').textContent = margin.toFixed(1) + '%';
  document.getElementById('res-markup').textContent = markup.toFixed(1) + '%';

  /* Breakdown */
  document.getElementById('bd-cost').textContent = formatLKR(cost);
  document.getElementById('bd-sell').textContent = formatLKR(sell);

  const bdQtyRow       = document.getElementById('bd-qty-row');
  const bdTotalRow     = document.getElementById('bd-total-row');
  const bdTotalCostRow = document.getElementById('bd-total-cost-row');

  if (qty > 1) {
    document.getElementById('bd-qty').textContent        = qty;
    document.getElementById('bd-revenue').textContent    = formatLKR(totalRevenue);
    document.getElementById('bd-total-cost').textContent = formatLKR(totalCost);
    bdQtyRow.style.display       = 'flex';
    bdTotalRow.style.display     = 'flex';
    bdTotalCostRow.style.display = 'flex';
    document.getElementById('bd-profit-label').textContent = `Profit (${qty} units)`;
    document.getElementById('bd-profit').textContent       = formatLKR(Math.abs(totalProfit));
  } else {
    bdQtyRow.style.display       = 'none';
    bdTotalRow.style.display     = 'none';
    bdTotalCostRow.style.display = 'none';
    document.getElementById('bd-profit-label').textContent = 'Profit (1 unit)';
    document.getElementById('bd-profit').textContent       = formatLKR(Math.abs(profitPerUnit));
  }

  /* Loss warning */
  lossWarning.style.display = profitPerUnit < 0 ? 'block' : 'none';

  /* Color result red if loss */
  const profitValueEl = document.getElementById('res-profit');
  profitValueEl.style.color = profitPerUnit < 0 ? '#ff6b6b' : 'var(--gold)';

  resultSec.style.display = 'block';
  resultSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function reset() {
  costInput.value = '';
  sellInput.value = '';
  qtyInput.value  = '1';
  resultSec.style.display = 'none';
  costInput.focus();
}

calcBtn.addEventListener('click', calculate);
resetBtn.addEventListener('click', reset);

/* Calculate on Enter key */
[costInput, sellInput, qtyInput].forEach(inp => {
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') calculate(); });
});