const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

export const printQueue = ({
  number,
  doctorName,
  specialty,
  serviceName,
  label = "Sizning navbatingiz",
}) => {
  const iframe = document.createElement("iframe");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = win.document;

  // "Nima uchun": xizmat nomi bo'lsa shu, bo'lmasa mutaxassislik
  const purpose = serviceName || specialty || "";

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style id="page-size">@page { size: 80mm 70mm; margin: 0; }</style>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 80mm;
    background: #fff;
    color: #000;
    font-family: Arial, sans-serif;
  }
  #receipt {
    width: 80mm;
    padding: 5mm 4mm;
    text-align: center;
  }
  .clinic { font-size: 13px; font-weight: 700; letter-spacing: 0.3px; }
  .line { border-top: 1px dashed #000; margin: 6px 0; }
  .label { font-size: 16px; font-weight: 600; margin-top: 4px; }
  .number { font-size: 80px; font-weight: 800; line-height: 1.05; margin: 2px 0 4px; }
  .small { font-size: 11px; color: #333; margin-top: 4px; }
  .purpose { font-size: 14px; font-weight: 600; margin-top: 2px; }
  .doctor { font-size: 16px; font-weight: 700; margin-top: 2px; }
</style>
</head>
<body>
  <div id="receipt">
    <div class="clinic">American Orthopedic Center</div>
    <div class="line"></div>
    <div class="label">${esc(label)}</div>
    <div class="number">${esc(number)}</div>
    <div class="line"></div>
    ${purpose ? `<div class="small">Qabul turi</div><div class="purpose">${esc(purpose)}</div>` : ""}
    ${doctorName ? `<div class="small" style="margin-top:8px">Shifokor</div><div class="doctor">${esc(doctorName)}</div>` : ""}
  </div>
</body>
</html>`);
  doc.close();

  const cleanup = () => {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };
  win.onafterprint = cleanup;
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    // varaq balandligini matnga moslash
    const px = doc.getElementById("receipt").getBoundingClientRect().height;
    const heightMm = Math.ceil((px * 25.4) / 96) + 2;
    doc.getElementById("page-size").textContent =
      `@page { size: 80mm ${heightMm}mm; margin: 0; }`;

    win.focus();
    win.print();
  }, 250);
};