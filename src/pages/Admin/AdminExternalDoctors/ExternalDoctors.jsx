import React, { useEffect, useRef, useState } from 'react';
import s from './ExternalDoctors.module.scss';
import Modal from '../../../components/Modal/Modal';
import { api } from '../../../App';
import { IMaskInput } from 'react-imask';

const authHeaders = (token, json = true) => ({
    'Authorization': `Bearer ${token}`,
    ...(json ? { 'Content-Type': 'application/json' } : {}),
})

const emptyForm = {
    full_name: '',
    workplace: '',
    phone: '',
    bonus_percent: '',
    is_active: true,
}

const normalize = (d) => ({
    id: d.id,
    full_name: d.full_name || '',
    workplace: d.workplace || '',
    phone: d.phone || '',
    bonus_percent: d.bonus_percent ?? '',
    is_active: d.is_active ?? true,
    created_at: d.created_at || null,
    updated_at: d.updated_at || null,
})

const ExternalDoctors = () => {
    const [doctors, setDoctors] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const [search, setSearch] = useState('')

    const [modalOpen, setModalOpen] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState(emptyForm)

    const [saving, setSaving] = useState(false)
    const [formError, setFormError] = useState('')

    const [deleteTarget, setDeleteTarget] = useState(null)
    const [deleting, setDeleting] = useState(false)

    const [bonusTarget, setBonusTarget] = useState(null)
    const [bonusData, setBonusData] = useState(null)
    const [bonusLoading, setBonusLoading] = useState(false)

    // ← YANGI: bonus to'lash va Excel uchun
    const [bonusForm, setBonusForm] = useState({ amount: '', note: '' })
    const [bonusPaying, setBonusPaying] = useState(false)
    const [excelLoading, setExcelLoading] = useState(false)

    const [toast, setToast] = useState(null)
    const toastTimer = useRef(null)

    const showToast = (type, message) => {
        if (toastTimer.current) clearTimeout(toastTimer.current)
        setToast({ type, message })
        toastTimer.current = setTimeout(() => setToast(null), 3500)
    }

    useEffect(() => {
        return () => {
            if (toastTimer.current) clearTimeout(toastTimer.current)
        }
    }, [])

    const fetchDoctors = async () => {
        try {
            setLoading(true)
            setError(null)
            const token = localStorage.getItem('hospital_access')
            const res = await fetch(`${api}/external-doctors/`, {
                method: 'GET',
                headers: authHeaders(token),
            })
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
            const data = await res.json()
            const list = Array.isArray(data) ? data : data.results || []
            setDoctors(list.map(normalize))
        } catch (err) {
            console.error("Tashqi doktorlar ro'yxatini olishda xatolik:", err)
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDoctors()
    }, [])

    const filtered = doctors.filter(d =>
        (d.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
        (d.workplace || '').toLowerCase().includes(search.toLowerCase()) ||
        (d.phone || '').toLowerCase().includes(search.toLowerCase())
    )

    const openCreateModal = () => {
        setEditingId(null)
        setForm(emptyForm)
        setFormError('')
        setModalOpen(true)
    }

    const openEditModal = (doctor) => {
        setEditingId(doctor.id)
        setForm({
            full_name: doctor.full_name,
            workplace: doctor.workplace,
            phone: doctor.phone,
            bonus_percent: doctor.bonus_percent,
            is_active: doctor.is_active,
        })
        setFormError('')
        setModalOpen(true)
    }

    const closeModal = () => {
        if (saving) return
        setModalOpen(false)
    }

    const handleFieldChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }))
    }

    const buildPayload = () => ({
        full_name: form.full_name.trim(),
        workplace: form.workplace.trim(),
        phone: form.phone.trim(),
        bonus_percent: form.bonus_percent === '' ? '0' : String(form.bonus_percent),
        is_active: form.is_active,
    })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormError('')

        if (!form.full_name.trim()) {
            setFormError("To'liq ism kiritilishi shart")
            return
        }

        if (form.bonus_percent !== '' && (isNaN(Number(form.bonus_percent)) || Number(form.bonus_percent) < 0)) {
            setFormError("Bonus foiz noto'g'ri")
            return
        }

        setSaving(true)
        try {
            const token = localStorage.getItem('hospital_access')
            const url = editingId
                ? `${api}/external-doctors/${editingId}/`
                : `${api}/external-doctors/`
            const method = editingId ? 'PATCH' : 'POST'

            const res = await fetch(url, {
                method,
                headers: authHeaders(token),
                body: JSON.stringify(buildPayload()),
            })

            const data = await res.json().catch(() => ({}))

            if (!res.ok) {
                const firstErrorField = Object.keys(data || {})[0]
                setFormError(
                    data?.detail ||
                    data?.message ||
                    (firstErrorField
                        ? `${firstErrorField}: ${[].concat(data[firstErrorField])[0]}`
                        : "Saqlashda xatolik yuz berdi")
                )
                return
            }

            setModalOpen(false)
            showToast(
                'success',
                editingId
                    ? "Tashqi doktor ma'lumotlari yangilandi"
                    : "Yangi tashqi doktor qo'shildi"
            )
            fetchDoctors()
        } catch (err) {
            setFormError("Serverga ulanishda xatolik yuz berdi. Qaytadan urinib ko'ring.")
        } finally {
            setSaving(false)
        }
    }

    const askDelete = (doctor) => {
        setDeleteTarget(doctor)
    }

    const closeDeleteModal = () => {
        if (deleting) return
        setDeleteTarget(null)
    }

    const confirmDelete = async () => {
        if (!deleteTarget) return
        setDeleting(true)
        try {
            const token = localStorage.getItem('hospital_access')
            const res = await fetch(`${api}/external-doctors/${deleteTarget.id}/`, {
                method: 'DELETE',
                headers: authHeaders(token, false),
            })
            if (!res.ok) throw new Error()

            setDoctors(prev =>
                prev.map(d =>
                    d.id === deleteTarget.id ? { ...d, is_active: false } : d
                )
            )
            setDeleteTarget(null)
            showToast('success', "Tashqi doktor arxivlandi")
        } catch {
            showToast('error', "O'chirishda xatolik yuz berdi")
        } finally {
            setDeleting(false)
        }
    }

    // ==========================================
    // BONUS MODAL
    // ==========================================
    const openBonusModal = async (doctor) => {
        setBonusTarget(doctor)
        setBonusData(null)
        setBonusLoading(true)
        setBonusForm({ amount: '', note: '' })
        try {
            const token = localStorage.getItem('hospital_access')
            const res = await fetch(`${api}/external-doctors/${doctor.id}/bonus/`, {
                headers: authHeaders(token),
            })
            if (res.ok) {
                setBonusData(await res.json())
            }
        } catch {
        } finally {
            setBonusLoading(false)
        }
    }

    const closeBonusModal = () => setBonusTarget(null)

    // ← YANGI: bonus to'lash
    const handlePayBonus = async () => {
        if (!bonusTarget) return
        const amount = parseFloat(bonusForm.amount)
        if (!amount || amount <= 0) {
            alert("Summani kiriting (0 dan katta)")
            return
        }

        setBonusPaying(true)
        try {
            const token = localStorage.getItem('hospital_access')
            const res = await fetch(`${api}/external-doctors/${bonusTarget.id}/bonus/pay/`, {
                method: 'POST',
                headers: authHeaders(token),
                body: JSON.stringify({
                    amount: amount,
                    note: bonusForm.note,
                }),
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.detail || 'Xatolik yuz berdi')
            }

            // Bonus hisobotini qayta yuklash
            await openBonusModal(bonusTarget)
            setBonusForm({ amount: '', note: '' })
            showToast('success', "Bonus to'lovi qayd etildi")
        } catch (err) {
            alert(err.message)
        } finally {
            setBonusPaying(false)
        }
    }

    // ← YANGI: Excel yuklab olish
    const handleDownloadExcel = async () => {
        if (!bonusTarget) return
        setExcelLoading(true)
        try {
            const token = localStorage.getItem('hospital_access')
            const res = await fetch(
                `${api}/external-doctors/${bonusTarget.id}/bonus/excel/`,
                { headers: authHeaders(token, false) }
            )

            if (!res.ok) throw new Error('Excel yuklab bo\'lmadi')

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `bonus_${bonusTarget.full_name.replace(/\s+/g, '_')}.xlsx`
            document.body.appendChild(a)
            a.click()
            a.remove()
            window.URL.revokeObjectURL(url)
            showToast('success', 'Excel yuklab olindi')
        } catch (err) {
            alert(err.message)
        } finally {
            setExcelLoading(false)
        }
    }

    return (
        <div className={s.wrapper}>
            {toast && (
                <div className={`${s.toast} ${s[toast.type]}`}>
                    <i className={`bi ${toast.type === 'error' ? 'bi-exclamation-circle-fill' : 'bi-check-circle-fill'}`}></i>
                    <span>{toast.message}</span>
                    <button type="button" onClick={() => setToast(null)}>
                        <i className="bi bi-x"></i>
                    </button>
                </div>
            )}

            <div className={s.header}>
                <div>
                    <h2>Tashqi doktorlar (referal)</h2>
                    <p className={s.subtitle}>
                        Bemor yuboradigan tashqi shifokorlar va ularning bonus foizlari
                    </p>
                </div>
                <button className={s.primaryBtn} onClick={openCreateModal}>
                    <i className="bi bi-plus-lg"></i> Tashqi doktor qo'shish
                </button>
            </div>

            <div className={s.searchRow}>
                <div className={s.searchBox}>
                    <i className="bi bi-search"></i>
                    <input
                        type="text"
                        placeholder="Ism, ish joyi yoki telefon bo'yicha qidirish..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading && <p className={s.loading}>Yuklanmoqda...</p>}
            {error && <p className={s.loading}>Xatolik: {error}</p>}

            {!loading && !error && filtered.length === 0 && (
                <p className={s.empty}>Hech qanday tashqi doktor topilmadi</p>
            )}

            {!loading && !error && filtered.length > 0 && (
                <div className={s.tableWrap}>
                    <table className={s.table}>
                        <thead>
                            <tr>
                                <th>F.I.O</th>
                                <th>Ish joyi</th>
                                <th>Telefon</th>
                                <th>Bonus %</th>
                                <th>Holat</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((d) => (
                                <tr key={d.id}>
                                    <td>
                                        <div className={s.nameWrap}>
                                            <div className={s.avatar}>
                                                {d.full_name ? d.full_name[0].toUpperCase() : '?'}
                                            </div>
                                            <span className={s.nameText}>{d.full_name}</span>
                                        </div>
                                    </td>
                                    <td>{d.workplace || '—'}</td>
                                    <td>{d.phone || '—'}</td>
                                    <td>
                                        <span className={s.bonusBadge}>
                                            {d.bonus_percent}%
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`${s.statusBadge} ${d.is_active ? s.active : s.inactive}`}>
                                            {d.is_active ? 'Aktiv' : 'Arxivlangan'}
                                        </span>
                                    </td>
                                    <td className={s.rowActions}>
                                        <button
                                            type="button"
                                            title="Bonus hisoboti"
                                            onClick={() => openBonusModal(d)}
                                        >
                                            <i className="bi bi-cash-coin"></i>
                                        </button>
                                        <button type="button" onClick={() => openEditModal(d)}>
                                            <i className="bi bi-pencil"></i>
                                        </button>
                                        <button
                                            type="button"
                                            className={s.dangerIcon}
                                            onClick={() => askDelete(d)}
                                            disabled={!d.is_active}
                                        >
                                            <i className="bi bi-trash3"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* ============ ADD / EDIT MODAL ============ */}
            <Modal isOpen={modalOpen} onClose={closeModal}>
                <div className={s.modalContent}>
                    <h3>{editingId ? 'Tashqi doktorni tahrirlash' : "Yangi tashqi doktor qo'shish"}</h3>

                    <form onSubmit={handleSubmit}>
                        <label>
                            To'liq ism *
                            <input
                                type="text"
                                placeholder="Masalan: Dr. Aliyev Anvar"
                                value={form.full_name}
                                onChange={(e) => handleFieldChange('full_name', e.target.value)}
                                disabled={saving}
                            />
                        </label>

                        <label>
                            Ish joyi
                            <input
                                type="text"
                                placeholder="Masalan: 1-klinika"
                                value={form.workplace}
                                onChange={(e) => handleFieldChange('workplace', e.target.value)}
                                disabled={saving}
                            />
                        </label>

                        <div className={s.fieldRow}>
                            <label>
                                Telefon
                                <IMaskInput
                                    mask="+998 00 000 00 00"
                                    name="phone"
                                    placeholder="+998 XX XXX XX XX"
                                    value={form.phone}
                                    unmask={false}
                                    lazy={false}
                                    overwrite
                                    onAccept={(value) => handleFieldChange('phone', value)}
                                    disabled={saving}
                                />
                            </label>

                            <label>
                                Bonus foizi (%)
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    placeholder="Masalan: 15"
                                    value={form.bonus_percent}
                                    onChange={(e) => handleFieldChange('bonus_percent', e.target.value)}
                                    disabled={saving}
                                />
                            </label>
                        </div>

                        <label className={s.checkboxLabel}>
                            <input
                                type="checkbox"
                                checked={form.is_active}
                                onChange={(e) => handleFieldChange('is_active', e.target.checked)}
                                disabled={saving}
                            />
                            Aktiv
                        </label>

                        {formError && (
                            <p className={s.formError}>
                                <i className="bi bi-exclamation-circle-fill"></i> {formError}
                            </p>
                        )}

                        <div className={s.modalActions}>
                            <button type="button" className={s.secondaryBtn} onClick={closeModal} disabled={saving}>
                                Bekor qilish
                            </button>
                            <button type="submit" className={s.primaryBtn} disabled={saving}>
                                {saving ? 'Saqlanmoqda...' : 'Saqlash'}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* ============ DELETE MODAL ============ */}
            <Modal isOpen={!!deleteTarget} onClose={closeDeleteModal}>
                <div className={s.confirmContent}>
                    <h3>Tashqi doktorni arxivlash</h3>
                    <p>
                        {deleteTarget && (
                            <>"{deleteTarget.full_name}" ni arxivlashni tasdiqlaysizmi?</>
                        )}
                    </p>

                    <div className={s.modalActions}>
                        <button type="button" className={s.secondaryBtn} onClick={closeDeleteModal} disabled={deleting}>
                            Bekor qilish
                        </button>
                        <button type="button" className={s.primaryBtn} onClick={confirmDelete} disabled={deleting}>
                            {deleting ? 'Arxivlanmoqda...' : 'Arxivlash'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* ============ BONUS MODAL ============ */}
            <Modal isOpen={!!bonusTarget} onClose={closeBonusModal}>
                <div className={s.bonusModal}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <h3 style={{ margin: 0 }}>
                            <i className="bi bi-cash-coin"></i>{' '}
                            Bonus hisoboti
                        </h3>
                        <button
                            type="button"
                            className={s.excelBtn}
                            onClick={handleDownloadExcel}
                            disabled={excelLoading}
                        >
                            <i className="bi bi-file-earmark-excel"></i>
                            {excelLoading ? 'Yuklanmoqda...' : 'Excel'}
                        </button>
                    </div>

                    {bonusTarget && (
                        <p className={s.bonusDoctorName}>
                            {bonusTarget.full_name}
                            {bonusTarget.workplace && ` — ${bonusTarget.workplace}`}
                        </p>
                    )}

                    {bonusLoading && <p className={s.loading}>Yuklanmoqda...</p>}

                    {!bonusLoading && bonusData && (
                        <>
                            <div className={s.bonusSummary}>
                                <div className={s.bonusStat}>
                                    <span className={s.label}>Tashriflar</span>
                                    <span className={s.value}>{bonusData.total_visits}</span>
                                </div>
                                <div className={s.bonusStat}>
                                    <span className={s.label}>Jami to'lov</span>
                                    <span className={s.value}>{bonusData.total_paid}</span>
                                </div>
                                <div className={s.bonusStat}>
                                    <span className={s.label}>Bonus ({bonusData.external_doctor.bonus_percent}%)</span>
                                    <span className={s.value + ' ' + s.highlight}>{bonusData.total_bonus}</span>
                                </div>
                                <div className={s.bonusStat}>
                                    <span className={s.label}>Berilgan</span>
                                    <span className={s.value} style={{ color: '#16a34a' }}>
                                        {bonusData.total_given || '0.00'}
                                    </span>
                                </div>
                                <div className={s.bonusStat}>
                                    <span className={s.label}>Qolgan</span>
                                    <span className={s.value} style={{ color: '#dc2626' }}>
                                        {bonusData.total_remaining || bonusData.total_bonus}
                                    </span>
                                </div>
                            </div>

                            {bonusData.rows && bonusData.rows.length > 0 && (
                                <div className={s.bonusTableWrap}>
                                    <table className={s.bonusTable}>
                                        <thead>
                                            <tr>
                                                <th>Tashrif</th>
                                                <th>Bemor</th>
                                                <th>To'lov</th>
                                                <th>Bonus</th>
                                                <th>Holat</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bonusData.rows.map(r => (
                                                <tr key={r.visit_id}>
                                                    <td>#{r.visit_id}</td>
                                                    <td>
                                                        {r.patient.full_name}
                                                        {r.patient.contact_number && (
                                                            <div style={{ fontSize: 11, color: '#94a3b8' }}>
                                                                {r.patient.contact_number}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>{r.amount}</td>
                                                    <td className={s.bonusCell}>{r.bonus}</td>
                                                    <td>
                                                        {r.is_paid_to_doctor ? (
                                                            <span className={s.paidBadge}>To'langan</span>
                                                        ) : (
                                                            <span className={s.unpaidBadge}>Kutilmoqda</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {(!bonusData.rows || bonusData.rows.length === 0) && (
                                <p className={s.empty}>Hozircha to'langan tashriflar yo'q</p>
                            )}

                            {/* Bonus to'lash formasi */}
                            <div className={s.bonusPayForm}>
                                <h4>
                                    <i className="bi bi-cash"></i> Bonus to'lash
                                </h4>
                                <div className={s.bonusPayRow}>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Summa (so'm)"
                                        value={bonusForm.amount}
                                        onChange={(e) => setBonusForm({ ...bonusForm, amount: e.target.value })}
                                        disabled={bonusPaying}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Izoh (ixtiyoriy)"
                                        value={bonusForm.note}
                                        onChange={(e) => setBonusForm({ ...bonusForm, note: e.target.value })}
                                        disabled={bonusPaying}
                                    />
                                    <button
                                        type="button"
                                        onClick={handlePayBonus}
                                        disabled={bonusPaying || !bonusForm.amount}
                                    >
                                        <i className="bi bi-check-lg"></i>
                                        {bonusPaying ? '...' : "To'lash"}
                                    </button>
                                </div>
                            </div>

                            {/* To'lov tarixi */}
                            {bonusData.bonus_payments && bonusData.bonus_payments.length > 0 && (
                                <div className={s.bonusHistory}>
                                    <h4>
                                        <i className="bi bi-clock-history"></i> To'lov tarixi
                                    </h4>
                                    <div className={s.bonusTableWrap}>
                                        <table className={s.bonusTable}>
                                            <thead>
                                                <tr>
                                                    <th>Sana</th>
                                                    <th>Summa</th>
                                                    <th>Kim</th>
                                                    <th>Izoh</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bonusData.bonus_payments.map(bp => (
                                                    <tr key={bp.id}>
                                                        <td>{bp.paid_at ? new Date(bp.paid_at).toLocaleDateString('uz-UZ') : '—'}</td>
                                                        <td className={s.bonusCell}>{bp.amount}</td>
                                                        <td>{bp.paid_by?.full_name || bp.paid_by?.username || '—'}</td>
                                                        <td>{bp.note || '—'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <div className={s.modalActions}>
                        <button type="button" className={s.secondaryBtn} onClick={closeBonusModal}>
                            Yopish
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

export default ExternalDoctors