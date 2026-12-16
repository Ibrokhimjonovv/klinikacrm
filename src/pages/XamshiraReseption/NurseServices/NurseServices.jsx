import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import s from "./NurseServices.module.scss";
import { api } from "../../../App";
import Modal from "../../../components/Modal/Modal";
import { printQueue } from "../../../utils/printQueue";

const SERVICES_PATH = (doctorId) => `/assist-doctors/${doctorId}/services/`;
const serviceRoute = (doctorId, id) =>
  `/nurse/doctor/${doctorId}/service/${id}`;

const MAX_QUEUE = 30;
const queueKey = (doctorId) => `nurse_queue_${doctorId}`;

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
});

const formatSum = (n) =>
  Math.round(Number(n) || 0).toLocaleString("uz-UZ") + " so'm";

const readLastQueue = (doctorId) => {
  try {
    const v = parseInt(localStorage.getItem(queueKey(doctorId)), 10);
    return Number.isNaN(v) ? 0 : v;
  } catch {
    return 0;
  }
};

const NurseServices = () => {
  const navigate = useNavigate();
  const { doctorId } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const [lastQueue, setLastQueue] = useState(() => readLastQueue(doctorId));
  const [ticket, setTicket] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => {
    setLastQueue(readLastQueue(doctorId));
  }, [doctorId]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${api}${SERVICES_PATH(doctorId)}`, {
          headers: authHeaders(localStorage.getItem("hospital_access")),
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();

        setDoctor(data.doctor || null);
        const list = Array.isArray(data)
          ? data
          : data.services || data.results || [];
        setServices(list.filter((sv) => sv.is_active !== false));
      } catch (err) {
        console.error("Xizmatlarni olishda xatolik:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [doctorId]);

  const filtered = useMemo(
    () =>
      services.filter((sv) =>
        (sv.name || "").toLowerCase().includes(search.toLowerCase()),
      ),
    [services, search],
  );

  const takeQueue = () => {
    const last = readLastQueue(doctorId);
    const next = last >= MAX_QUEUE ? 1 : last + 1;

    try {
      localStorage.setItem(queueKey(doctorId), String(next));
    } catch (err) {
      console.error("Navbatni saqlashda xatolik:", err);
    }

    setLastQueue(next);
    setTicket({
      number: next,
      serviceName:
        search.trim() && filtered.length === 1 ? filtered[0].name : null,
    });
    setReceiptOpen(true);
  };

  const clearQueue = () => {
    try {
      localStorage.removeItem(queueKey(doctorId));
    } catch (err) {
      console.error(err);
    }
    setLastQueue(0);
    setTicket(null);
    setReceiptOpen(false);
    setClearOpen(false);
  };

  if (loading) return <p>Xizmatlar yuklanmoqda...</p>;
  if (error) return <p>Xizmatlarni yuklashda xatolik: {error}</p>;

  // const patientInfo = ticket
  //   ? [
  //       { label: "Shifokor", value: doctor?.full_name || "—" },
  //       ...(doctor?.specialty
  //         ? [{ label: "Mutaxassislik", value: doctor.specialty }]
  //         : []),
  //       ...(ticket.serviceName
  //         ? [{ label: "Xizmat", value: ticket.serviceName }]
  //         : []),
  //     ]
  //   : [];

  return (
    <div className={s.HomeContainer}>
      <div className={s.TopRow}>
        <div>
          <button
            type="button"
            className={s.BackBtn}
            onClick={() => navigate("/nurse/services")}
          >
            <i className="bi bi-arrow-left"></i> Shifokorlarga qaytish
          </button>
          <h1>{doctor?.full_name || "Xizmatlar"}</h1>
          <p>
            {doctor?.specialty ? `${doctor.specialty} · ` : ""}
            Xizmatni tanlang va bemorni biriktiring
          </p>
        </div>

        <div className={s.SearchBox}>
          <i className="bi bi-search"></i>
          <input
            type="text"
            placeholder="Xizmat nomi bo'yicha qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className={s.QueueBar}>
        <div className={s.QueueLast}>
          <span>Oxirgi navbat</span>
          <b>{lastQueue || "—"}</b>
        </div>

        <button type="button" className={s.QueueBtn} onClick={takeQueue}>
          <i className="bi bi-ticket-perforated"></i> Navbat olish
        </button>
        <button
          type="button"
          className={s.QueueClearBtn}
          onClick={() => setClearOpen(true)}
          disabled={!lastQueue}
        >
          <i className="bi bi-trash"></i> Navbatni tozalash
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className={s.Empty}>Xizmat topilmadi</p>
      ) : (
        <div className={s.ServicesGrid}>
          {filtered.map((sv) => (
            <button
              type="button"
              key={sv.id}
              className={s.ServiceCard}
              onClick={() => navigate(serviceRoute(doctorId, sv.id))}
            >
              <div className={s.ServiceIcon}>
                <i className="bi bi-heart-pulse"></i>
              </div>
              <h3>{sv.name}</h3>
              {sv.description && (
                <p className={s.ServiceDesc}>{sv.description}</p>
              )}
              <div className={s.ServiceFooter}>
                <span className={s.ServicePrice}>{formatSum(sv.price)}</span>
                <i className="bi bi-chevron-right"></i>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal isOpen={receiptOpen} onClose={() => setReceiptOpen(false)}>
        {ticket && (
          <div className={s.ReceiptModal}>
            <h2>Sizning navbatingiz</h2>
            <div className={s.BigNumber}>{ticket.number}</div>
            <p className={s.ReceiptDoctor}>{doctor?.full_name}</p>

            <div className={s.ReceiptActions}>
              <button
                type="button"
                className={s.QueueBtn}
                onClick={() =>
                  printQueue({
                    number: ticket.number,
                    doctorName: doctor?.full_name,
                    specialty: doctor?.specialty,
                    serviceName: ticket.serviceName,
                  })
                }
              >
                <i className="bi bi-printer"></i> Chop etish
              </button>
              <button
                type="button"
                className={s.QueueClearBtn}
                onClick={() => setReceiptOpen(false)}
              >
                Yopish
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={clearOpen} onClose={() => setClearOpen(false)}>
        <div className={s.ConfirmModal}>
          <div className={s.ConfirmIcon}>
            <i className="bi bi-exclamation-triangle-fill"></i>
          </div>
          <h2>Navbatni tozalash</h2>
          <p>
            Hozirgi oxirgi navbat <b>{lastQueue}</b>. Tozalagandan keyin navbat
            qaytadan <b>1</b> dan boshlanadi. Davom etasizmi?
          </p>

          <div className={s.ReceiptActions}>
            <button
              type="button"
              className={s.QueueClearBtn}
              onClick={clearQueue}
            >
              <i className="bi bi-trash"></i> Ha, tozalash
            </button>
            <button
              type="button"
              className={s.CancelBtn}
              onClick={() => setClearOpen(false)}
            >
              Bekor qilish
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NurseServices;
