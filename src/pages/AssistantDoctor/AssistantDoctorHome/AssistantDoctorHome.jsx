import React, { useEffect, useState } from "react";
import s from "./AssistantDoctorHome.module.scss";
import { useAppContext } from "../../../context/context";
import { api } from "../../../App";
import { useTour } from "../../../hooks/useTour";
import { tourRoleKey } from "../../../tours";

const normalizeTask = (t) => {
  const raw = String(t.status || "").toUpperCase();

  let statusKey = "pending";
  let statusLabel = "Kutilmoqda";

  if (["ASSIGNED", "REQUESTED"].includes(raw)) {
    statusKey = "pending";
    statusLabel = "Kutilmoqda";
  } else if (["IN_PROGRESS", "PROGRESS"].includes(raw)) {
    statusKey = "progress";
    statusLabel = "Jarayonda";
  } else if (["COMPLETED", "DONE", "END", "ENDED"].includes(raw)) {
    statusKey = "done";
    statusLabel = "Yakunlandi";
  } else if (["CANCELLED", "NO_SHOW"].includes(raw)) {
    statusKey = "cancelled";
    statusLabel = raw === "NO_SHOW" ? "Kelmadi" : "Bekor qilindi";
  }

  const patient = t.medical_visit?.patient || t.patient || {};

  return {
    id: t.id,
    name:
      `${patient.first_name || ""} ${patient.last_name || ""}`.trim() ||
      "Noma'lum",
    task: t.service?.name || t.service_name || "Ko'rsatilmagan",
    avatar: patient.first_name ? patient.first_name[0].toUpperCase() : "?",
    statusKey,
    statusLabel,
    priority: t.priority,
    requestedAt: t.requested_at,
  };
};

const AssistantDoctorHome = () => {
  const { user } = useAppContext();

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [startingId, setStartingId] = useState(null);

  const getToken = () => localStorage.getItem("hospital_access");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTasks = async () => {
      try {
        setTasksLoading(true);
        setTasksError(null);
        const res = await fetch(`${api}/doctor/my-tasks/`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.results || [];
        setTasks(list.map(normalizeTask));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Vazifalarni olishda xatolik:", err);
          setTasksError(err.message);
        }
      } finally {
        setTasksLoading(false);
      }
    };

    fetchTasks();
    return () => controller.abort();
  }, [reloadKey]);

  const count = (key) => tasks.filter((p) => p.statusKey === key).length;
  const total = tasks.length;
  const waiting = count("pending");
  const inProgress = count("progress");
  const completed = count("done");

  const stats = [
    {
      title: "Jami vazifalar",
      value: total,
      change: "Sizga biriktirilgan",
      icon: "bi-people-fill",
      dark: true,
    },
    {
      title: "Kutilayotgan",
      value: waiting,
      change: "Tekshiruvni kutmoqda",
      icon: "bi-hourglass-split",
    },
    {
      title: "Jarayondagi vazifalar",
      value: inProgress,
      change: "Tekshiruv olinmoqda",
      icon: "bi-heart-pulse",
    },
    {
      title: "Yakunlangan",
      value: completed,
      change: "Natijasi tayyor",
      icon: "bi-check-circle",
    },
  ];

  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const recentTasks = tasks.slice(0, 4);

  const tourRole = tourRoleKey(user?.role);
  const { tourElement: pageTour } = useTour(
    tourRole,
    "assistantHome",
    !tasksLoading && !!user,
  );

  return (
    <section className={s.Dashboard}>
      {pageTour}

      <div className={s.TopRow}>
        <div>
          <h1>Bosh sahifa</h1>
          <p>Xush kelibsiz, {user?.doctor?.first_name || "Doktor"}</p>
        </div>
        <div className={s.TopBtns}>
          <button
            className={s.SecondaryBtn}
            onClick={() => setReloadKey((k) => k + 1)}
            data-tour="assistant-home-reload"
          >
            Ma'lumotlarni qayta yuklash
          </button>
        </div>
      </div>

      <div className={s.StatsRow} data-tour="assistant-home-stats">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`${s.StatCard} ${stat.dark ? s.StatCardDark : ""}`}
          >
            <div className={s.StatTop}>
              <p>{stat.title}</p>
              <i className={`bi ${stat.icon}`}></i>
            </div>
            <h2>{stat.value}</h2>
            <span>{stat.change}</span>
          </div>
        ))}
      </div>

      <div className={s.BottomRow}>
        <div className={s.PatientsCard} data-tour="assistant-home-tasks">
          <div className={s.UpcomingHead}>
            <h3>Vazifalar ro'yxati</h3>
          </div>

          {tasksLoading ? (
            <p className={s.Empty}>Yuklanmoqda...</p>
          ) : tasksError ? (
            <p className={s.Empty}>Xatolik: {tasksError}</p>
          ) : recentTasks.length === 0 ? (
            <p className={s.Empty}>Hozircha vazifalar mavjud emas</p>
          ) : (
            <ul>
              {recentTasks.slice(0, 10).map((t) => (
                <li key={t.id} data-tour="assistant-home-task-card">
                  <div className={s.PatientLeft}>
                    <div className={s.Avatar}>{t.avatar}</div>
                    <div>
                      <p>{t.name}</p>
                      <span>{t.task}</span>
                    </div>
                  </div>

                  <div className={s.TaskRight}>
                    <span className={`${s.Status} ${s[t.statusKey]}`}>
                      {t.statusLabel}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={s.ProgressCard} data-tour="assistant-home-progress">
          <h3>Tekshiruvlar jarayoni</h3>
          <div className={s.Donut} style={{ "--percent": progressPercent }}>
            <div className={s.DonutInner}>
              <h2>{progressPercent}%</h2>
              <span>Tugallangan</span>
            </div>
          </div>
          <div className={s.Legend}>
            <span>
              <i className={s.pending}></i> Kutilmoqda
            </span>
            <span>
              <i className={s.progress}></i> Jarayonda
            </span>
            <span>
              <i className={s.done}></i> Tugallangan
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AssistantDoctorHome;
