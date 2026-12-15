import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Modal from '../../../../components/Modal/Modal';
import s from './DoctorWaitingPatientDetail.module.scss';
import { api } from '../../../../App';
import DateTimeFormatter from '../../../../components/shared/DateTimeFormatter/DateTimeFormatter';
import ImageZoomViewer from '../../../../components/shared/ImageZoomViewer/ImageZoomViewer';

const FINISH_METHOD = 'PATCH';
const finishUrl = (visitId) => `${api}/medical-visits/${visitId}/`;
const finishBody = (note) => ({
    status: 'COMPLETED',
    doctor_conclusion: note,
});

const calcAge = (birthDate) => {
    if (!birthDate) return '?';
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

const STATUS_LABELS = {
    WAITING: 'Kutilmoqda',
    IN_PROGRESS: 'Jarayonda',
    DONE: 'Yakunlangan',
    COMPLETED: 'Yakunlangan',
    CANCELLED: 'Bekor qilingan',
};

const DIAG_STATUS_LABELS = {
    REQUESTED: 'Yuborildi',
    ASSIGNED: 'Biriktirildi',
    IN_PROGRESS: 'Jarayonda',
    COMPLETED: 'Natija tayyor',
    NO_SHOW: 'Kelmagan',
    CANCELLED: 'Bekor qilingan',
};

const authHeaders = (token, json = false) => ({
    Authorization: `Bearer ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {}),
});

const getFileUrl = (path) => {
    if (!path) return null;
    if (/^https?:\/\//i.test(path)) return path;
    try {
        const origin = new URL(api).origin;
        return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
    } catch {
        return path;
    }
};

const isImageFile = (url) => {
    if (!url) return null;
    return /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i.test(url);
};

const DoctorWaitingPatientDiagnosticsDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedComplaintId, setSelectedComplaintId] = useState(null);
    const [actionMode, setActionMode] = useState('diagnostic');

    // Assist doctorlar
    const [assistDoctors, setAssistDoctors] = useState([]);
    const [assistLoading, setAssistLoading] = useState(false);
    const [assistError, setAssistError] = useState('');

    // Tanlangan doctor (hozir ochiq turgan)
    const [activeDoctorId, setActiveDoctorId] = useState(null);

    // Har bir doctor uchun xizmatlar (cache)
    const [doctorServicesMap, setDoctorServicesMap] = useState({});
    const [doctorServicesLoading, setDoctorServicesLoading] = useState(false);
    const [doctorServicesError, setDoctorServicesError] = useState('');

    // Har bir doctor uchun tanlangan xizmatlar: { [doctorId]: [serviceId, ...] }
    const [selectedServicesMap, setSelectedServicesMap] = useState({});

    const [diagNote, setDiagNote] = useState('');
    const [diagSaving, setDiagSaving] = useState(false);
    const [diagError, setDiagError] = useState('');
    const [diagSuccess, setDiagSuccess] = useState(false);

    const [finishNote, setFinishNote] = useState('');
    const [finishing, setFinishing] = useState(false);
    const [finishError, setFinishError] = useState('');

    const [diagnosticRequests, setDiagnosticRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalImage, setModalImage] = useState(null);

    // ==========================================
    // EFFECTS
    // ==========================================
    useEffect(() => {
        fetchPatient();
        fetchAssistDoctors();
    }, [id]);

    useEffect(() => {
        if (patient?.complaints?.length > 0) {
            fetchDiagnosticRequests();
        }
    }, [patient]);

    useEffect(() => {
        const onFocus = () => fetchPatient(true);
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, [id]);

    // ==========================================
    // FETCH
    // ==========================================
    const fetchPatient = async (silent = false) => {
        try {
            if (!silent) setLoading(true);
            setError(null);

            const token = localStorage.getItem('hospital_access');

            const res = await fetch(`${api}/dpatientInfo/${id}/`, {
                method: 'GET',
                headers: authHeaders(token),
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            setPatient(await res.json());
        } catch (err) {
            console.error('Patient API error:', err);
            if (!silent) setError(err.message);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const fetchAssistDoctors = async () => {
        try {
            setAssistLoading(true);
            setAssistError('');

            const token = localStorage.getItem('hospital_access');

            const res = await fetch(`${api}/assist-doctors/`, {
                method: 'GET',
                headers: authHeaders(token),
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const data = await res.json();
            const list = Array.isArray(data) ? data : data.results || [];
            setAssistDoctors(list);
        } catch (err) {
            console.error('Assist doctors yuklashda xatolik:', err);
            setAssistError("Shifokorlarni yuklab bo'lmadi");
        } finally {
            setAssistLoading(false);
        }
    };

    const fetchDoctorServices = async (doctorId) => {
        // Agar allaqachon yuklangan bo'lsa — qayta yuklamaymiz
        if (doctorServicesMap[doctorId]) return;

        try {
            setDoctorServicesLoading(true);
            setDoctorServicesError('');

            const token = localStorage.getItem('hospital_access');

            const res = await fetch(`${api}/assist-doctors/${doctorId}/services/`, {
                method: 'GET',
                headers: authHeaders(token),
            });

            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

            const data = await res.json();
            const servicesList = Array.isArray(data)
                ? data
                : data?.services || data?.results || [];

            setDoctorServicesMap((prev) => ({ ...prev, [doctorId]: servicesList }));
        } catch (err) {
            console.error('Doctor xizmatlarini yuklashda xatolik:', err);
            setDoctorServicesError("Xizmatlarni yuklab bo'lmadi");
        } finally {
            setDoctorServicesLoading(false);
        }
    };

    const fetchDiagnosticRequests = async () => {
        try {
            setRequestsLoading(true);
            const token = localStorage.getItem('hospital_access');

            const res = await fetch(`${api}/examination-requests/`, {
                method: 'GET',
                headers: authHeaders(token),
            });

            if (!res.ok) throw new Error(`Examination requests HTTP error: ${res.status}`);

            const data = await res.json();
            const requests = Array.isArray(data) ? data : data.results || [];

            const medicalVisitIds = (patient?.complaints || [])
                .map((c) => Number(c.id))
                .filter(Boolean);

            setDiagnosticRequests(
                requests.filter((r) => medicalVisitIds.includes(Number(r.medical_visit)))
            );
        } catch (err) {
            console.error('Examination requests olishda xatolik:', err);
            setDiagError('Diagnostika so‘rovlarini yuklashda xatolik yuz berdi');
        } finally {
            setRequestsLoading(false);
        }
    };

    // ==========================================
    // DERIVED
    // ==========================================
    const selectedComplaint =
        patient?.complaints?.find((c) => c.id === selectedComplaintId) || null;

    const existingRequestsForComplaint = useMemo(() => {
        if (!selectedComplaint) return [];
        return diagnosticRequests.filter(
            (r) => Number(r.medical_visit) === Number(selectedComplaint.id)
        );
    }, [selectedComplaint, diagnosticRequests]);

    const alreadySentForComplaint = existingRequestsForComplaint.length > 0;

    const visibleComplaints = useMemo(() => {
        const waitingComplaints = (patient?.complaints || []).filter(
            (c) => c.status === 'WAITING'
        );

        return waitingComplaints.filter((c) => {
            const requests = diagnosticRequests.filter(
                (r) => Number(r.medical_visit) === Number(c.id)
            );
            if (requests.length === 0) return true;
            return requests.some((r) => r.status !== 'COMPLETED');
        });
    }, [patient, diagnosticRequests]);

    // Tanlangan barcha xizmatlar (barcha doctorlar bo'yicha)
    const allSelectedServiceIds = useMemo(() => {
        const ids = [];
        Object.values(selectedServicesMap).forEach((arr) => {
            arr.forEach((sid) => ids.push(sid));
        });
        return ids;
    }, [selectedServicesMap]);

    // Jami summa (barcha doctorlar bo'yicha)
    const totalPrice = useMemo(() => {
        let sum = 0;
        Object.entries(selectedServicesMap).forEach(([doctorId, serviceIds]) => {
            const services = doctorServicesMap[doctorId] || [];
            serviceIds.forEach((sid) => {
                const srv = services.find((x) => Number(x.id) === Number(sid));
                sum += Number(srv?.price || 0);
            });
        });
        return sum;
    }, [selectedServicesMap, doctorServicesMap]);

    // ==========================================
    // HANDLERS
    // ==========================================
    const resetDiagState = () => {
        setSelectedServicesMap({});
        setDiagNote('');
        setDiagError('');
        setDiagSuccess(false);
        setFinishNote('');
        setFinishError('');
        setActionMode('diagnostic');
        setActiveDoctorId(null);
    };

    const closePanel = () => {
        setSelectedComplaintId(null);
        resetDiagState();
    };

    const handleSelectComplaint = (complaint) => {
        if (!complaint.is_paid) return;
        if (selectedComplaintId === complaint.id) {
            closePanel();
            return;
        }
        setSelectedComplaintId(complaint.id);
        resetDiagState();
    };

    const handleSelectDoctor = (doctor) => {
        setDoctorServicesError('');
        setActiveDoctorId(doctor.id);
        fetchDoctorServices(doctor.id);
    };

    const handleBackToDoctors = () => {
        setActiveDoctorId(null);
        setDoctorServicesError('');
    };

    const toggleService = (doctorId, serviceId) => {
        setSelectedServicesMap((prev) => {
            const current = prev[doctorId] || [];
            const exists = current.includes(serviceId);
            const updated = exists
                ? current.filter((sid) => sid !== serviceId)
                : [...current, serviceId];

            if (updated.length === 0) {
                const { [doctorId]: _, ...rest } = prev;
                return rest;
            }
            return { ...prev, [doctorId]: updated };
        });
    };

    const handleSubmitDiagnostics = async (e) => {
    e.preventDefault();
    setDiagError('');
    setDiagSuccess(false);

    if (!selectedComplaint) {
        setDiagError('Avval shikoyatni tanlang');
        return;
    }
    if (!selectedComplaint.is_paid) {
        setDiagError("Doktor ko'rigi to'lovi hali qilinmagan");
        return;
    }

    const doctorEntries = Object.entries(selectedServicesMap).filter(
        ([, ids]) => ids.length > 0
    );

    if (doctorEntries.length === 0) {
        setDiagError('Kamida 1 ta xizmatni tanlang');
        return;
    }

    setDiagSaving(true);

    try {
        const token = localStorage.getItem('hospital_access');

        for (const [doctorIdStr, serviceIds] of doctorEntries) {
            const doctorUserId = Number(doctorIdStr);
            const doctor = assistDoctors.find((d) => Number(d.id) === doctorUserId);

            if (!doctor) {
                throw new Error(`Shifokor #${doctorUserId} topilmadi`);
            }

            const assignedToId = doctor.doctor_profile_id;
            if (!assignedToId) {
                throw new Error(
                    `Shifokor ${doctor.full_name || doctor.username} uchun doctor_profile_id yo'q. ` +
                    `Backendda assist_doctors_list ga "doctor_profile_id" qo'shing.`
                );
            }

            for (const serviceId of serviceIds) {
                const payload = {
                    medical_visit: Number(selectedComplaint.id),
                    service: Number(serviceId),
                    assigned_to: Number(assignedToId),  // ✅ DoctorProfile.id
                    doctor_note: diagNote || '',
                    priority: 1,
                };

                const response = await fetch(`${api}/examination-requests/`, {
                    method: 'POST',
                    headers: authHeaders(token, true),
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error('Backend 400 error:', errorData);
                    const msg =
                        errorData?.detail ||
                        errorData?.non_field_errors?.[0] ||
                        errorData?.assigned_to?.[0] ||
                        errorData?.service?.[0] ||
                        errorData?.medical_visit?.[0] ||
                        JSON.stringify(errorData);
                    throw new Error(msg);
                }
            }
        }

        setDiagSuccess(true);
        setSelectedServicesMap({});
        setActiveDoctorId(null);
        await fetchDiagnosticRequests();
    } catch (err) {
        console.error('Diagnostikaga yuborishda xatolik:', err);
        setDiagError(err.message || 'Diagnostikaga yuborishda xatolik yuz berdi');
    } finally {
        setDiagSaving(false);
    }
};

    const handleFinish = async (e) => {
        e.preventDefault();
        setFinishError('');

        if (!selectedComplaint) {
            setFinishError('Avval shikoyatni tanlang');
            return;
        }
        if (!selectedComplaint.is_paid) {
            setFinishError("Doktor ko'rigi to'lovi hali qilinmagan");
            return;
        }

        setFinishing(true);

        try {
            const token = localStorage.getItem('hospital_access');

            const res = await fetch(finishUrl(selectedComplaint.id), {
                method: FINISH_METHOD,
                headers: authHeaders(token, true),
                body: JSON.stringify(finishBody(finishNote.trim())),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(
                    errorData.detail || errorData.error || `HTTP error! status: ${res.status}`
                );
            }

            closePanel();
            await fetchPatient(true);
        } catch (err) {
            console.error('Yakunlashda xatolik:', err);
            setFinishError(err.message || "Ko'rikni yakunlab bo'lmadi");
        } finally {
            setFinishing(false);
        }
    };

    const removeDiagRequest = async (requestId) => {
        try {
            const token = localStorage.getItem('hospital_access');

            const res = await fetch(`${api}/examination-requests/${requestId}/`, {
                method: 'DELETE',
                headers: authHeaders(token),
            });

            if (!res.ok) throw new Error(`Delete error: ${res.status}`);

            setDiagnosticRequests((prev) => prev.filter((r) => r.id !== requestId));
        } catch (err) {
            console.error('Request o‘chirishda xatolik:', err);
            setDiagError('Diagnostika so‘rovini o‘chirib bo‘lmadi');
        }
    };

    const openImageModal = (url) => {
        setModalImage(url);
        setModalOpen(true);
    };

    const closeImageModal = () => {
        setModalOpen(false);
        setModalImage(null);
    };

    // ==========================================
    // RENDER HELPERS
    // ==========================================
    const renderRequestCard = (request) => {
        const fileUrl = getFileUrl(request.result?.result_file);
        const fileIsImage = isImageFile(fileUrl);

        return (
            <div key={request.id} className={s.DiagRequestCard}>
                <div className={s.DiagRequestTop}>
                    <div className={s.DiagTypesBadges} style={{ marginTop: 0 }}>
                        <span className={s.DiagTypeBadge}>
                            {request.service_detail?.name || 'Nomaʼlum xizmat'}
                        </span>
                    </div>

                    {request.status !== 'COMPLETED' && (
                        <button
                            type="button"
                            className={s.RemoveItemBtn}
                            onClick={() => removeDiagRequest(request.id)}
                        >
                            <i className="bi bi-x"></i>
                        </button>
                    )}
                </div>

                <div className={s.DiagRequestMeta}>
                    <span>
                        <i className="bi bi-person-badge"></i>
                        {request.assigned_to_detail?.full_name ||
                            request.assigned_to_detail?.username ||
                            'Hali biriktirilmagan'}
                    </span>

                    <span>
                        <i className="bi bi-calendar3"></i>
                        {request.requested_at ? (
                            <DateTimeFormatter date={request.requested_at} format="datetime" />
                        ) : (
                            '-'
                        )}
                    </span>
                </div>

                {request.doctor_note && <p className={s.DiagRequestNote}>{request.doctor_note}</p>}

                <div className={s.DiagStatusRow}>
                    <label>Holati</label>
                    <span
                        className={`${s.DiagStatusBadge} ${s[request.status?.toLowerCase()] || ''}`}
                    >
                        {DIAG_STATUS_LABELS[request.status] || request.status}
                    </span>
                </div>

                {request.result && (
                    <div className={s.DiagResultBox}>
                        <div className={s.DiagResultHeader}>
                            <i className="bi bi-clipboard2-check-fill"></i>
                            <span>Diagnostika natijasi</span>
                        </div>

                        {request.result.result_text && (
                            <p className={s.DiagResultText}>{request.result.result_text}</p>
                        )}

                        {fileUrl &&
                            (fileIsImage ? (
                                <button
                                    type="button"
                                    className={s.DiagResultFileBtn}
                                    onClick={() => openImageModal(fileUrl)}
                                >
                                    <i className="bi bi-image"></i> Natijani ko'rish
                                </button>
                            ) : (
                                <a
                                    href={fileUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={s.DiagResultFileBtn}
                                >
                                    <i className="bi bi-paperclip"></i> Natija faylini ko'rish
                                </a>
                            ))}

                        <div className={s.DiagResultFooter}>
                            <i className="bi bi-person-check"></i>
                            Kim bajardi:{' '}
                            <strong>
                                {request.result.completed_by_detail?.full_name ||
                                    request.result.completed_by_detail?.username ||
                                    '-'}
                            </strong>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // ==========================================
    // DOCTORS LIST
    // ==========================================
    const renderDoctorsList = () => {
        if (assistLoading) {
            return (
                <div className={s.LoadingText}>
                    <i className="bi bi-arrow-repeat"></i>
                    Shifokorlar yuklanmoqda...
                </div>
            );
        }
        if (assistError) {
            return (
                <p className={s.FormError}>
                    <i className="bi bi-exclamation-circle-fill"></i>
                    {assistError}
                </p>
            );
        }
        if (assistDoctors.length === 0) {
            return (
                <div className={s.EmptyServices}>
                    <i className="bi bi-info-circle"></i>
                    <span>Shifokorlar topilmadi</span>
                </div>
            );
        }

        return (
            <div className={s.DiagnosticServices}>
                {assistDoctors.map((doctor) => {
                    const fullName =
                        doctor.full_name ||
                        `${doctor.last_name || ''} ${doctor.first_name || ''}`.trim() ||
                        doctor.username ||
                        `Xodim #${doctor.id}`;

                    const selectedCount = (selectedServicesMap[doctor.id] || []).length;

                    return (
                        <div
                            key={doctor.id}
                            className={s.DiagnosticServiceRow}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleSelectDoctor(doctor)}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    padding: '12px',
                                    width: '100%',
                                }}
                            >
                                <div
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        background: '#eff6ff',
                                        color: '#2563eb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: '700',
                                        flexShrink: 0,
                                    }}
                                >
                                    {(fullName || '?').charAt(0).toUpperCase()}
                                </div>

                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <strong style={{ display: 'block', color: '#0e1b33' }}>
                                        {fullName}
                                    </strong>
                                    <small style={{ color: '#64748b' }}>
                                        {doctor.specialty || doctor.role || 'Shifokor'}
                                        {doctor.department ? ` · ${doctor.department}` : ''}
                                    </small>
                                </div>

                                {selectedCount > 0 && (
                                    <span
                                        style={{
                                            padding: '4px 10px',
                                            background: '#dcfce7',
                                            color: '#166534',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            fontWeight: '600',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {selectedCount} ta tanlangan
                                    </span>
                                )}

                                <i
                                    className="bi bi-chevron-right"
                                    style={{ color: '#94a3b8' }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // ==========================================
    // DOCTOR SERVICES
    // ==========================================
    const renderDoctorServices = (doctorId) => {
        const doctor = assistDoctors.find((d) => Number(d.id) === Number(doctorId));
        const services = doctorServicesMap[doctorId] || [];
        const selected = selectedServicesMap[doctorId] || [];

        const fullName =
            doctor?.full_name ||
            `${doctor?.last_name || ''} ${doctor?.first_name || ''}`.trim() ||
            doctor?.username ||
            `Xodim #${doctorId}`;

        return (
            <div>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '12px',
                    }}
                >
                    <button
                        type="button"
                        onClick={handleBackToDoctors}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#2563eb',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            fontWeight: '600',
                        }}
                    >
                        <i className="bi bi-arrow-left"></i> Shifokorlarni ko'rish
                    </button>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{fullName}</span>
                </div>

                {doctorServicesLoading ? (
                    <div className={s.LoadingText}>
                        <i className="bi bi-arrow-repeat"></i>
                        Xizmatlar yuklanmoqda...
                    </div>
                ) : doctorServicesError ? (
                    <p className={s.FormError}>
                        <i className="bi bi-exclamation-circle-fill"></i>
                        {doctorServicesError}
                    </p>
                ) : services.length === 0 ? (
                    <div className={s.EmptyServices}>
                        <i className="bi bi-info-circle"></i>
                        <span>Bu shifokorga xizmat biriktirilmagan</span>
                    </div>
                ) : (
                    <div className={s.DiagnosticServices}>
                        {services.map((service) => {
                            const isSelected = selected.includes(Number(service.id));

                            return (
                                <div
                                    key={service.id}
                                    className={`${s.DiagnosticServiceRow} ${
                                        isSelected ? s.DiagnosticServiceRowActive : ''
                                    }`}
                                >
                                    <button
                                        type="button"
                                        className={s.DiagnosticServiceSelect}
                                        onClick={() =>
                                            toggleService(doctorId, Number(service.id))
                                        }
                                        disabled={diagSaving}
                                    >
                                        <span className={s.ServiceCheck}>
                                            {isSelected ? <i className="bi bi-check"></i> : null}
                                        </span>

                                        <span className={s.ServiceInfo}>
                                            <strong>{service.name}</strong>
                                            {service.description && (
                                                <small>{service.description}</small>
                                            )}
                                        </span>

                                        <span className={s.ServicePrice}>
                                            {Number(service.price).toLocaleString('uz-UZ')} so'm
                                        </span>

                                        {service.duration_minutes != null && (
                                            <span className={s.ServiceDuration}>
                                                <i className="bi bi-clock"></i>
                                                {service.duration_minutes} daqiqa
                                            </span>
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // ==========================================
    // DIAGNOSTIC FORM
    // ==========================================
    const renderDiagnosticForm = () => (
        <form className={s.ComplaintForm} onSubmit={handleSubmitDiagnostics}>
            <div className={s.PlanFormHead}>
                <h2>Diagnostikaga yuborish</h2>
                <button type="button" className={s.CancelSelectBtn} onClick={closePanel}>
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

            <div className={s.ActionSwitch}>
                <button
                    type="button"
                    className={`${s.ActionSwitchBtn} ${s.ActionSwitchBtnActive}`}
                >
                    <i className="bi bi-clipboard2-pulse"></i>
                    Diagnostikaga yuborish
                </button>
                <button
                    type="button"
                    className={s.ActionSwitchBtn}
                    onClick={() => setActionMode('finish')}
                >
                    <i className="bi bi-check2-circle"></i>
                    Izoh bilan yakunlash
                </button>
            </div>

            <div className={s.Field}>
                <label>
                    {activeDoctorId ? 'Xizmatlar *' : 'Shifokorni tanlang *'}
                </label>

                {activeDoctorId
                    ? renderDoctorServices(activeDoctorId)
                    : renderDoctorsList()}

                <span className={s.FieldHint}>
                    {activeDoctorId
                        ? "Xizmatlarni tanlang, keyin orqaga qaytib boshqa shifokordan ham tanlashingiz mumkin"
                        : "Shifokorni tanlang, uning xizmatlari ko'rsatiladi"}
                </span>
            </div>

            {allSelectedServiceIds.length > 0 && (
                <div className={s.SelectedServicesSummary}>
                    <div className={s.SelectedServicesTotal}>
                        <span>Jami tanlangan:</span>
                        <strong>{totalPrice.toLocaleString('uz-UZ')} so'm</strong>
                    </div>
                </div>
            )}

            <div className={s.Field}>
                <label>Izoh (ixtiyoriy)</label>
                <textarea
                    rows={2}
                    placeholder="Masalan: natija shoshilinch kerak"
                    value={diagNote}
                    onChange={(e) => setDiagNote(e.target.value)}
                    disabled={diagSaving}
                />
            </div>

            {diagError && (
                <p className={s.FormError}>
                    <i className="bi bi-exclamation-circle-fill"></i>
                    {diagError}
                </p>
            )}

            {diagSuccess && (
                <p className={s.FormSuccess}>
                    <i className="bi bi-check-circle-fill"></i>
                    Bemor diagnostikaga yuborildi.
                </p>
            )}

            <button
                type="submit"
                className={s.SubmitPlanBtn}
                disabled={diagSaving || allSelectedServiceIds.length === 0}
            >
                {diagSaving ? 'Yuborilmoqda...' : 'Diagnostikaga yuborish'}
            </button>
        </form>
    );

    const renderFinishForm = (canSwitch) => (
        <form className={s.ComplaintForm} onSubmit={handleFinish}>
            <div className={s.PlanFormHead}>
                <h2>Ko'rikni yakunlash</h2>
                <button type="button" className={s.CancelSelectBtn} onClick={closePanel}>
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

            {canSwitch && (
                <div className={s.ActionSwitch}>
                    <button
                        type="button"
                        className={s.ActionSwitchBtn}
                        onClick={() => setActionMode('diagnostic')}
                    >
                        <i className="bi bi-clipboard2-pulse"></i>
                        Diagnostikaga yuborish
                    </button>
                    <button
                        type="button"
                        className={`${s.ActionSwitchBtn} ${s.ActionSwitchBtnActive}`}
                    >
                        <i className="bi bi-check2-circle"></i>
                        Izoh bilan yakunlash
                    </button>
                </div>
            )}

            <div className={s.Field}>
                <label>Xulosa / izoh</label>
                <textarea
                    rows={4}
                    placeholder="Ko'rik bo'yicha xulosa yoki izoh yozing..."
                    value={finishNote}
                    onChange={(e) => setFinishNote(e.target.value)}
                    disabled={finishing}
                />
                <span className={s.FieldHint}>
                    Yakunlangach bu shikoyat ro'yxatdan chiqadi
                </span>
            </div>

            {finishError && (
                <p className={s.FormError}>
                    <i className="bi bi-exclamation-circle-fill"></i>
                    {finishError}
                </p>
            )}

            <button
                type="submit"
                className={`${s.SubmitPlanBtn} ${s.FinishBtn}`}
                disabled={finishing}
            >
                <i className="bi bi-check2-circle"></i>
                {finishing ? 'Yakunlanmoqda...' : 'Yakunlash'}
            </button>
        </form>
    );

    // ==========================================
    // STATES
    // ==========================================
    if (loading) {
        return (
            <div className={s.State}>
                <p>Yuklanmoqda...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={s.State}>
                <p>Xatolik: {error}</p>
            </div>
        );
    }

    if (!patient) return null;

    // ==========================================
    // MAIN RENDER
    // ==========================================
    return (
        <div className={s.DetailPage}>
            <button className={s.BackBtn} onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left"></i>
                Bemorlar ro'yxatiga qaytish
            </button>

            <div className={s.Banner}>
                <div className={s.BannerLeft}>
                    <div className={s.Avatar}>{patient.first_name?.charAt(0) || '?'}</div>

                    <div>
                        <h1>
                            {patient.first_name} {patient.last_name} {patient.middle_name}
                        </h1>

                        <p>
                            {calcAge(patient.date_of_birth)} yosh
                            {' · '}
                            {patient.gender === 'erkak' ? 'Erkak' : 'Ayol'}
                        </p>
                    </div>
                </div>

                <span className={s.StatusPill}>
                    {patient.status || 'Faol'}
                    <i className="bi bi-chevron-down"></i>
                </span>
            </div>

            <div className={s.InfoRow}>
                <div className={s.InfoCard}>
                    <i className="bi bi-telephone"></i>
                    <div>
                        <span>Telefon</span>
                        <p>{patient.contact_number}</p>
                    </div>
                </div>

                <div className={s.InfoCard}>
                    <i className="bi bi-geo-alt"></i>
                    <div>
                        <span>Manzil</span>
                        <p>{patient.address}</p>
                    </div>
                </div>

                <div className={s.InfoCard}>
                    <i className="bi bi-calendar3"></i>
                    <div>
                        <span>Tug'ilgan sana</span>
                        <DateTimeFormatter
                            className={s.datt}
                            date={patient.date_of_birth}
                            format="date"
                        />
                    </div>
                </div>

                <div className={s.InfoCard}>
                    <i className="bi bi-clock-history"></i>
                    <div>
                        <span>Ro'yxatdan o'tgan sana</span>
                        <DateTimeFormatter className={s.datt} date={patient.create_date} />
                    </div>
                </div>
            </div>

            {visibleComplaints.length > 0 ? (
                <div className={s.ComplaintsSection}>
                    <h2>Shikoyatlar</h2>
                    <p className={s.ComplaintsHint}>
                        Diagnostikaga yuborish yoki yakunlash uchun shikoyatni tanlang
                    </p>

                    <div className={s.ComplaintsList}>
                        {visibleComplaints.map((complaint) => {
                            const complaintRequests = diagnosticRequests.filter(
                                (r) => Number(r.medical_visit) === Number(complaint.id)
                            );

                            const activeRequests = complaintRequests.filter(
                                (r) => r.status !== 'COMPLETED'
                            );

                            const hasDiagnostics = complaintRequests.length > 0;
                            const hasActiveDiagnostics = activeRequests.length > 0;
                            const isSelected = selectedComplaintId === complaint.id;

                            return (
                                <div key={complaint.id} className={`${s.ComplaintGroup}`}>
                                    <button
                                        type="button"
                                        className={`${s.ComplaintCard} ${
                                            !complaint.is_paid ? s.ComplaintCardLocked : ''
                                        }`}
                                        onClick={() => handleSelectComplaint(complaint)}
                                        aria-disabled={!complaint.is_paid}
                                    >
                                        <div className={s.ComplaintTop}>
                                            <span
                                                className={`${s.StatusTag} ${
                                                    s[complaint.status?.toLowerCase()]
                                                }`}
                                            >
                                                {STATUS_LABELS[complaint.status] ||
                                                    complaint.status}
                                            </span>

                                            <DateTimeFormatter
                                                date={complaint.created_at}
                                                format="datetime"
                                                className={s.ComplaintDate}
                                            />
                                        </div>

                                        <p>{complaint.complaint}</p>

                                        <div className={s.ComplaintBadges}>
                                            {hasDiagnostics && (
                                                <span className={s.DiagSentTag}>
                                                    <i className="bi bi-check-circle-fill"></i>
                                                    Diagnostikaga yuborilgan (
                                                    {complaintRequests.length})
                                                </span>
                                            )}

                                            {complaint.is_paid ? (
                                                <span className={s.PaidTag}>
                                                    <i className="bi bi-check-circle-fill"></i>{' '}
                                                    Ko'rik to'langan
                                                </span>
                                            ) : (
                                                <span className={s.UnpaidTag}>
                                                    <i className="bi bi-lock-fill"></i> To'lov
                                                    kutilmoqda
                                                </span>
                                            )}
                                        </div>
                                    </button>

                                    {!complaint.is_paid && (
                                        <div className={s.PayLockBox}>
                                            <i className="bi bi-wallet2"></i>
                                            <div>
                                                <strong>Ko'rik to'lovi qilinmagan</strong>
                                                <p>
                                                    Bemor kassaga{' '}
                                                    {Number(
                                                        complaint.price || 0
                                                    ).toLocaleString('uz-UZ')}{' '}
                                                    so'm to'lagach, diagnostikaga yuborish va
                                                    yakunlash ochiladi.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => fetchPatient(true)}
                                            >
                                                <i className="bi bi-arrow-repeat"></i> Yangilash
                                            </button>
                                        </div>
                                    )}

                                    {requestsLoading && !hasDiagnostics ? (
                                        <div className={s.LoadingText}>
                                            <i className="bi bi-arrow-repeat"></i>
                                            Diagnostikalar yuklanmoqda...
                                        </div>
                                    ) : (
                                        hasActiveDiagnostics && (
                                            <div className={s.ComplaintDiagWrap}>
                                                <h3 className={s.ComplaintDiagTitle}>
                                                    <i className="bi bi-clipboard2-pulse"></i>
                                                    Diagnostikalar
                                                </h3>

                                                <div className={s.ComplaintDiagList}>
                                                    {activeRequests.map(renderRequestCard)}
                                                </div>
                                            </div>
                                        )
                                    )}

                                    {isSelected &&
                                        complaint.is_paid &&
                                        (hasDiagnostics
                                            ? renderFinishForm(false)
                                            : actionMode === 'finish'
                                              ? renderFinishForm(true)
                                              : renderDiagnosticForm())}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                patient?.complaints?.length > 0 && (
                    <div className={s.AllDiagDoneCard}>
                        <i className="bi bi-check-circle-fill"></i>
                        <p>
                            Barcha ko'riklar yakunlangan. Diagnostika natijalarini bemorning
                            davolanish sahifasida ko'rishingiz mumkin.
                        </p>
                        <button
                            type="button"
                            className={s.GoToTreatmentBtn}
                            onClick={() => navigate(`/doctor-waiting-patients/${id}/treatment`)}
                        >
                            Davolanish sahifasiga o'tish
                            <i className="bi bi-arrow-right"></i>
                        </button>
                    </div>
                )
            )}

            <Modal isOpen={modalOpen} onClose={closeImageModal} fullWidth>
                {modalImage && <ImageZoomViewer src={modalImage} alt="Diagnostika natijasi" />}
            </Modal>
        </div>
    );
};

export default DoctorWaitingPatientDiagnosticsDetail;