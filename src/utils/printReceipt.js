const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const sum = (n) => Math.round(Number(n) || 0).toLocaleString("uz-UZ");

const pad = (n) => String(n).padStart(2, "0");
const formatDateTime = (d) =>
  `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

const printHtml = ({ body, css = "", widthMm = 80 }) => {
  const iframe = document.createElement("iframe");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = win.document;

  doc.open();
  doc.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style id="page-size">@page { size: ${widthMm}mm 100mm; margin: 0; }</style>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: ${widthMm}mm;
    height: auto;
    background: #fff;
    color: #000;
  }
  #receipt { width: ${widthMm}mm; padding: 4mm; }
  ${css}
</style>
</head>
<body><div id="receipt">${body}</div></body>
</html>`);
  doc.close();

  const cleanup = () => {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  };
  win.onafterprint = cleanup;
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    // matn balandligini o'lchab, varaq balandligini shunga moslaymiz
    const px = doc.getElementById("receipt").getBoundingClientRect().height;
    const heightMm = Math.ceil((px * 25.4) / 96) + 4;
    doc.getElementById("page-size").textContent =
      `@page { size: ${widthMm}mm ${heightMm}mm; margin: 0; }`;

    win.focus();
    win.print();
  }, 250);
};

const DEBT_CSS = `
  body { font-family: "Courier New", monospace; font-size: 12px; line-height: 1.35; }
  .c { text-align: center; }
  .b { font-weight: 700; }
  .title { font-size: 15px; font-weight: 700; margin: 2px 0; }
  .line { border-top: 1px dashed #000; margin: 6px 0; }
  .row { display: flex; justify-content: space-between; gap: 6px; }
  .row span:last-child { text-align: right; }
  .item { margin-bottom: 5px; }
  .desc { font-size: 10px; }
  .total { font-size: 15px; font-weight: 700; }
`;

export const printDebt = (data) => {
  if (!data) return;
  const debts = data.debts || [];

  const patientRows = data.patient
    ? `<div class="row"><span>Bemor:</span><span>${esc(data.patient.full_name)}</span></div>
       ${
         data.patient.contact_number
           ? `<div class="row"><span>Tel:</span><span>${esc(data.patient.contact_number)}</span></div>`
           : ""
       }`
    : "";

  const debtRows = debts.length
    ? debts
        .map(
          (d) => `<div class="item">
            <div class="row"><span>${esc(d.title)}</span><span>${sum(d.amount)}</span></div>
            ${d.description ? `<div class="desc">${esc(d.description)}</div>` : ""}
          </div>`,
        )
        .join("")
    : `<div class="c">Qarz yo'q</div>`;

  const body = `
    <div class="c b">American Orthopedic Center</div>
    <div class="c title">Yotoq hisob cheki</div>
    <div class="c">${formatDateTime(new Date())}</div>
    <div class="line"></div>
    <div class="row"><span>Xona:</span><span>${esc(data.room_number)}</span></div>
    <div class="row"><span>Yotoq:</span><span>${esc(data.bed_name)}</span></div>
    ${patientRows}
    <div class="row"><span>Kunlik narx:</span><span>${sum(data.price_per_day)} so'm</span></div>
    <div class="row"><span>Hisoblangan kun:</span><span>${esc(data.billed_days)}</span></div>
    <div class="line"></div>
    ${debtRows}
    <div class="line"></div>
    <div class="row total"><span>JAMI QARZ:</span><span>${sum(data.total_debt)} so'm</span></div>
    <div class="c b" style="margin-top:4px">${data.has_debt ? "TO'LANMAGAN" : "TO'LANGAN"}</div>
    <div class="line"></div>
    <div class="c">Tashrifingiz uchun rahmat!</div>
    <div class="c">aoc.uz</div>
  `;

  printHtml({ body, css: DEBT_CSS, widthMm: 80 });
};