import { PaymentRecord } from '../types/academy';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function downloadPaymentReceipt(
  record: PaymentRecord,
  brandName = 'GYAN DHARA',
  helplinePhone = '+91 91234 56789'
): void {
  const safeBrand = escapeHtml(brandName);
  const safeReceipt = escapeHtml(record.receiptNo);
  const safeTxn = escapeHtml(record.transactionId);
  const safeStudent = escapeHtml(record.studentName);
  const safeRoll = escapeHtml(record.rollNumber);
  const safeCourse = escapeHtml(record.courseTitle);
  const safeCategory = escapeHtml(record.examCategory);
  const safeMethod = escapeHtml(record.paymentMethod);
  const safeHint = escapeHtml(record.paymentAccountHint || 'Verified');
  const safeDate = escapeHtml(record.paidAt);
  const safeStatus = escapeHtml(record.status);
  const safeNotes = escapeHtml(record.notes || 'Course Enrollment Fee');
  const safePhone = escapeHtml(helplinePhone);
  const amountFormatted = `₹${record.amountInr.toLocaleString('en-IN')}`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Fee Receipt - ${safeReceipt}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; margin: 0; padding: 32px; color: #0f172a; }
    .card { max-width: 680px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(30,20,112,0.08); }
    .header { background: linear-gradient(135deg, #1E1470, #4C2CE0); color: #ffffff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-size: 20px; font-weight: 800; letter-spacing: 0.5px; margin: 0; }
    .sub { font-size: 12px; color: #fde68a; margin: 4px 0 0; font-weight: 700; }
    .badge { background: #10b981; color: #ffffff; padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; }
    .body { padding: 24px 28px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; font-weight: 700; }
    .val { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 3px; }
    .mono { font-family: ui-monospace, monospace; }
    .table { width: 100%; border-collapse: collapse; margin-top: 12px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    .table th { background: #f1f5f9; text-align: left; padding: 10px 14px; font-size: 12px; color: #475569; }
    .table td { padding: 12px 14px; font-size: 14px; border-top: 1px solid #e2e8f0; }
    .total { text-align: right; font-size: 18px; font-weight: 800; color: #28157A; }
    .footer { background: #f8fafc; padding: 16px 28px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <h1 class="brand">${safeBrand}</h1>
        <p class="sub">OFFICIAL COURSE FEE RECEIPT</p>
      </div>
      <div class="badge">${safeStatus.toUpperCase()}</div>
    </div>
    <div class="body">
      <div class="grid">
        <div>
          <div class="label">Receipt Number</div>
          <div class="val mono">${safeReceipt}</div>
        </div>
        <div>
          <div class="label">Transaction ID</div>
          <div class="val mono">${safeTxn}</div>
        </div>
        <div>
          <div class="label">Student Name</div>
          <div class="val">${safeStudent}</div>
        </div>
        <div>
          <div class="label">Student Roll ID</div>
          <div class="val mono">${safeRoll}</div>
        </div>
        <div>
          <div class="label">Payment Date &amp; Time</div>
          <div class="val">${safeDate}</div>
        </div>
        <div>
          <div class="label">Payment Mode</div>
          <div class="val">${safeMethod} (${safeHint})</div>
        </div>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Course / Batch Description</th>
            <th>Category</th>
            <th style="text-align:right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${safeCourse}</strong><br><span style="font-size:12px;color:#64748b;">${safeNotes}</span></td>
            <td>${safeCategory}</td>
            <td class="total">${amountFormatted}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="footer">
      <span>Computer-generated receipt · ${safeBrand}</span>
      <span>Helpline: ${safePhone}</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${record.receiptNo}-${record.rollNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
