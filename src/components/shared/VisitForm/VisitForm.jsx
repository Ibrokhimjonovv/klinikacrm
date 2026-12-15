import React, { useEffect, useState } from 'react';
import s from './VisitForm.module.scss';
import Loading from '../../Loading/Loading';
import DoctorPicker from '../DoctorPicker/DoctorPicker';
import StatusPicker from '../StatusPicker/StatusPicker';
import { IMaskInput } from 'react-imask';
import { api } from '../../../App';

const authHeaders = (token) => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
});

const VisitForm = ({
    value,
    onChange,
    errors = {},
    onSubmit,
    loading,
    serverError,
    submitLabel = 'Saqlash',
    submitIcon = 'bi-check-lg',
    title,
}) => {
    // ← YANGI: tashqi doktorlar (referral)
    const [externalDoctors, setExternalDoctors] = useState([]);
    const [externalDoctorsLoading, setExternalDoctorsLoading] = useState(false);

    useEffect(() => {
        const loadExternalDoctors = async () => {
            try {
                setExternalDoctorsLoading(true);
                const token = localStorage.getItem('hospital_access');
                const res = await fetch(`${api}/external-doctors/?active=true`, {
                    headers: authHeaders(token),
                });
                if (res.ok) {
                    const data = await res.json();
                    setExternalDoctors(Array.isArray(data) ? data : data.results || []);
                }
            } catch (err) {
                console.error("Tashqi doktorlarni olishda xatolik:", err);
            } finally {
                setExternalDoctorsLoading(false);
            }
        };
        loadExternalDoctors();
    }, []);

    const handleField = (name, val) => {
        onChange({ ...value, [name]: val });
    };

    return (
        <form className={s.Form} onSubmit={onSubmit} noValidate>
            {title && <h1>{title}</h1>}

            <div className={s.Input}>
                <p>Shifokor(lar) *</p>
                <DoctorPicker
                    selected={value.doctors}
                    onChange={(ids) => handleField('doctors', ids)}
                    disabled={loading}
                />
                {errors.doctors && <span className={s.ErrorText}>{errors.doctors}</span>}
            </div>

            <div className={s.Input}>
                <p>Shikoyat *</p>
                <textarea
                    rows={3}
                    placeholder="Bemorning shikoyati"
                    value={value.complaint}
                    onChange={(e) => handleField('complaint', e.target.value)}
                    disabled={loading}
                />
                {errors.complaint && <span className={s.ErrorText}>{errors.complaint}</span>}
            </div>

            <div className={s.Row}>
                <div className={s.Input}>
                    <p>Holati</p>
                    <StatusPicker
                        value={value.status}
                        onChange={(status) => handleField('status', status)}
                        disabled={loading}
                    />
                </div>
            </div>

            <div className={s.Input}>
                <p>Qo'shimcha izoh</p>
                <textarea
                    rows={2}
                    placeholder="Ixtiyoriy izoh"
                    value={value.notes}
                    onChange={(e) => handleField('notes', e.target.value)}
                    disabled={loading}
                />
            </div>

            {/* ← YANGI: Tashqi doktor (referal) */}
            <div className={s.ReferralRow}>
                <label htmlFor="external-doctor">
                    <i className="bi bi-person-badge"></i>{' '}
                    Tashqi doktor orqali kelganmi?
                    <span className={s.OptionalLabel}>(ixtiyoriy)</span>
                </label>
                <select
                    id="external-doctor"
                    value={value.external_doctor || ''}
                    onChange={(e) => handleField('external_doctor', e.target.value)}
                    className={s.ReferralSelect}
                    disabled={loading || externalDoctorsLoading}
                >
                    <option value="">
                        {externalDoctorsLoading ? 'Yuklanmoqda...' : '— Tanlanmagan —'}
                    </option>
                    {externalDoctors.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.full_name}
                            {d.workplace ? ` (${d.workplace})` : ''} — {d.bonus_percent}%
                        </option>
                    ))}
                </select>
                {externalDoctors.length === 0 && !externalDoctorsLoading && (
                    <p className={s.ReferralEmpty}>
                        Tashqi doktorlar ro'yxati bo'sh. Avval "Tashqi doktorlar" sahifasida qo'shing.
                    </p>
                )}
            </div>

            {serverError && (
                <p className={s.ServerError}>
                    <i className="bi bi-exclamation-circle-fill"></i> {serverError}
                </p>
            )}

            <button type="submit" className={s.SubmitBtn} disabled={loading}>
                {loading ? <Loading /> : (<>{submitLabel} <i className={`bi ${submitIcon}`}></i></>)}
            </button>
        </form>
    );
};

export default VisitForm;