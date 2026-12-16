export const printQueue = (number, label = "Sizning navbatingiz") => {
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
<style>
  @page { size: 80mm 50mm; margin: 0; }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 80mm;
    height: 50mm;
    overflow: hidden;
    background: #fff;
    color: #000;
    font-family: Arial, sans-serif;
  }
  .wrap {
    width: 80mm;
    height: 50mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
  .label { font-size: 18px; font-weight: 700; }
  .number { font-size: 72px; font-weight: 700; line-height: 1.1; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="label">${label}</div>
    <div class="number">${number}</div>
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
    win.focus();
    win.print();
  }, 150);
};