import React, { useState, useEffect } from "react";
import s from "./DoctorProfile.module.scss";
import { useAppContext } from "../../../context/context";
import Modal from "../../../components/Modal/Modal";
import EditProfile from "../../../components/shared/EditProfile/EditProfile";
import { api } from "../../../App";

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

const DoctorProfile = () => {
  const [editOpen, setEditOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newTplName, setNewTplName] = useState("");
  const [newTplDiagnosis, setNewTplDiagnosis] = useState("");
  const [newTplDays, setNewTplDays] = useState([
    {
      id: 1,
      items: [{ id: 1, text: "", service: "", medicine: "", quantity: 1 }],
    },
  ]);
  const [isSaving, setIsSaving] = useState(false);

  const [services, setServices] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const { user, doctorCounts } = useAppContext();
  const doctor = user?.doctor;

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/treatment-templates/`, {
        headers: authHeaders(token),
      });
      if (!res.ok) throw new Error("Xatolik");
      const data = await res.json();
      setTemplates(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      console.error("Shablonlarni yuklashda xatolik:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchServicesAndMedicines = async () => {
    try {
      const token = localStorage.getItem("hospital_access");
      const [srvRes, medRes] = await Promise.all([
        fetch(`${api}/services/`, { headers: authHeaders(token) }),
        fetch(`${api}/medicine/`, { headers: authHeaders(token) }),
      ]);
      if (srvRes.ok) {
        const srvData = await srvRes.json();
        setServices(Array.isArray(srvData) ? srvData : srvData.results || []);
      }
      if (medRes.ok) {
        const medData = await medRes.json();
        setMedicines(Array.isArray(medData) ? medData : medData.results || []);
      }
    } catch (err) {
      console.error("Ma'lumotlarni yuklashda xatolik:", err);
    }
  };

  useEffect(() => {
    fetchTemplates();
    fetchServicesAndMedicines();
  }, []);

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm("Rostdan ham bu tashxis shablonini o'chirmoqchimisiz?"))
      return;
    try {
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/treatment-templates/${id}/`, {
        method: "DELETE",
        headers: authHeaders(token),
      });
      if (res.ok) {
        setTemplates((prev) => prev.filter((t) => t.id !== id));
      } else {
        alert("O'chirishda xatolik yuz berdi");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDay = () => {
    setNewTplDays((prev) => [
      ...prev,
      {
        id: Date.now(),
        items: [
          {
            id: Date.now() + 1,
            text: "",
            service: "",
            medicine: "",
            quantity: 1,
          },
        ],
      },
    ]);
  };

  const handleRemoveDay = (dayId) => {
    setNewTplDays((prev) => prev.filter((d) => d.id !== dayId));
  };

  const handleAddItem = (dayId) => {
    setNewTplDays((prev) =>
      prev.map((d) => {
        if (d.id === dayId) {
          return {
            ...d,
            items: [
              ...d.items,
              {
                id: Date.now(),
                text: "",
                service: "",
                medicine: "",
                quantity: 1,
              },
            ],
          };
        }
        return d;
      }),
    );
  };

  const handleRemoveItem = (dayId, itemId) => {
    setNewTplDays((prev) =>
      prev.map((d) => {
        if (d.id === dayId) {
          return { ...d, items: d.items.filter((i) => i.id !== itemId) };
        }
        return d;
      }),
    );
  };

  const handleItemChange = (dayId, itemId, field, value) => {
    setNewTplDays((prev) =>
      prev.map((d) => {
        if (d.id === dayId) {
          return {
            ...d,
            items: d.items.map((i) =>
              i.id === itemId ? { ...i, [field]: value } : i,
            ),
          };
        }
        return d;
      }),
    );
  };

  const handleSaveTemplate = async () => {
    if (!newTplName.trim() || !newTplDiagnosis.trim()) {
      alert("Iltimos, shablon nomi va tashxisni kiriting!");
      return;
    }
    setIsSaving(true);
    try {
      const token = localStorage.getItem("hospital_access");
      const payload = {
        name: newTplName,
        diagnosis: newTplDiagnosis,
        days: newTplDays.map((day, index) => ({
          day_number: index + 1,
          note: "",
          items: day.items.map((item) => ({
            text: item.text || "Muolaja",
            service: item.service || null,
            medicine: item.medicine || null,
            quantity: Number(item.quantity) || 1,
          })),
        })),
      };
      const res = await fetch(`${api}/treatment-templates/`, {
        method: "POST",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setTemplateModalOpen(false);
        setNewTplName("");
        setNewTplDiagnosis("");
        setNewTplDays([
          {
            id: 1,
            items: [
              { id: 1, text: "", service: "", medicine: "", quantity: 1 },
            ],
          },
        ]);
        fetchTemplates();
      } else {
        const errData = await res.json();
        console.error("Saqlashda xatolik:", errData);
        alert("Saqlashda xatolik yuz berdi. Konsolni tekshiring.");
      }
    } catch (err) {
      console.error(err);
      alert("Serverga ulanishda xatolik!");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Barcha maydonlarni to'ldiring");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Yangi parol kamida 6 belgidan iborat bo'lishi kerak");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Yangi parollar mos kelmadi");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("Yangi parol hozirgi paroldan farq qilishi kerak");
      return;
    }

    setPasswordSaving(true);
    try {
      const token = localStorage.getItem("hospital_access");
      const res = await fetch(`${api}/changePassword/`, {
        method: "PATCH",
        headers: {
          ...authHeaders(token),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          data?.current_password?.[0] ||
          data?.new_password?.[0] ||
          data?.confirm_password?.[0] ||
          data?.detail ||
          data?.error ||
          "Parolni o'zgartirishda xatolik yuz berdi";
        throw new Error(msg);
      }

      setPasswordSuccess("Parol muvaffaqiyatli o'zgartirildi");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setPasswordOpen(false);
        setPasswordSuccess("");
      }, 1500);
    } catch (err) {
      setPasswordError(
        err.message || "Parolni o'zgartirishda xatolik yuz berdi",
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  const closePasswordModal = () => {
    setPasswordOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setPasswordSuccess("");
  };

  return (
    <div className={s.ProfilePage}>
      <div className={s.ProfileHeader}>
        <div className={s.ProfileInfo}>
          <div className={s.Avatar}>
            {doctor?.profile_image ? (
              <img
                src={doctor.profile_image}
                alt={`${doctor?.first_name || ""} ${doctor?.last_name || ""}`}
              />
            ) : (
              doctor?.first_name?.[0] || "D"
            )}
          </div>
          <div>
            <h1>
              {doctor?.first_name} {doctor?.last_name}
            </h1>
            <p>{doctor?.department_name}</p>
          </div>
        </div>
        <button className={s.EditBtn} onClick={() => setEditOpen(true)}>
          <i className="bi bi-pencil-square"></i> Profilni tahrirlash
        </button>
      </div>

      <div className={s.StatsGrid}>
        <div className={s.StatCard}>
          <i className="bi bi-activity"></i>
          <h2>{doctorCounts?.process || 0}</h2>
          <span>Jarayondagi bemorlar</span>
        </div>
        <div className={s.StatCard}>
          <i className="bi bi-check-circle-fill"></i>
          <h2>{doctorCounts?.completed || 0}</h2>
          <span>Yakunlangan davolashlar</span>
        </div>
        <div className={s.StatCard}>
          <i className="bi bi-award-fill"></i>
          <h2>{doctor?.experience_years}+ yil</h2>
          <span>Tajriba</span>
        </div>
      </div>

      <div className={s.InfoSection}>
        <div className={s.InfoCard}>
          <h3>
            <i className="bi bi-person-vcard"></i> Shaxsiy ma'lumotlar
          </h3>
          <div className={s.InfoRow}>
            <span>F.I.O</span>
            <p>
              {doctor?.last_name} {doctor?.first_name} {doctor?.middle_name}
            </p>
          </div>
          <div className={s.InfoRow}>
            <span>Mutaxassislik</span>
            <p>{doctor?.specialty_name}</p>
          </div>
          <div className={s.InfoRow}>
            <span>Tajriba</span>
            <p>{doctor?.experience_years || 0} yil</p>
          </div>
        </div>
        <div className={s.InfoCard}>
          <h3>
            <i className="bi bi-telephone"></i> Aloqa ma'lumotlari
          </h3>
          <div className={s.InfoRow}>
            <span>Telefon</span>
            <p>{doctor?.contact_number || "-"}</p>
          </div>
          <div className={s.InfoRow}>
            <span>Manzil</span>
            <p>{doctor?.address || "-"}</p>
          </div>
        </div>
      </div>

      <div className={s.SecuritySection}>
        <div className={s.SecurityCard}>
          <div className={s.SecurityInfo}>
            <h3>
              <i className="bi bi-shield-lock"></i> Xavfsizlik
            </h3>
            <p>Hisobingiz parolini yangilang</p>
          </div>
          <button
            className={s.PasswordBtn}
            onClick={() => setPasswordOpen(true)}
          >
            <i className="bi bi-key"></i> Parolni o'zgartirish
          </button>
        </div>
      </div>

      <div className={s.TemplatesSection}>
        <div className={s.TemplatesHeader}>
          <div>
            <h2>
              <i className="bi bi-clipboard2-pulse"></i> Tashxislar ro'yxati
              (Shablonlar)
            </h2>
            <p>
              Bemorlarga reja yozishda tez foydalanish uchun tayyor shablonlar
            </p>
          </div>
          <button
            className={s.AddTemplateBtn}
            onClick={() => setTemplateModalOpen(true)}
          >
            <i className="bi bi-plus-lg"></i> Yangi shablon
          </button>
        </div>

        {loading ? (
          <div className={s.EmptyTemplates}>
            <i className="bi bi-arrow-repeat"></i>
            <p>Yuklanmoqda...</p>
          </div>
        ) : templates.length === 0 ? (
          <div className={s.EmptyTemplates}>
            <i className="bi bi-folder2-open"></i>
            <p>Hali shablonlar yaratilmagan</p>
          </div>
        ) : (
          <div className={s.TemplatesGrid}>
            {templates.map((tpl) => (
              <div key={tpl.id} className={s.TemplateCard}>
                <div className={s.TemplateCardTop}>
                  <span className={s.TemplateBadge}>
                    {tpl.days?.length || 0} kunlik
                  </span>
                  <div className={s.TemplateActions}>
                    <button
                      title="O'chirish"
                      onClick={() => handleDeleteTemplate(tpl.id)}
                      className={s.DeleteBtn}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <h3>{tpl.name}</h3>
                <p className={s.TemplateDiagnosis}>
                  Tashxis: <strong>{tpl.diagnosis}</strong>
                </p>
                <div className={s.TemplateMeta}>
                  <span>
                    <i className="bi bi-list-task"></i>{" "}
                    {tpl.days?.reduce(
                      (acc, d) => acc + (d.items?.length || 0),
                      0,
                    ) || 0}{" "}
                    ta muolaja
                  </span>
                  <span>
                    <i className="bi bi-calendar3"></i>{" "}
                    {new Date(tpl.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)}>
        <EditProfile
          role="doctor"
          title="Profilni tahrirlash"
          subtitle="Shifokor ma'lumotlarini yangilang"
          onSubmit={() => setEditOpen(false)}
        />
      </Modal>

      <Modal isOpen={passwordOpen} onClose={closePasswordModal}>
        <div className={s.PasswordModalContent}>
          <div className={s.PasswordModalHead}>
            <h2>Parolni o'zgartirish</h2>
            <p>
              Hisobingiz xavfsizligi uchun joriy parolni kiriting va yangi
              parolni ikki marta yozing.
            </p>
          </div>

          <form onSubmit={handleChangePassword} className={s.PasswordForm}>
            <div className={s.PasswordField}>
              <label>Hozirgi parol *</label>
              <input
                type="password"
                placeholder="Joriy parolingizni kiriting"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={passwordSaving}
                autoComplete="current-password"
              />
            </div>

            <div className={s.PasswordField}>
              <label>Yangi parol *</label>
              <input
                type="password"
                placeholder="Kamida 6 belgi"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={passwordSaving}
                autoComplete="new-password"
              />
            </div>

            <div className={s.PasswordField}>
              <label>Yangi parolni tasdiqlang *</label>
              <input
                type="password"
                placeholder="Yangi parolni qayta kiriting"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={passwordSaving}
                autoComplete="new-password"
              />
            </div>

            {passwordError && (
              <p className={s.PasswordError}>
                <i className="bi bi-exclamation-circle-fill"></i>{" "}
                {passwordError}
              </p>
            )}

            {passwordSuccess && (
              <p className={s.PasswordSuccess}>
                <i className="bi bi-check-circle-fill"></i> {passwordSuccess}
              </p>
            )}

            <div className={s.PasswordActions}>
              <button
                type="button"
                onClick={closePasswordModal}
                className={s.PasswordCancelBtn}
                disabled={passwordSaving}
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className={s.PasswordSaveBtn}
                disabled={passwordSaving}
              >
                {passwordSaving ? "Saqlanmoqda..." : "Parolni saqlash"}
              </button>
            </div>
          </form>
        </div>
      </Modal>

      <Modal
        isOpen={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        fullWidth
      >
        <div className={s.TemplateModalContent}>
          <h2>Yangi shablon yaratish</h2>
          <p>Bu shablonni keyinchalik bemorlarga reja yozishda ishlatasiz</p>

          <div className={s.FormGroup}>
            <label>Shablon nomi *</label>
            <input
              type="text"
              placeholder="Masalan: 10 kunlik bel og'rig'i"
              value={newTplName}
              onChange={(e) => setNewTplName(e.target.value)}
            />
          </div>

          <div className={s.FormGroup}>
            <label>Tashxis (Avto-to'ldirish uchun) *</label>
            <input
              type="text"
              placeholder="Masalan: Osteoxondroz"
              value={newTplDiagnosis}
              onChange={(e) => setNewTplDiagnosis(e.target.value)}
            />
          </div>

          <div className={s.DaysBlock}>
            <div className={s.DaysHeader}>
              <h3>Davolanish kunlari</h3>
              <button
                onClick={handleAddDay}
                type="button"
                className={s.AddDayBtn}
              >
                <i className="bi bi-plus"></i> Kun qo'shish
              </button>
            </div>

            {newTplDays.map((day, dayIdx) => (
              <div key={day.id} className={s.DayCard}>
                <div className={s.DayHeader}>
                  <span>{dayIdx + 1}-kun</span>
                  {newTplDays.length > 1 && (
                    <button
                      onClick={() => handleRemoveDay(day.id)}
                      type="button"
                      className={s.DeleteBtn}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>

                <div className={s.ItemsList}>
                  {day.items.map((item, itemIdx) => (
                    <div key={item.id} className={s.ItemRow}>
                      <span className={s.ItemNum}>{itemIdx + 1}</span>
                      <input
                        type="text"
                        placeholder="Muolaja (masalan: Ukol qilish)"
                        value={item.text}
                        onChange={(e) =>
                          handleItemChange(
                            day.id,
                            item.id,
                            "text",
                            e.target.value,
                          )
                        }
                        className={s.ItemInput}
                      />
                      <select
                        value={item.medicine}
                        onChange={(e) =>
                          handleItemChange(
                            day.id,
                            item.id,
                            "medicine",
                            e.target.value,
                          )
                        }
                        className={s.ItemSelect}
                      >
                        <option value="">Dori tanlang</option>
                        {medicines.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        placeholder="Soni"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(
                            day.id,
                            item.id,
                            "quantity",
                            e.target.value,
                          )
                        }
                        className={s.ItemQty}
                      />
                      <select
                        value={item.service}
                        onChange={(e) =>
                          handleItemChange(
                            day.id,
                            item.id,
                            "service",
                            e.target.value,
                          )
                        }
                        className={s.ItemSelect}
                      >
                        <option value="">Xizmat tanlang</option>
                        {services.map((srv) => (
                          <option key={srv.id} value={srv.id}>
                            {srv.name}
                          </option>
                        ))}
                      </select>
                      {day.items.length > 1 && (
                        <button
                          onClick={() => handleRemoveItem(day.id, item.id)}
                          type="button"
                          className={s.DeleteBtn}
                        >
                          <i className="bi bi-x"></i>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => handleAddItem(day.id)}
                    type="button"
                    className={s.AddItemBtn}
                  >
                    <i className="bi bi-plus"></i> Muolaja/Dori qo'shish
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={s.ModalActions}>
            <button
              onClick={() => setTemplateModalOpen(false)}
              className={s.CancelBtn}
            >
              Bekor qilish
            </button>
            <button
              onClick={handleSaveTemplate}
              className={s.SaveBtn}
              disabled={isSaving}
            >
              {isSaving ? "Saqlanmoqda..." : "Saqlash"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DoctorProfile;
