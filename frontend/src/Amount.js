import React, { useEffect, useState } from "react";
import axios from "axios";
import "./amount.css";

export default function Amount() {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true); // loader au début
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/amounts/`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    }).then(res => {
      if (res.data && Array.isArray(res.data.files)) {
        setData(res.data.files);
        setTotal(res.data.total_amount_all_files);
      } else {
        setData([]);
        setTotal(null);
      }
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setError("Erreur lors du chargement des montants.");
      setData([]);
      setTotal(null);
      setLoading(false);
    });
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="amount-container" id="amount-loader">
        <div className="loader"></div>
        <p>Chargement des montants...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="amount-container">
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="amount-container">
        <p>Aucune donnée disponible.</p>
      </div>
    );
  }

  return (
    <div className="amount-container">
      <h2 className="total-amount">Montant total fichiers valides : {total} €</h2>

      <div className="cards-grid">
        {data.map(f => {
          const isExpanded = expandedId === f.id;

          return (
            <div
              key={f.id}
              className={`card file-card ${isExpanded ? "expanded" : ""}`}
              onClick={() => toggleExpand(f.id)}
            >
              <div className="card-header">
                <h3>{f.name}</h3>
                <br/>
                <span className="file-amount">{f.amount} €</span>
              </div>
              <p className="file-date">
                Date : {new Date(f.submission_date).toLocaleDateString()}
              </p>
              <p className="transaction-count">Nombre de transactions : {f.transaction_count}</p>

              {isExpanded && (
                <div className="transactions">
                  {f.virements.length > 0 && (
                    <>
                      <h4>Virements</h4>
                      <ul>
                        {f.virements.map((tx, i) => (
                          <li key={i}>
                            {tx.amount} € → {tx.iban} 
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {f.prelevements.length > 0 && (
                    <>
                      <h4>Prélèvements</h4>
                      <ul>
                        {f.prelevements.map((tx, i) => (
                          <li key={i}>
                            {tx.amount} € → {tx.iban} 
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
