import React, { useEffect, useMemo, useState } from "react";
import styles from "./NurseRooms.module.scss";
import { api } from "../../../App";
import Pagination from "../../../components/shared/Pagination/Pagination";
import usePagination from "../../../components/shared/Pagination/usePagination";
import Select from "react-select";

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

const ROOM_TYPE_LABELS = {
  STANDARD: "Standard",
  LUX: "Lux",
};

const OTHER_FLOOR = "other";

const floorLabel = (floor) =>
  floor === OTHER_FLOOR ? "Boshqa" : `${floor}-qavat`;

const formatSum = (n) => Number(n || 0).toLocaleString("uz-UZ");

const bedLabel = (name) => {
  const code = String(name || "")
    .trim()
    .toUpperCase()
    .charCodeAt(0);
  if (code >= 65 && code <= 90) return `${code - 64}-yotoq`;
  return name ? `${name}-yotoq` : "-";
};

const activeBeds = (room) => (room.beds || []).filter((b) => b.is_active);

const compareFloors = (a, b) => {
  if (a === OTHER_FLOOR) return 1;
  if (b === OTHER_FLOOR) return -1;
  return Number(a) - Number(b);
};

const SERVICE_SELECT_STYLES = {
  control: (base) => ({
    ...base,
    borderRadius: '8px',
    borderColor: '#cbd5e1',
    padding: '2px',
    boxShadow: 'none',
    fontSize: '0.9rem'
  }),
  menu: (base) => ({
    ...base,
    zIndex: 9999
  })
};

const NurseRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [expandedRoomId, setExpandedRoomId] = useState(null);
  const [search, setSearch] = useState("");
  const [onlyFree, setOnlyFree] = useState(false);
  const [activeFloor, setActiveFloor] = useState("all");

  const [daysByRoom, setDaysByRoom] = useState({});
  
  // Modal State
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  // Tanlov ma'lumotlari
  const [patients, setPatients] = useState([]);
  const [patientsLoading, setPatientsLoading] = useState(false);
  const [patientSearch, setPatientSearch] = useState("");
  const [selectedPatientId, setSelectedPatientId] = useState("");
  
  // Shablonlar
  const [templates, setTemplates] = useState([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  
  const [assignNote, setAssignNote] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignError, setAssignError] = useState("");

  const getDaysForRoom = (roomId) => daysByRoom[roomId] ?? 1;

  const setDaysForRoom = (roomId, value) => {
    const n = Math.max(1, Number(value) || 1);
    setDaysByRoom((prev) => ({ ...prev, [roomId]: n }));
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/rooms/`, {
        method: "GET",
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.results || [];
      setRooms(list.filter((r) => r.is_active));
    } catch (err) {
      console.error("Xonalarni olishda xatolik:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchPatients = async () => {
    try {
      setPatientsLoading(true);
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/patientInfo/`, {
        headers: authHeaders(token),
      });
      if (res.ok) {
        const data = await res.json();
        setPatients(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error("Bemorlarni yuklashda xatolik:", err);
    } finally {
      setPatientsLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      setTemplatesLoading(true);
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/treatment-templates/`, {
        headers: authHeaders(token),
      });
      if (res.ok) {
        const data = await res.json();
        setTemplates(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error("Shablonlarni yuklashda xatolik:", err);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const openAssignModal = (room, bed, e) => {
    e.stopPropagation();
    setSelectedRoom(room);
    setSelectedBed(bed);
    setAssignModalOpen(true);
    setSelectedPatientId("");
    setSelectedTemplateId("");
    setAssignNote("");
    setAssignError("");
    fetchPatients();
    fetchTemplates();
  };

  const closeAssignModal = () => {
    setAssignModalOpen(false);
    setSelectedBed(null);
    setSelectedRoom(null);
  };

  const handleAssignBed = async () => {
    if (!selectedPatientId) {
      setAssignError("Iltimos, bemorni tanlang!");
      return;
    }
    if (!selectedTemplateId) {
      setAssignError("Iltimos, davolash shablonini tanlang!");
      return;
    }

    setIsAssigning(true);
    setAssignError("");

    try {
      const token = localStorage.getItem("hospital_access");
      const template = templates.find(t => t.id === Number(selectedTemplateId));
      
      const patientObj = patients.find(p => p.id === Number(selectedPatientId));
      const activeComplaint = patientObj?.complaints?.find(
        c => c.status === "WAITING" || c.status === "IN_PROGRESS"
      );

      if (!activeComplaint) {
        throw new Error("Bu bemorda faol shikoyat (ko'rik) topilmadi. Avval qabulxonada ro'yxatdan o'tkazilishi kerak.");
      }

      const daysPayload = template.days.map(tDay => ({
        day_number: tDay.day_number,
        note: tDay.note || '',
        price: 0,
        items: tDay.items.map(tItem => ({
          text: tItem.text,
          time: tItem.time || null,
          service: tItem.service || null,
          dif: false
        })),
        medicines: tDay.items.filter(i => i.medicine).map(tItem => ({
          medicine: tItem.medicine,
          quantity: tItem.quantity || 1,
        }))
      }));

      const planPayload = {
        complaint: activeComplaint.id,
        diagnosis: template.diagnosis,
        care_type: 'INPATIENT',
        days: daysPayload,
        assigned_by: template.created_by, // ⚠️ Bu shifokorning User ID si
      };

      // 1. Davolash rejasini yaratish
       const planRes = await fetch(`${api}/treatmentPlan/`, {
        method: "POST",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(planPayload),
      });

      const planData = await planRes.json();
      
      // XATONI KONSOLGA CHIQARISH
      console.log("Reja yaratish javobi:", planRes.status, planData);

      if (!planRes.ok) {
        // Backend qaytargan aniq xatoni ko'rsatish
        const errorMsg = planData?.error ? JSON.stringify(planData.error) : "Davolash rejasini yaratishda xatolik";
        throw new Error(errorMsg);
      }

      const newPlanId = planData?.id || planData?.data?.id;

      // 2. Yotoqqa biriktirish
      const assignRes = await fetch(`${api}/room-assignments/`, {
        method: "POST",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bed: selectedBed.id,
          patient: Number(selectedPatientId),
          treatment_plan: newPlanId,
          price_per_day: selectedRoom.price_per_day,
          start_date: new Date().toISOString(),
          status: "ACTIVE",
          note: assignNote || `Shablon: ${template?.name || ''}`,
          assigned_by: template?.created_by, 
        }),
      });

      if (!assignRes.ok) {
        const errData = await assignRes.json();
        throw new Error(errData?.detail || errData?.message || "Yotoqqa biriktirishda xatolik");
      }

      fetchRooms();
      closeAssignModal();
    } catch (err) {
      console.error(err);
      setAssignError(err.message);
    } finally {
      setIsAssigning(false);
    }
  };

  const handleFreeBed = async (roomId, bed, e) => {
    e.stopPropagation();
    if (!window.confirm("Rostdan ham bu yotoqni bo'shatmoqchimisiz?")) return;

    try {
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/beds/${bed.id}/`, {
        method: "PATCH",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_occupied: false }),
      });

      if (res.ok) {
        fetchRooms();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const floors = useMemo(() => {
    const set = new Set(rooms.map((r) => r.floor ?? OTHER_FLOOR));
    return Array.from(set).sort(compareFloors);
  }, [rooms]);

  const sortedRooms = useMemo(() => {
    const q = search.trim().toLowerCase();

    return rooms
      .filter((room) => {
        const floorKey = room.floor ?? OTHER_FLOOR;
        if (activeFloor !== "all" && String(floorKey) !== String(activeFloor))
          return false;

        const freeCount = activeBeds(room).filter((b) => !b.is_occupied).length;
        if (onlyFree && freeCount === 0) return false;

        if (q) {
          const haystack =
            `${floorLabel(floorKey)} ${room.number} ${room.number}-xona`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const byFloor = compareFloors(
          a.floor ?? OTHER_FLOOR,
          b.floor ?? OTHER_FLOOR,
        );
        if (byFloor !== 0) return byFloor;
        return String(a.number).localeCompare(String(b.number), undefined, {
          numeric: true,
        });
      });
  }, [rooms, search, onlyFree, activeFloor]);

  const { pageItems, page, setPage, pageSize, setPageSize, total } =
    usePagination(sortedRooms, 25);

  useEffect(() => {
    setPage(1);
  }, [search, onlyFree, activeFloor]);

  const floorStats = useMemo(() => {
    const stats = {};
    sortedRooms.forEach((room) => {
      const key = room.floor ?? OTHER_FLOOR;
      if (!stats[key]) stats[key] = { rooms: 0, beds: 0, free: 0 };
      const beds = activeBeds(room);
      stats[key].rooms += 1;
      stats[key].beds += beds.length;
      stats[key].free += beds.filter((b) => !b.is_occupied).length;
    });
    return stats;
  }, [sortedRooms]);

  const groupedByFloor = useMemo(() => {
    const map = new Map();
    pageItems.forEach((room) => {
      const key = room.floor ?? OTHER_FLOOR;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(room);
    });
    return Array.from(map.entries()).map(([floor, floorRooms]) => ({
      floor,
      rooms: floorRooms,
    }));
  }, [pageItems]);

  const totalBeds = rooms.reduce((sum, r) => sum + activeBeds(r).length, 0);
  const totalFreeBeds = rooms.reduce(
    (sum, r) => sum + activeBeds(r).filter((b) => !b.is_occupied).length,
    0,
  );

  const filteredPatients = patients.filter(p => 
    `${p.last_name} ${p.first_name} ${p.middle_name || ''}`.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const selectedTemplateObj = templates.find(t => t.id === Number(selectedTemplateId));

  return (
    <div className={styles.wrapper}>
      {/* MODAL: YOTOQNI TO'LDIRISH */}
      {assignModalOpen && (
        <div className={styles.modalOverlay} onClick={closeAssignModal}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()} style={{ maxWidth: '550px', textAlign: 'left', padding: '24px' }}>
            <h3 style={{ marginBottom: '16px', color: '#0e1b33' }}>
              <i className="bi bi-hospital"></i> Yotoqqa bemor biriktirish
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
              {selectedRoom?.number}-xona, {bedLabel(selectedBed?.name)}
            </p>

            {assignError && (
              <div style={{ padding: '10px', background: '#fef2f2', color: '#dc2626', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem' }}>
                {assignError}
              </div>
            )}

            {/* 1. Bemor qidirish */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>1. Bemorni tanlang *</label>
              <input 
                type="text" 
                placeholder="Ism yoki familiya bo'yicha qidirish..."
                value={patientSearch}
                onChange={e => setPatientSearch(e.target.value)}
                style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', marginBottom: '8px' }}
              />
              
              <div style={{ maxHeight: '120px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                {patientsLoading ? (
                  <div style={{ padding: '10px', textAlign: 'center', color: '#64748b' }}>Yuklanmoqda...</div>
                ) : filteredPatients.length === 0 ? (
                  <div style={{ padding: '10px', textAlign: 'center', color: '#64748b' }}>Bemor topilmadi</div>
                ) : (
                  filteredPatients.map(p => (
                    <div 
                      key={p.id} 
                      onClick={() => setSelectedPatientId(p.id)}
                      style={{ 
                        padding: '10px', 
                        cursor: 'pointer',
                        borderBottom: '1px solid #f1f5f9',
                        backgroundColor: selectedPatientId === p.id ? '#eff6ff' : 'transparent',
                        color: selectedPatientId === p.id ? '#2563eb' : '#334155'
                      }}
                    >
                      <strong>{p.last_name} {p.first_name}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '8px' }}>{p.phone || p.contact_number}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 2. Shablon tanlash */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>2. Davolash shablonini tanlang *</label>
              
              <Select
                isDisabled={templatesLoading}
                placeholder={templatesLoading ? "Yuklanmoqda..." : "Shablonni qidiring..."}
                isSearchable
                options={templates.map(t => ({
                    value: t.id,
                    label: `${t.name} (Tashxis: ${t.diagnosis})`
                }))}
                value={
                    selectedTemplateId 
                        ? { 
                            value: selectedTemplateId, 
                            label: templates.find(t => t.id === Number(selectedTemplateId))?.name 
                          } 
                        : null
                }
                onChange={(selected) => setSelectedTemplateId(selected ? selected.value : "")}
                noOptionsMessage={() => "Shablonlar topilmadi"}
                styles={SERVICE_SELECT_STYLES}
              />

              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                Shablon tanlanganda, uni yaratgan shifokor avtomatik biriktiriladi.
              </span>
            </div>

            {/* Shifokor ma'lumotlari (Agar shablon tanlansa) */}
            {selectedTemplateObj && (
              <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#166534', fontWeight: '600' }}>
                  <i className="bi bi-person-badge"></i> Mas'ul shifokor: {selectedTemplateObj.created_by_name || 'Shifokor aniqlanmadi'}
                </p>
              </div>
            )}

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}>Qo'shimcha izoh</label>
              <textarea 
                rows={2}
                value={assignNote}
                onChange={e => setAssignNote(e.target.value)}
                placeholder="Masalan: Shoshilinch yotqizildi..."
                style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '8px', resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                onClick={closeAssignModal}
                style={{ padding: '10px 20px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}
              >
                Bekor qilish
              </button>
              <button 
                onClick={handleAssignBed}
                disabled={isAssigning}
                style={{ padding: '10px 20px', background: '#0e1b33', color: '#fff', border: 'none', borderRadius: '8px', cursor: isAssigning ? 'not-allowed' : 'pointer', fontWeight: '500', opacity: isAssigning ? 0.7 : 1 }}
              >
                {isAssigning ? 'Biriktirilmoqda...' : 'Biriktirish'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={styles.header}>
        <div>
          <h2>Xonalar</h2>
          <p className={styles.subtitle}>
            {floors.length} qavat · {rooms.length} xona · Jami {totalBeds} yotoq
            ·{" "}
            <span className={styles.freeHighlight}>{totalFreeBeds} bo'sh</span>
          </p>
        </div>

        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Qavat yoki xona raqami bo'yicha qidirish"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <label className={styles.freeToggle}>
            <input
              type="checkbox"
              checked={onlyFree}
              onChange={(e) => setOnlyFree(e.target.checked)}
            />
            Faqat bo'sh yotoqli xonalar
          </label>
        </div>
      </div>

      {!loading && !error && floors.length > 1 && (
        <div className={styles.floorTabs}>
          <button
            type="button"
            className={`${styles.floorTab} ${activeFloor === "all" ? styles.active : ""}`}
            onClick={() => setActiveFloor("all")}
          >
            Barchasi
          </button>
          {floors.map((f) => (
            <button
              key={f}
              type="button"
              className={`${styles.floorTab} ${String(activeFloor) === String(f) ? styles.active : ""}`}
              onClick={() => setActiveFloor(f)}
            >
              {floorLabel(f)}
            </button>
          ))}
        </div>
      )}

      {loading && <p className={styles.loading}>Yuklanmoqda...</p>}
      {error && <p className={styles.loading}>Xatolik: {error}</p>}

      {!loading && !error && total === 0 && (
        <div className={styles.empty}>
          <i className="bi bi-info-circle"></i>
          <span>Mos xonalar topilmadi</span>
        </div>
      )}

      {!loading &&
        !error &&
        groupedByFloor.map(({ floor, rooms: floorRooms }) => {
          const stat = floorStats[floor] || {
            rooms: floorRooms.length,
            beds: 0,
            free: 0,
          };

          return (
            <div key={floor} className={styles.blockSection}>
              <div className={styles.floorHead}>
                <h3 className={styles.blockTitle}>
                  <i className="bi bi-building"></i> {floorLabel(floor)}
                </h3>
                <div className={styles.floorStats}>
                  <span>{stat.rooms} ta xona</span>
                  <span
                    className={
                      stat.free === 0 ? styles.statFull : styles.statFree
                    }
                  >
                    {stat.free}/{stat.beds} bo'sh
                  </span>
                </div>
              </div>

              <div className={styles.roomList}>
                {floorRooms.map((room) => {
                  const isExpanded = expandedRoomId === room.id;
                  const beds = activeBeds(room);
                  const occupiedCount = beds.filter(
                    (b) => b.is_occupied,
                  ).length;
                  const freeCount = beds.length - occupiedCount;
                  const isFull = beds.length > 0 && freeCount === 0;

                  return (
                    <div key={room.id} className={styles.roomCard}>
                      <div
                        className={styles.roomCardHeader}
                        onClick={() => setExpandedRoomId(isExpanded ? null : room.id)}
                      >
                        <div className={styles.roomInfo}>
                          <span className={styles.roomNumber}>
                            {room.number}-xona
                          </span>
                          <span className={styles.roomType}>
                            {ROOM_TYPE_LABELS[room.room_type] || room.room_type}
                          </span>
                          <span
                            className={`${styles.availabilityBadge} ${isFull ? styles.full : styles.free}`}
                          >
                            {isFull ? "To'lgan" : `${freeCount} ta bo'sh`}
                          </span>
                        </div>

                        <div className={styles.roomMeta}>
                          <span>
                            {occupiedCount}/{beds.length} band
                          </span>
                          <span>{formatSum(room.price_per_day)} so'm/kun</span>
                          <i
                            className={`bi bi-chevron-${isExpanded ? "up" : "down"}`}
                          ></i>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className={styles.roomCardBody}>
                          {room.description && (
                            <p className={styles.roomDescription}>
                              {room.description}
                            </p>
                          )}

                          <div
                            className={styles.priceCalc}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className={styles.priceCalcRow}>
                              <label htmlFor={`days-${room.id}`}>Narxi</label>
                              <div className={styles.daysInputWrap}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDaysForRoom(
                                      room.id,
                                      getDaysForRoom(room.id) - 1,
                                    )
                                  }
                                  disabled={getDaysForRoom(room.id) <= 1}
                                >
                                  <i className="bi bi-dash"></i>
                                </button>
                                <input
                                  id={`days-${room.id}`}
                                  type="number"
                                  min={1}
                                  value={getDaysForRoom(room.id)}
                                  onChange={(e) =>
                                    setDaysForRoom(room.id, e.target.value)
                                  }
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDaysForRoom(
                                      room.id,
                                      getDaysForRoom(room.id) + 1,
                                    )
                                  }
                                >
                                  <i className="bi bi-plus"></i>
                                </button>
                                <span>kun</span>
                              </div>
                            </div>

                            <div className={styles.priceCalcTotal}>
                              <span>Jami narx</span>
                              <span>
                                {formatSum(
                                  Number(room.price_per_day) *
                                  getDaysForRoom(room.id),
                                )}{" "}
                                so'm
                                <em>
                                  {formatSum(room.price_per_day)} so'm ×{" "}
                                  {getDaysForRoom(room.id)} kun
                                </em>
                              </span>
                            </div>
                          </div>

                          <table className={styles.bedTable}>
                            <thead>
                              <tr>
                                <th>Nomi</th>
                                <th>Holati</th>
                                <th>Bemor</th>
                                <th>Shifokor</th>
                                <th style={{ width: "120px" }}>Amallar</th>
                              </tr>
                            </thead>
                            <tbody>
                              {beds.length === 0 && (
                                <tr>
                                  <td colSpan={5} className={styles.emptyRow}>
                                    Yotoqlar yo'q
                                  </td>
                                </tr>
                              )}

                              {beds.map((bed) => (
                                <tr key={bed.id}>
                                  <td>{bedLabel(bed.name)}</td>
                                  <td>
                                    {bed.is_occupied ? (
                                      <span className={styles.occupied}>Band</span>
                                    ) : (
                                      <span className={styles.freeStatus}>Bo'sh</span>
                                    )}
                                  </td>
                                  <td>
                                    {bed.patient
                                      ? `${bed.patient.last_name} ${bed.patient.first_name}`
                                      : "-"}
                                  </td>
                                  <td>
                                    {bed.assignment?.assigned_by?.full_name || "-"}
                                  </td>
                                  <td>
                                    {bed.is_occupied ? (
                                      <button
                                        type="button"
                                        onClick={(e) => handleFreeBed(room.id, bed, e)}
                                        style={{
                                          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
                                          padding: "6px 12px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: "600",
                                          border: "1px solid #fca5a5", backgroundColor: "#fef2f2", color: "#dc2626",
                                          width: "110px", cursor: "pointer"
                                        }}
                                      >
                                        <i className="bi bi-door-open"></i> Bo'shatish
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={(e) => openAssignModal(room, bed, e)}
                                        style={{
                                          display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px",
                                          padding: "6px 12px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: "600",
                                          border: "1px solid #86efac", backgroundColor: "#f0fdf4", color: "#16a34a",
                                          width: "110px", cursor: "pointer"
                                        }}
                                      >
                                        <i className="bi bi-person-plus"></i> To'ldirish
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

      {!loading && !error && (
        <Pagination
          total={total}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  );
};

export default NurseRooms;