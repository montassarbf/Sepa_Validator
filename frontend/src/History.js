import React, { useEffect, useState } from "react";
import axios from "axios";
import "./history.css";

export default function History() {
  const [files, setFiles] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true); // loader au début
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/history/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => {
        setFiles(res.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Erreur lors du chargement de l'historique.");
        setFiles([]);
        setLoading(false);
      });
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="history-container" id="history-loader">
        <div className="loader"></div>
        <p>Chargement de l'historique...</p>
      </div>
    );
  }

  return (
    <div className="history-container" id="history-container">
      <h2>Historique des fichiers</h2>

      {error && <p className="error-message" id="history-error">{error}</p>}

      {files.length === 0 && !error && <p>Aucun fichier chargé.</p>}

      <div className="file-history-card-container">
        {files.map((file) => {
          const isExpanded = expandedId === file.id;
          return (
            <div
              key={file.id}
              className={`file-history-card card ${isExpanded ? "expanded" : ""}`}
              onClick={() => toggleExpand(file.id)}
            >
              <div className="file-header">
                <strong>{file.name}</strong>
                <br/>
                <span className="file-date">
                  {new Date(file.submission_date).toLocaleString()}
                </span>
              </div>
              <p>Type : {file.sepa_type || "Inconnu"}</p>
              <p>
                Validité :
                <span className={file.is_valid ? "valid-text" : "invalid-text"}>
                  {file.is_valid ? " ✅ Valide" : " ❌ Invalide"}
                </span>
              </p>
              <p>Total : {file.total_amount ?? "-"} €</p>

              {file.is_valid ? (
                <a
                  href={file.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-download"
                  onClick={(e) => e.stopPropagation()}
                >
                  Télécharger
                </a>
              ) : (
                <button
                  className="btn-download disabled"
                  onClick={(e) => e.stopPropagation()}
                  disabled
                >
                  Télécharger
                </button>
              )}

              {isExpanded && file.error_list && file.error_list.length > 0 && (
                <div className="error-list">
                  <h4>Erreurs détectées :</h4>
                  <ul>
                    {file.error_list.map((err, idx) => (
                      <li key={idx} style={{ marginBottom: "1em" }}>
                        {typeof err === "string" ? (
                          err
                        ) : (
                          <>
                            {err.field && (
                              <div>
                                <strong>Balise / Champ :</strong> {err.field}
                              </div>
                            )}
                            <div>
                              Ligne {err.line ?? "?"}, Colonne {err.column ?? "?"}
                            </div>
                            <div>
                              <strong>Message :</strong>{" "}
                              {err.message ?? JSON.stringify(err)}
                            </div>
                            {err.value && (
                              <div>
                                <strong>Valeur erronée :</strong>{" "}
                                <code>{err.value}</code>
                              </div>
                            )}
                          </>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
