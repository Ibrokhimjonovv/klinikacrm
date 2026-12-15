import React, { useState } from "react";
import s from "./AssistantDoctorProfile.module.scss";
import { useAppContext } from "../../../context/context";
import Modal from "../../../components/Modal/Modal";
import EditProfile from "../../../components/shared/EditProfile/EditProfile";
import { api } from "../../../App";

const authHeaders = (token) => ({
  Authorization: `Bearer ${token}`,
});

const AssistantDoctorProfile = () => {
  const [editOpen, setEditOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const { user, doctorCounts } = useAppContext();
  const doctor = user?.doctor;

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
          <i className="bi bi-pencil-square"></i>
          Profilni tahrirlash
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
            <i className="bi bi-person-vcard"></i>
            Shaxsiy ma'lumotlar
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
            <i className="bi bi-telephone"></i>
            Aloqa ma'lumotlari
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
    </div>
  );
};

export default AssistantDoctorProfile;
