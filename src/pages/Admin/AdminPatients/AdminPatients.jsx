import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../App';
import s from './AdminPatients.module.scss';

const AdminPatients = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const token = localStorage.getItem('hospital_access');
        const res = await fetch(`${api}/patientInfo/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setPatients(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const filtered = patients.filter(p => 
    `${p.first_name} ${p.last_name} ${p.contact_number}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={s.PageWrap}>
      <div className={s.Header}>
        <h1><i className="bi bi-people-fill"></i> Bemorlar hisobi</h1>
        <div className={s.Search}>
          <i className="bi bi-search"></i>
          <input 
            type="text" 
            placeholder="Bemorni izlash..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <p>Yuklanmoqda...</p>
      ) : (
        <div className={s.Grid}>
          {filtered.map(p => (
            <div 
              key={p.id} 
              className={s.Card} 
              // ⚠️ TO'G'RILANDI: /admin/patients/ bo'ldi
              onClick={() => navigate(`/admin/patients/${p.id}`)} 
            >
              <div className={s.Avatar}>{p.first_name?.[0]}</div>
              <div className={s.Info}>
                <h3>{p.last_name} {p.first_name}</h3>
                <p>{p.contact_number}</p>
              </div>
              <i className="bi bi-chevron-right"></i>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPatients;