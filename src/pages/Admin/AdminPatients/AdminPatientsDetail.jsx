import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../../App';
import s from './AdminPatientsDetail.module.scss';

const fmt = (n) => Number(n || 0).toLocaleString('uz-UZ') + " so'm";

const AdminPatientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedItems, setExpandedItems] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('hospital_access');
        
        const res = await fetch(`${api}/patients/${id}/payments/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const resData = await res.json();
        setData(resData);
      } catch (err) {
        console.error("Xatolik:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const toggleExpand = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  if (loading) return <div className={s.Loading}>Yuklanmoqda...</div>;
  if (error) return <div className={s.Loading}>Xatolik: {error}</div>;
  if (!data) return <div className={s.Loading}>Ma'lumot topilmadi</div>;

  const { patient, summary, details, payments } = data;

  return (
    <div className={s.PageWrap}>
      <button className={s.BackBtn} onClick={() => navigate(-1)}>
        <i className="bi bi-arrow-left"></i> Orqaga
      </button>

      <div className={s.PatientHeader}>
        <div className={s.Avatar}>{patient.first_name?.[0]}</div>
        <div>
          <h1>{patient.last_name} {patient.first_name}</h1>
          <p><i className="bi bi-telephone"></i> {patient.phone || '-'}</p>
        </div>
      </div>

      <div className={s.SummaryGrid}>
        <div className={s.SummaryCard}>
          <span>Jami xarajat</span>
          <h2>{fmt(summary.total_expected)}</h2>
        </div>
        <div className={s.SummaryCard}>
          <span>To'langan</span>
          <h2 style={{ color: '#16a34a' }}>{fmt(summary.total_paid)}</h2>
        </div>
        <div className={s.SummaryCard}>
          <span>Qarzdorlik</span>
          <h2 style={{ color: summary.total_debt > 0 ? '#dc2626' : '#16a34a' }}>
            {fmt(summary.total_debt)}
          </h2>
        </div>
      </div>

      <div className={s.ContentGrid}>
        {/* XARAJATLAR */}
        <div className={s.Section}>
          <h3><i className="bi bi-receipt"></i> Nimalar uchun to'lov qilinadi</h3>
          <div className={s.List}>
            {details && details.map((d) => (
              <div key={d.id} className={s.DetailWrapper}>
                <div 
                  className={s.ListItem} 
                  onClick={() => d.items && d.items.length > 0 && toggleExpand(d.id)}
                  style={{ cursor: d.items && d.items.length > 0 ? 'pointer' : 'default' }}
                >
                  <div>
                    <strong>{d.type}</strong>
                    <p>{d.name}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className={s.Amount}>{fmt(d.amount)}</div>
                    {d.items && d.items.length > 0 && (
                      <i className={`bi bi-chevron-${expandedItems[d.id] ? 'up' : 'down'}`} style={{ color: '#64748b' }}></i>
                    )}
                  </div>
                </div>

                {expandedItems[d.id] && d.items && d.items.length > 0 && (
                  <div className={s.SubItems}>
                    {d.items.map((item, i) => (
                      <div key={i} className={s.SubItem}>
                        <span>{item.type}: {item.name}</span>
                        <span>{fmt(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {(!details || details.length === 0) && <p className={s.Empty}>Xarajatlar yo'q</p>}
          </div>
        </div>

        {/* TO'LOVLAR TARIXI */}
        <div className={s.Section}>
          <h3><i className="bi bi-cash-coin"></i> To'lovlar tarixi</h3>
          <div className={s.List}>
            {payments && payments.map((p) => (
              <div key={p.id} className={s.ListItem}>
                <div>
                  <strong>{fmt(p.amount)}</strong>
                  <p>{p.method} • {new Date(p.date).toLocaleDateString()}</p>
                </div>
                <div className={`${s.Status} ${p.status === 'PAID' ? s.Paid : s.Partial}`}>
                  {p.status}
                </div>
              </div>
            ))}
            {(!payments || payments.length === 0) && <p className={s.Empty}>To'lovlar yo'q</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPatientDetail;