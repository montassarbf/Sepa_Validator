import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import "./style.css";
import { UserContext } from "./UserContext";

export default function Upload() {
  const { updateUser } = useContext(UserContext);
  const [filename, setFilename] = useState("");
  const [xmlText, setXmlText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/profile/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => updateUser(res.data))
      .catch(() => updateUser(null));
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFileLoading(true);
      setResult(null);
      setError("");
      setXmlText("");

      const reader = new FileReader();
      reader.onload = (event) => {
        setXmlText(event.target.result);
        setFilename(selectedFile.name);
        setFileLoading(false);
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!xmlText.trim()) {
      setError("Veuillez coller du XML ou sélectionner un fichier.");
      return;
    }
    setError("");
    if (!filename) setFilename("coller_sepa.xml");

    const formData = new FormData();
    formData.append("xml_text", xmlText);
    formData.append("filename", filename);

    try {
      setLoading(true);
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/upload/`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setResult(res.data);
    } catch {
      setError("Erreur lors de la validation.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" id="upload-card">
      <div className="card-header">
        <h2 className="card-title">Uploader un fichier SEPA</h2>
      </div>

      <div className="card-body">
        <input type="file" accept=".xml" onChange={handleFileChange} className="form-control" id="xml-file-input" />

        {fileLoading && (
          <div className="info-message" id="file-loading-msg">
            <div className="loader"></div>
            <p>Chargement du fichier en cours...</p>
          </div>
        )}

        <textarea
          id="xml-textarea"
          placeholder="Collez le contenu XML ici ou sélectionnez un fichier..."
          rows={8}
          value={xmlText}
          onChange={(e) => {
            setXmlText(e.target.value);
            setResult(null);
            setError("");
          }}
          className="form-control mt-2"
          disabled={fileLoading}
        />

        {error && <p className="error-message" id="error-message">{error}</p>}

        <button
          onClick={handleUpload}
          disabled={loading || fileLoading}
          className="btn btn-primary mt-3"
          id="validate-button"
        >
          {loading ? "Validation..." : fileLoading ? "Chargement..." : "Valider"}
        </button>

        {loading && (
          <div className="info-message" id="validation-loader">
            <div className="loader"></div>
            <p>Validation en cours...</p>
          </div>
        )}

        {result && (
          <div className="result mt-4" id="validation-result">
            <h3>Résultat</h3>
            <p><strong>Nom :</strong> {result.name}</p>
            <p><strong>Type :</strong> {result.sepa_type || "Inconnu"}</p>
            <p><strong>Valide :</strong> {result.is_valid ? "✅ Oui" : "❌ Non"}</p>
            <p><strong>Date :</strong> {new Date(result.submission_date).toLocaleString()}</p>
            <a href={result.file} target="_blank" rel="noopener noreferrer" className="btn btn-success mt-2">
              Télécharger le XML
            </a>

            {!result.is_valid && (
              <div className="error-list mt-3">
                <h4>Erreurs :</h4>
                <ul>
                  {result.error_list.map((err, i) => (
                    <li key={i} style={{ marginBottom: '1em' }}>
                      {err.field && <div><strong>Balise / Champ :</strong> {err.field}</div>}
                      <div>Ligne {err.line || "?"}, Colonne {err.column || "?"}</div>
                      <div><strong>Message :</strong> {err.message}</div>
                      {err.value && (
                        <div><strong>Valeur erronée :</strong> <code>{err.value}</code></div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.is_valid && (
              <div className="transactions mt-3">
                <h4>Transactions :</h4>
                <p>Total : {result.total_amount} €</p>
                <ul>
                  {result.transactions.map((t, i) => (
                    <li key={i}>{t.amount} € → {t.iban} ({t.name})</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
