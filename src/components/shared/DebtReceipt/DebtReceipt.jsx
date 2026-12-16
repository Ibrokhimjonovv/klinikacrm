import React from "react";

const CLINIC_NAME = "American Orthopedic Center";
const SITE_LABEL = "aoc.uz";

const pad = (n) => String(n).padStart(2, "0");
const formatDateTime = (d) =>
  `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

const sum = (n) => Math.round(Number(n) || 0).toLocaleString("uz-UZ");

const CSS = `
.debt-print-root { display: none; }

@media print {
  @page { size: 80mm 297mm; margin: 0; }

  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    height: auto !important;
    overflow: visible !important;
  }

  /* qolgan hamma narsani yashirish (display:none — joy ham egallamaydi) */
  body > *:not(.debt-print-root) { display: none !important; }

  .debt-print-root {
    display: block !important;
    position: static !important;
    width: 72mm;
    padding: 4mm;
    box-sizing: content-box;
    color: #000;
    font-family: "Courier New", monospace;
    font-size: 12px;
    line-height: 1.35;
  }

  /* global "visibility: hidden" qoidalarini bekor qilish */
  .debt-print-root,
  .debt-print-root * {
    visibility: visible !important;
  }

  .debt-print-root .c { text-align: center; }
  .debt-print-root .b { font-weight: 700; }
  .debt-print-root .title { font-size: 15px; font-weight: 700; margin: 2px 0; }
  .debt-print-root .line { border-top: 1px dashed #000; margin: 6px 0; }
  .debt-print-root .row { display: flex; justify-content: space-between; gap: 6px; }
  .debt-print-root .row span:last-child { text-align: right; white-space: nowrap; }
  .debt-print-root .item { margin-bottom: 5px; }
  .debt-print-root .desc { font-size: 10px; }
  .debt-print-root .total { font-size: 15px; font-weight: 700; }
}
`;

const DebtReceipt = ({ data }) => {
  if (!data) return null;
  const now = new Date();
  const debts = data.debts || [];

  return (
    <div className="debt-print-root">
      <style>{CSS}</style>

      <div className="c b">{CLINIC_NAME}</div>
      <div className="c title">Yotoq hisob cheki</div>
      <div className="c">{formatDateTime(now)}</div>

      <div className="line" />

      <div className="row">
        <span>Xona:</span>
        <span>{data.room_number}</span>
      </div>
      <div className="row">
        <span>Yotoq:</span>
        <span>{data.bed_name}</span>
      </div>
      {data.patient && (
        <>
          <div className="row">
            <span>Bemor:</span>
            <span>{data.patient.full_name}</span>
          </div>
          {data.patient.contact_number && (
            <div className="row">
              <span>Tel:</span>
              <span>{data.patient.contact_number}</span>
            </div>
          )}
        </>
      )}
      <div className="row">
        <span>Kunlik narx:</span>
        <span>{sum(data.price_per_day)} so'm</span>
      </div>
      <div className="row">
        <span>Hisoblangan kun:</span>
        <span>{data.billed_days}</span>
      </div>

      <div className="line" />

      {debts.length === 0 ? (
        <div className="c">Qarz yo'q</div>
      ) : (
        debts.map((d) => (
          <div className="item" key={`${d.type}-${d.id}`}>
            <div className="row">
              <span>{d.title}</span>
              <span>{sum(d.amount)}</span>
            </div>
            {d.description && <div className="desc">{d.description}</div>}
          </div>
        ))
      )}

      <div className="line" />

      <div className="row total">
        <span>JAMI QARZ:</span>
        <span>{sum(data.total_debt)} so'm</span>
      </div>
      <div className="c b" style={{ marginTop: 4 }}>
        {data.has_debt ? "TO'LANMAGAN" : "TO'LANGAN"}
      </div>

      <div className="line" />

      <div className="c">Tashrifingiz uchun rahmat!</div>
      <div className="c">{SITE_LABEL}</div>
    </div>
  );
};

export default DebtReceipt;
