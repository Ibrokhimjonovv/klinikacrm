import React, { useState, useEffect } from 'react';
import s from './VisitDetail.module.scss';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../../App';
import Loading from '../../../components/Loading/Loading';
import { Link } from 'react-router-dom';
import DateTimeFormatter from '../../../components/shared/DateTimeFormatter/DateTimeFormatter';

const VISIT_STATUS_LABELS = {
    WAITING: 'Kutmoqda',
    IN_PROGRESS: 'Jarayonda',
    DONE: 'Arxivlangan',
    CANCELLED: 'Bekor qilingan',
};

const VisitDetail = () => {
    const { visitId } = useParams();
    const navigate = useNavigate();

    const [visit, setVisit] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [archiving, setArchiving] = useState(false);

    useEffect(() => {
        const fetchVisit = async () => {
            setLoading(true);
            setError('');
            try {
                const token = localStorage.getItem('hospital_access');

                const res = await fetch(`${api}/visitInfo/${visitId}/`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!res.ok) {
                    if (res.status === 404) throw new Error('Shikoyat topilmadi');
                    throw new Error("Ma'lumotni yuklashda xatolik yuz berdi");
                }

                const json = await res.json();

                // data doim massiv — birinchi elementini olamiz
                const visitData = Array.isArray(json.data) ? json.data[0] : null;

                if (!visitData) {
                    setError('Shikoyat topilmadi');
                    setLoading(false);
                    return;
                }

                // doctors endi to'liq obyektlar massivi — to'g'ridan-to'ri ishlatamiz
                setVisit({ ...visitData, doctorDetails: visitData.doctors || [] });
                setLoading(false);
            } catch (err) {
                setError(err.message || 'Xatolik yuz berdi');
                setLoading(false);
            }
        };

        if (visitId) fetchVisit();
    }, [visitId]);

    const handleArchiveToggle = async () => {
        const isArchived = visit.status === 'DONE';
        const action = isArchived ? 'unarchive' : 'archive';

        if (!window.confirm(
            isArchived
                ? 'Arxivdan qaytarishni xohlaysizmi?'
                : 'Bu shikoyatni arxivlashni xohlaysizmi?'
        )) return;

        setArchiving(true);
        try {
            const token = localStorage.getItem('hospital_access');
            const res = await fetch(`${api}/visits/${visitId}/${action}/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Xatolik yuz berdi');
            }

            const json = await res.json();
            setVisit(prev => ({ ...prev, status: json.status }));
        } catch (err) {
            alert(err.message);
        } finally {
            setArchiving(false);
        }
    };

    if (loading) {
        return (
            <div className={s.DetailPage}>
                <div className={s.LoadingWrapper}>
                    <Loading />
                    <p>Yuklanmoqda...</p>
                </div>
            </div>
        );
    }

    if (error || !visit) {
        return (
            <div className={s.NotFoundBox}>
                <i className="bi bi-exclamation-triangle-fill"></i>
                <p>{error || 'Shikoyat topilmadi'}</p>
                <button onClick={() => navigate(-1)}>
                    <i className="bi bi-arrow-left"></i> Orqaga qaytish
                </button>
            </div>
        );
    }

    const statusKey = (visit.status || 'WAITING').toLowerCase();
    const isArchived = visit.status === 'DONE';
    // Arxivlash faqat IN_PROGRESS bo'lsa; arxivdan qaytarish DONE bo'lsa
    const canArchive = ['IN_PROGRESS', 'DONE'].includes(visit.status);

    return (
        <div className={s.DetailPage}>
            <div className={s.BackBtn}>
                <Link to="/nurse/patients/patients" className={s.NotActive}>Bemorlar ro'yxati</Link> / <Link to={`/nurse/patients/patient/${visit.patient.id}`} className={s.NotActive}>{visit.patient.first_name} {visit.patient.last_name}</Link> / <span>Shikoyat</span>
            </div>

            {isArchived && (
                <div className={s.ArchiveBanner}>
                    <i className="bi bi-archive-fill"></i>
                    <span>Bu shikoyat arxivlangan. Faqat ko'rish uchun.</span>
                </div>
            )}

            <div className={s.HeaderCard}>
                <h1><i className="bi bi-file-medical"></i> Shikoyat tafsilotlari</h1>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span className={`${s.StatusBadge} ${s[statusKey]}`}>
                        {VISIT_STATUS_LABELS[visit.status] || visit.status}
                    </span>
                    <span className={`${s.StatusBadge} ${s['waiting']}`} style={{ display: 'flex', gap: '3px' }}>
                        <i className="bi bi-clock-history"></i>
                        <DateTimeFormatter
                            date={visit.created_at}
                            format="datetime"
                            className={s.Time}
                        />
                    </span>

                    {canArchive && (
                        <button
                            className={s.ArchiveBtn}
                            onClick={handleArchiveToggle}
                            disabled={archiving}
                        >
                            <i className={`bi bi-${isArchived ? 'arrow-counterclockwise' : 'archive'}`}></i>
                            {archiving
                                ? '...'
                                : isArchived
                                    ? 'Arxivdan qaytarish'
                                    : 'Arxivlash'
                            }
                        </button>
                    )}
                </div>
            </div>

            <div className={s.Block}>
                <h3>Shikoyat</h3>
                <p className={s.ComplaintText}>{visit.complaint}</p>
            </div>

            {visit.notes && (
                <div className={s.Block}>
                    <h3>Qo'shimcha izoh</h3>
                    <p className={s.NotesText}>{visit.notes}</p>
                </div>
            )}

            <div className={s.Block}>
                <h3>Biriktirilgan shifokorlar</h3>

                {(visit.doctorDetails || []).length === 0 ? (
                    <p className={s.Empty}>Shifokor biriktirilmagan</p>
                ) : (
                    <div className={s.Grid}>
                        {visit.doctorDetails.map(d => {
                            const initials = `${d.first_name?.[0] || ''}${d.last_name?.[0] || ''}`.toUpperCase();

                            return (
                                <div
                                    key={d.id}
                                    className={`${s.Card} ${isArchived ? s.ArchivedCard : ''}`}
                                >
                                    <div className={s.CheckBadge}>
                                        <i className="bi bi-check-lg"></i>
                                    </div>

                                    <div className={s.DocProf}>
                                        <div className={s.Avatar}>{initials}</div>

                                        <div className={s.DocData}>
                                            <p className={s.Name}>
                                                {d.first_name?.charAt(0)}. {d.last_name}
                                            </p>
                                            {(d.specialty_name || d.specialty) && (
                                                <span className={s.Specialty}>
                                                    {d.specialty_name || d.specialty}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className={s.MetaRow}>
                                        {(d.department_name || d.department) && (
                                            <span>
                                                <i className="bi bi-building"></i>{' '}
                                                {d.department_name || d.department}
                                            </span>
                                        )}
                                        {d.experience_years != null && (
                                            <span>
                                                <i className="bi bi-award"></i>{' '}
                                                {d.experience_years} yil
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VisitDetail;