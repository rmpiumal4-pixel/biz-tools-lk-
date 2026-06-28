/* =============================================
   Biz Tools LK — invoice.js
   Invoice Generator logic
   ============================================= */

'use strict';

/* --- State --- */
let rowCount = 0;

/* --- DOM Refs --- */
const itemsBody      = document.getElementById('items-body');
const addRowBtn      = document.getElementById('add-row-btn');
const vatToggle      = document.getElementById('vat-toggle');
const vatInputWrap   = document.getElementById('vat-input-wrap');
const vatRateInput   = document.getElementById('vat-rate');
const vatRowDisplay  = document.getElementById('vat-row-display');
const vatPctLabel    = document.getElementById('vat-pct-label');
const subtotalEl     = document.getElementById('subtotal');
const vatAmountEl    = document.getElementById('vat-amount');
const grandTotalEl   = document.getElementById('grand-total');
const pdfBtn         = document.getElementById('pdf-btn');
const waBtn          = document.getElementById('wa-btn');
const resetBtn       = document.getElementById('reset-btn');

/* --- Invoice Number --- */
function peekInvoiceNumber() {
  const n = parseInt(localStorage.getItem(KEYS.invoiceN) || '0') + 1;
  document.getElementById('invoice-number').value = 'INV-' + String(n).padStart(4, '0');
}

function incrementInvoiceNumber() {
  const n = parseInt(localStorage.getItem(KEYS.invoiceN) || '0') + 1;
  localStorage.setItem(KEYS.invoiceN, n);
  return 'INV-' + String(n).padStart(4, '0');
}

/* --- Date Defaults --- */
function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('invoice-date').value = today;
  // Default due date: 30 days later
  const due = new Date();
  due.setDate(due.getDate() + 30);
  document.getElementById('invoice-due').value = due.toISOString().split('T')[0];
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
  const sub    = getSubtotal();
  const useVAT = vatToggle.checked;
  const rate   = parseFloat(vatRateInput.value) || 0;
  const vat    = useVAT ? sub * (rate / 100) : 0;
  const grand  = sub + vat;

  subtotalEl.textContent  = formatLKR(sub);
  vatAmountEl.textContent = formatLKR(vat);
  grandTotalEl.textContent = formatLKR(grand);
  vatPctLabel.textContent  = rate;
}

/* --- VAT Toggle --- */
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
    invoiceNo:   document.getElementById('invoice-number').value,
    date:        document.getElementById('invoice-date').value,
    due:         document.getElementById('invoice-due').value,
    status:      document.getElementById('invoice-status').value,
    bizName:     profile.name    || '',
    bizPhone:    profile.phone   || '',
    bizAddress:  profile.address || '',
    bizEmail:    profile.email   || '',
    custName:    document.getElementById('cust-name').value.trim(),
    custPhone:   document.getElementById('cust-phone').value.trim(),
    custAddress: document.getElementById('cust-address').value.trim(),
    notes:       document.getElementById('invoice-notes').value.trim(),
    items,
    sub,
    vatRate: rate,
    vat,
    grand,
    useVAT: vatToggle.checked,
  };
}

/* --- PDF Generation --- */
function generatePDF(andSave = true) {
  const d = collectData();

  if (!d.items.length) { showToast('⚠ Add at least one item!'); return null; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const W = 210, margin = 14;
  let y = margin;

  /* Header bar */
  doc.setFillColor(26, 60, 46);
  doc.rect(0, 0, W, 28, 'F');

  /* Biz name */
  doc.setTextColor(244, 162, 20);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(d.bizName || 'Business Name', margin, 11);

  /* Biz sub info */
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 220, 210);
  const bizSub = [d.bizPhone, d.bizAddress, d.bizEmail].filter(Boolean).join('  |  ');
  if (bizSub) doc.text(bizSub, margin, 18);

  /* INVOICE label */
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', W - margin, 17, { align: 'right' });

  y = 36;

  /* Invoice meta — right side */
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 80, 70);
  const metaLines = [
    ['Invoice No.', d.invoiceNo],
    ['Date', d.date],
    d.due ? ['Due Date', d.due] : null,
    ['Status', d.status],
  ].filter(Boolean);

  let metaY = y;
  metaLines.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.text(label + ':', W - margin - 50, metaY);
    doc.setFont('helvetica', 'normal');
    doc.text(val, W - margin, metaY, { align: 'right' });
    metaY += 6;
  });

  /* Bill To */
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 140, 120);
  doc.text('BILL TO', margin, y);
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

  /* Divider */
  doc.setDrawColor(208, 221, 211);
  doc.line(margin, y, W - margin, y);
  y += 6;

  /* Items Table */
  const tableRows = d.items.map(item => [
    item.desc,
    item.qty,
    formatLKR(item.price),
    formatLKR(item.total),
  ]);

  doc.autoTable({
    startY: y,
    head: [['Description', 'Qty', 'Unit Price', 'Total']],
    body: tableRows,
    margin: { left: margin, right: margin },
    headStyles: {
      fillColor: [45, 106, 79],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 9,
    },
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

  /* Grand total bar */
  doc.setFillColor(26, 60, 46);
  doc.roundedRect(totalsX - 4, y - 4, W - margin - totalsX + 4 + margin, 11, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(244, 162, 20);
  doc.text('TOTAL:', totalsX, y + 3.5);
  doc.text(formatLKR(d.grand), W - margin, y + 3.5, { align: 'right' });
  y += 16;

  /* Notes */
  if (d.notes) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 140, 120);
    doc.text('Notes:', margin, y); y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(18, 32, 26);
    const noteLines = doc.splitTextToSize(d.notes, W - margin * 2);
    doc.text(noteLines, margin, y);
  }

  /* Footer */
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(160, 180, 170);
  doc.text('Generated by Biz Tools LK', W / 2, 290, { align: 'center' });

  if (andSave) {
    const invNo = incrementInvoiceNumber();
    doc.save(`${invNo}.pdf`);
    document.getElementById('invoice-number').value = invNo;
    showToast('✅ PDF downloaded!');
  }

  return doc;
}

/* --- WhatsApp Share --- */
waBtn.addEventListener('click', () => {
  const d = collectData();
  if (!d.items.length) { showToast('⚠ Add at least one item!'); return; }

  let msg = `*INVOICE*\n`;
  if (d.bizName)   msg += `From: ${d.bizName}\n`;
  if (d.bizPhone)  msg += `Phone: ${d.bizPhone}\n`;
  msg += `\nInvoice No: ${d.invoiceNo}\nDate: ${d.date}\n`;
  if (d.custName)  msg += `\nBill To: ${d.custName}\n`;
  msg += `\n*Items:*\n`;
  d.items.forEach(it => {
    msg += `• ${it.desc} × ${it.qty} = ${formatLKR(it.total)}\n`;
  });
  msg += `\nSubtotal: ${formatLKR(d.sub)}`;
  if (d.useVAT) msg += `\nVAT (${d.vatRate}%): ${formatLKR(d.vat)}`;
  msg += `\n*Total: ${formatLKR(d.grand)}*`;
  if (d.notes) msg += `\n\n${d.notes}`;

  const url = 'https://wa.me/?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
});

/* --- PDF Button --- */
pdfBtn.addEventListener('click', () => generatePDF(true));

/* --- Reset / Clear --- */
resetBtn.addEventListener('click', () => {
  if (!confirm('Clear all fields and start a new invoice?')) return;
  document.getElementById('cust-name').value    = '';
  document.getElementById('cust-phone').value   = '';
  document.getElementById('cust-address').value = '';
  document.getElementById('invoice-notes').value = '';
  document.getElementById('invoice-status').value = 'Unpaid';
  itemsBody.innerHTML = '';
  rowCount = 0;
  vatToggle.checked = false;
  vatInputWrap.style.display  = 'none';
  vatRowDisplay.style.display = 'none';
  setDefaultDates();
  peekInvoiceNumber();
  addRow();
  updateTotals();
  showToast('🗑 Cleared!');
});

/* --- Add Row Button --- */
addRowBtn.addEventListener('click', () => addRow());

/* --- Init --- */
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  peekInvoiceNumber();
  addRow(); // Start with one empty row
});