import React from "react";

const CSS = `
.queue-print-root { display: none; }

@media print {
  @page { size: 80mm 60mm; margin: 0; }

  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    height: auto !important;
    overflow: visible !important;
  }

  body > *:not(.queue-print-root) { display: none !important; }

  .queue-print-root {
    display: block !important;
    position: static !important;
    width: 72mm;
    padding: 6mm 4mm;
    box-sizing: content-box;
    text-align: center;
    color: #000;
    font-family: Arial, sans-serif;
  }

  .queue-print-root,
  .queue-print-root * {
    visibility: visible !important;
  }

  .queue-print-root .label {
    font-size: 20px;
    font-weight: 700;
  }

  .queue-print-root .number {
    font-size: 96px;
    font-weight: 700;
    line-height: 1.1;
    margin-top: 4px;
  }
}
`;

const QueueReceipt = ({ number, label = "Sizning navbatingiz" }) => {
  if (number == null) return null;

  return (
    <div className="queue-print-root">
      <style>{CSS}</style>
      <div className="label">{label}</div>
      <div className="number">{number}</div>
    </div>
  );
};

export default QueueReceipt;