// Login.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./auth.css";
import logo from "./assets/login.avif";
import { GoogleLogin } from "@react-oauth/google";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/login/`, {
        username,
        password
      });
      localStorage.setItem("token", res.data.access);
      
      navigate("/upload");
    } catch {
      setError("Nom d'utilisateur ou mot de passe incorrect");
    }
  };

  const handleGoogleSignIn = async (credentialResponse) => {
    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/google/`, {
        token: credentialResponse.credential,  // ✅ le champ s'appelle "token"
      });

      localStorage.setItem("token", res.data.token);
      
      navigate("/upload");
    } catch (err) {
      console.error("Erreur Google Login:", err);
      setError("Échec de la connexion avec Google.");
    }
  };

  const handleError = () => {
    console.error('Échec de la connexion Google');
  };


  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Côté gauche décoratif */}
        <div className="auth-left">
          <img src={logo} alt="login" style={{ width: "100%", height: "100%" }} />
        </div>

        {/* Côté droit - formulaire */}
        <div className="auth-right">
          <div style={{
            maxWidth: "384px",
            width: "100%",
            margin: "0 auto"
          }}>
            {/* Logo */}
            <h1 style={{
              color: "#1f2937",
              fontSize: "30px",
              fontWeight: "700",
              lineHeight: "36px",

              textAlign: "center"
            }}>
              Se connecter
            </h1>



            {/* Formulaire */}
            <form onSubmit={handleSubmit}>
              {/* Champ nom d'utilisateur */}
              <div style={{ marginBottom: "24px" }}>
                <label style={{
                  display: "block",
                  color: "#4b5563",
                  fontSize: "14px",
                  fontWeight: "500",
                  lineHeight: "20px",
                  marginBottom: "8px"
                }}>
                  Nom d'utilisateur ou Email
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Entrez votre nom d'utilisateur"
                  autoFocus
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "0.8px solid #e5e7eb",
                    borderRadius: "8px",
                    outline: "none",
                    fontSize: "16px",
                    boxSizing: "border-box"
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#3b82f6";
                    e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.3)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e5e7eb";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              {/* Champ mot de passe */}
              <div style={{ marginBottom: "24px" }}>
                <label style={{
                  display: "block",
                  color: "#4b5563",
                  fontSize: "14px",
                  fontWeight: "500",
                  lineHeight: "20px",
                  marginBottom: "8px"
                }}>
                  Mot de passe
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Entrez votre mot de passe"
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "0.8px solid #e5e7eb",
                      borderRadius: "8px",
                      outline: "none",
                      fontSize: "16px",
                      boxSizing: "border-box"
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#3b82f6";
                      e.target.style.boxShadow = "0 0 0 2px rgba(59, 130, 246, 0.3)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#e5e7eb";
                      e.target.style.boxShadow = "none";
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "40%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      color: "#9ca3af",
                      cursor: "pointer"
                    }}
                    onMouseEnter={(e) => e.target.style.color = "#6b7280"}
                    onMouseLeave={(e) => e.target.style.color = "#9ca3af"}
                  >
                    {showPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 11 8 11 8a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 1 12s4 8 11 8a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" y1="2" x2="22" y2="22" />
                      </svg>
                    )}
                  </button>
                </div>
                <div style={{ textAlign: "right", marginTop: "8px" }}>
                  <Link
                    to="/forgot-password"
                    style={{
                      color: "#3b82f6",
                      fontSize: "14px",
                      textDecoration: "none"
                    }}
                    onMouseEnter={(e) => e.target.style.color = "#2563eb"}
                    onMouseLeave={(e) => e.target.style.color = "#3b82f6"}
                  >
                    Mot de passe oublié?
                  </Link>
                </div>
              </div>

              {/* Message d'erreur */}
              {error && (
                <div style={{
                  color: "#dc2626",
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fecaca",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "24px",
                  fontSize: "14px"
                }}>
                  {error}
                </div>
              )}

              {/* Bouton de connexion */}
              <button
                type="submit"
                style={{
                  width: "100%",
                  backgroundColor: "#1f2937",
                  color: "white",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "none",
                  fontWeight: "500",
                  fontSize: "16px",
                  cursor: "pointer",
                  transition: "background-color 0.15s"
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = "#111827"}
                onMouseLeave={(e) => e.target.style.backgroundColor = "#1f2937"}
              >
                Se connecter
              </button>

              {/* Divider */}
              <div style={{
                display: "flex",
                alignItems: "center",
                margin: "24px 0"
              }}>
                <div style={{
                  flex: 1,
                  borderTop: "0.8px solid #e5e7eb"
                }}></div>
                <span style={{
                  padding: "0 16px",
                  color: "#6b7280",
                  fontSize: "14px"
                }}>
                  ou
                </span>
                <div style={{
                  flex: 1,
                  borderTop: "0.8px solid #e5e7eb"
                }}></div>
              </div>

              {/* Bouton Google */}
              <GoogleLogin
                type="button"
                className="btn-google"
                onSuccess={handleGoogleSignIn}
                onError={handleError}
                onMouseEnter={(e) => e.target.style.backgroundColor = "#f9fafb"}
                onMouseLeave={(e) => e.target.style.backgroundColor = "white"}
              >
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span style={{
                  color: "black",
                  textSizeAdjust: "auto"
                }}>Continuer avec Google</span>
              </GoogleLogin>

              {/* Lien création de compte */}
              <p style={{
                textAlign: "center",
                fontSize: "14px",
                color: "#6b7280",
                marginTop: "24px"
              }}>
                Nouveau sur Sepa Validateur?{" "}
                <Link
                  to="/register"
                  style={{
                    color: "#3b82f6",
                    fontWeight: "500",
                    textDecoration: "none"
                  }}
                  onMouseEnter={(e) => e.target.style.color = "#2563eb"}
                  onMouseLeave={(e) => e.target.style.color = "#3b82f6"}
                >
                  Créer un compte
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
