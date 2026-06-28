/* =============================================
   Biz Tools LK — quotation.js
   Quotation Generator logic
   ============================================= */

'use strict';

let rowCount = 0;

const itemsBody     = document.getElementById('items-body');
const addRowBtn     = document.getElementById('add-row-btn');
const vatToggle     = document.getElementById('vat-toggle');
const vatInputWrap  = document.getElementById('vat-input-wrap');
const vatRateInput  = document.getElementById('vat-rate');
const vatRowDisplay = document.getElementById('vat-row-display');
const vatPctLabel   = document.getElementById('vat-pct-label');
const subtotalEl    = document.getElementById('subtotal');
const vatAmountEl   = document.getElementById('vat-amount');
const grandTotalEl  = document.getElementById('grand-total');
const pdfBtn        = document.getElementById('pdf-btn');
const waBtn         = document.getElementById('wa-btn');
const resetBtn      = document.getElementById('reset-btn');

/* --- Quote Number --- */
function peekQuoteNumber() {
  const n = parseInt(localStorage.getItem(KEYS.quoteN) || '0') + 1;
  document.getElementById('quote-number').value = 'QT-' + String(n).padStart(4, '0');
}

function incrementQuoteNumber() {
  const n = parseInt(localStorage.getItem(KEYS.quoteN) || '0') + 1;
  localStorage.setItem(KEYS.quoteN, n);
  return 'QT-' + String(n).padStart(4, '0');
}

/* --- Dates --- */
function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('quote-date').value = today;
  const valid = new Date();
  valid.setDate(valid.getDate() + 7);
  document.getElementById('quote-valid').value = valid.toISOString().split('T')[0];
}

/* --- Items Table --- */
function addRow(desc = '', qty = '', price = '') {
  rowCount++;
  const id = rowCount;
  const tr = document.createElement('tr');
  tr.dataset.rowId = id;
  tr.innerHTML = `
    <td><input type="text" class="item-desc" placeholder="Item description" maxlength="100" value="${escAttr(desc)}"></td>
    <td><input type="number" class="item-qty" placeholder="1" min="0" step="any" value="${escAttr(qty)}"></td>
    <td><input type="number" class="item-price" placeholder="0.00" min="0" step="any" value="${escAttr(price)}"></td>
    <td class="item-total">Rs. 0.00</td>
    <td><button class="btn-remove-row" data-row="${id}" title="Remove">✕</button></td>
  `;
  itemsBody.appendChild(tr);
  updateRowTotal(tr);

  tr.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => {
    updateRowTotal(tr);
    updateTotals();
  }));

  tr.querySelector('.btn-remove-row').addEventListener('click', () => {
    tr.remove();
    updateTotals();
  });
}

function updateRowTotal(tr) {
  const qty   = parseFloat(tr.querySelector('.item-qty').value)   || 0;
  const price = parseFloat(tr.querySelector('.item-price').value) || 0;
  tr.querySelector('.item-total').textContent = formatLKR(qty * price);
}

function getSubtotal() {
  let total = 0;
  itemsBody.querySelectorAll('tr').forEach(tr => {
    const qty   = parseFloat(tr.querySelector('.item-qty').value)   || 0;
    const price = parseFloat(tr.querySelector('.item-price').value) || 0;
    total += qty * price;
  });
  return total;
}

function updateTotals() {
  const sub   = getSubtotal();
  const rate  = vatToggle.checked ? (parseFloat(vatRateInput.value) || 0) : 0;
  const vat   = sub * (rate / 100);
  const grand = sub + vat;

  subtotalEl.textContent   = formatLKR(sub);
  vatAmountEl.textContent  = formatLKR(vat);
  grandTotalEl.textContent = formatLKR(grand);
  vatPctLabel.textContent  = rate;
}

vatToggle.addEventListener('change', () => {
  vatInputWrap.style.display  = vatToggle.checked ? 'flex' : 'none';
  vatRowDisplay.style.display = vatToggle.checked ? 'flex' : 'none';
  updateTotals();
});

vatRateInput.addEventListener('input', updateTotals);

/* --- Collect Data --- */
function collectData() {
  const profile = getProfile();
  const items   = [];

  itemsBody.querySelectorAll('tr').forEach(tr => {
    const desc  = tr.querySelector('.item-desc').value.trim();
    const qty   = parseFloat(tr.querySelector('.item-qty').value)   || 0;
    const price = parseFloat(tr.querySelector('.item-price').value) || 0;
    if (desc || qty || price) {
      items.push({ desc, qty, price, total: qty * price });
    }
  });

  const sub   = getSubtotal();
  const rate  = vatToggle.checked ? (parseFloat(vatRateInput.value) || 0) : 0;
  const vat   = sub * (rate / 100);
  const grand = sub + vat;

  return {
    quoteNo:     document.getElementById('quote-number').value,
    date:        document.getElementById('quote-date').value,
    valid:       document.getElementById('quote-valid').value,
    status:      document.getElementById('quote-status').value,
    bizName:     profile.name    || '',
    bizPhone:    profile.phone   || '',
    bizAddress:  profile.address || '',
    bizEmail:    profile.email   || '',
    custName:    document.getElementById('cust-name').value.trim(),
    custPhone:   document.getElementById('cust-phone').value.trim(),
    custAddress: document.getElementById('cust-address').value.trim(),
    notes:       document.getElementById('quote-notes').value.trim(),
    items, sub, vatRate: rate, vat, grand, useVAT: vatToggle.checked,
  };
}

/* --- PDF Generation --- */
function generatePDF() {
  const d = collectData();
  if (!d.items.length) { showToast('⚠ Add at least one item!'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, margin = 14;
  let y = margin;

  /* Header */
  doc.setFillColor(26, 60, 46);
  doc.rect(0, 0, W, 28, 'F');

  doc.setTextColor(244, 162, 20);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(d.bizName || 'Business Name', margin, 11);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 220, 210);
  const bizSub = [d.bizPhone, d.bizAddress, d.bizEmail].filter(Boolean).join('  |  ');
  if (bizSub) doc.text(bizSub, margin, 18);

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('QUOTATION', W - margin, 17, { align: 'right' });

  y = 36;

  /* Meta */
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 80, 70);
  const metaLines = [
    ['Quotation No.', d.quoteNo],
    ['Date', d.date],
    ['Valid Until', d.valid],
    ['Status', d.status],
  ];

  let metaY = y;
  metaLines.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label + ':', W - margin - 50, metaY);
    doc.setFont('helvetica', 'normal');
    doc.text(val, W - margin, metaY, { align: 'right' });
    metaY += 6;
  });

  /* Quote To */
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 140, 120);
  doc.text('QUOTE TO', margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(18, 32, 26);
  if (d.custName)    { doc.text(d.custName, margin, y);    y += 5; }
  if (d.custPhone)   { doc.text(d.custPhone, margin, y);   y += 5; }
  if (d.custAddress) {
    const lines = doc.splitTextToSize(d.custAddress, 80);
    doc.text(lines, margin, y); y += lines.length * 5;
  }

  y = Math.max(y, metaY) + 6;

  doc.setDrawColor(208, 221, 211);
  doc.line(margin, y, W - margin, y);
  y += 6;

  /* Items Table */
  doc.autoTable({
    startY: y,
    head: [['Description', 'Qty', 'Unit Price', 'Total']],
    body: d.items.map(it => [it.desc, it.qty, formatLKR(it.price), formatLKR(it.total)]),
    margin: { left: margin, right: margin },
    headStyles: { fillColor: [45, 106, 79], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: [18, 32, 26] },
    alternateRowStyles: { fillColor: [238, 243, 239] },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 32, halign: 'right' },
      3: { cellWidth: 32, halign: 'right' },
    },
  });

  y = doc.lastAutoTable.finalY + 6;

  /* Totals */
  const totalsX = W - margin - 70;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(74, 99, 85);
  doc.text('Subtotal:', totalsX, y);
  doc.text(formatLKR(d.sub), W - margin, y, { align: 'right' });
  y += 6;

  if (d.useVAT) {
    doc.text(`VAT (${d.vatRate}%):`, totalsX, y);
    doc.text(formatLKR(d.vat), W - margin, y, { align: 'right' });
    y += 6;
  }

  doc.setFillColor(26, 60, 46);
  doc.roundedRect(totalsX - 4, y - 4, W - margin - totalsX + 4 + margin, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(244, 162, 20);
  doc.text('TOTAL:', totalsX, y + 3.5);
  doc.text(formatLKR(d.grand), W - margin, y + 3.5, { align: 'right' });
  y += 16;

  if (d.notes) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 140, 120);
    doc.text('Terms & Notes:', margin, y); y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(18, 32, 26);
    doc.text(doc.splitTextToSize(d.notes, W - margin * 2), margin, y);
  }

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(160, 180, 170);
  doc.text('Generated by Biz Tools LK', W / 2, 290, { align: 'center' });

  const qNo = incrementQuoteNumber();
  doc.save(`${qNo}.pdf`);
  document.getElementById('quote-number').value = qNo;
  showToast('✅ PDF downloaded!');
}

/* --- WhatsApp Share --- */
waBtn.addEventListener('click', () => {
  const d = collectData();
  if (!d.items.length) { showToast('⚠ Add at least one item!'); return; }

  let msg = `*QUOTATION*\n`;
  if (d.bizName)  msg += `From: ${d.bizName}\n`;
  if (d.bizPhone) msg += `Phone: ${d.bizPhone}\n`;
  msg += `\nQuotation No: ${d.quoteNo}\nDate: ${d.date}\nValid Until: ${d.valid}\n`;
  if (d.custName) msg += `\nQuote To: ${d.custName}\n`;
  msg += `\n*Items:*\n`;
  d.items.forEach(it => {
    msg += `• ${it.desc} × ${it.qty} = ${formatLKR(it.total)}\n`;
  });
  msg += `\nSubtotal: ${formatLKR(d.sub)}`;
  if (d.useVAT) msg += `\nVAT (${d.vatRate}%): ${formatLKR(d.vat)}`;
  msg += `\n*Total: ${formatLKR(d.grand)}*`;
  if (d.notes) msg += `\n\n${d.notes}`;

  window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
});

/* --- PDF Button --- */
pdfBtn.addEventListener('click', generatePDF);

/* --- Reset --- */
resetBtn.addEventListener('click', () => {
  if (!confirm('Clear all fields and start a new quotation?')) return;
  document.getElementById('cust-name').value    = '';
  document.getElementById('cust-phone').value   = '';
  document.getElementById('cust-address').value = '';
  document.getElementById('quote-notes').value  = '';
  document.getElementById('quote-status').value = 'Pending';
  itemsBody.innerHTML = '';
  rowCount = 0;
  vatToggle.checked = false;
  vatInputWrap.style.display  = 'none';
  vatRowDisplay.style.display = 'none';
  setDefaultDates();
  peekQuoteNumber();
  addRow();
  updateTotals();
  showToast('🗑 Cleared!');
});

addRowBtn.addEventListener('click', () => addRow());

/* --- Init --- */
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  peekQuoteNumber();
  addRow();
});