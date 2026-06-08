// File: src/register.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import logo from "./assets/login.avif"; // make sure this exists or adjust the path
import "./auth.css"; // Your CSS file
import { GoogleLogin } from "@react-oauth/google";
const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    if (!username || !email || !password || !confirmPassword) {
      setError("Tous les champs sont obligatoires.");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setError("");

    try {
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/register/`, {
        username,
        email,
        password,
        password2: confirmPassword,
      });
      alert("Inscription réussie !");
      navigate("/login");
    } catch (err) {
      if (err.response && err.response.data) {
        const data = err.response.data;
        if (typeof data === "string") {
          setError(data);
        } else if (typeof data === "object") {
          const messages = Object.values(data).flat().join(" ");
          setError(messages);
        } else {
          setError("Une erreur s'est produite.");
        }
      } else {
        setError("Impossible de contacter le serveur.");
      }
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
        <div className="auth-left">
          <img src={logo} alt="signup" style={{width:"100%", height: "100%"}} />
        </div>
        <div className="auth-right">
          <div style={{
              maxWidth: "384px",
              width: "100%",
              margin: "0 auto"
            }}>
          <h1 style={{
                color: "#1f2937",
                fontSize: "30px",
                fontWeight: "700",
                lineHeight: "36px",

                textAlign: "center" }}
            >Créer un compte</h1>
          <form onSubmit={handleSubmit}>
            <label style={{
              display: "block",
              color: "#4b5563",
              fontSize: "14px",
              fontWeight: "500",
              lineHeight: "20px",
              marginBottom: "8px"
            }}>
              Username</label>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "0.8px solid #e5e7eb",
                      borderRadius: "8px",
                      outline: "none",
                      fontSize: "16px",
                      boxSizing: "border-box"
                    }}
            />
            <label style={{
              display: "block",
              color: "#4b5563",
              fontSize: "14px",
              fontWeight: "500",
              lineHeight: "20px",
              marginBottom: "8px"
            }}>
              Email
            </label>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "0.8px solid #e5e7eb",
                      borderRadius: "8px",
                      outline: "none",
                      fontSize: "16px",
                      boxSizing: "border-box"
                    }}
            />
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
            </div>

            <label style={{
              display: "block",
              color: "#4b5563",
              marginTop: "-20px",
              fontSize: "14px",
              fontWeight: "500",
              lineHeight: "20px",
              marginBottom: "8px"
            }}>
              Confirmer mot de passe</label>
            <input
              type="password"
              placeholder="Confirmer mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              style={{
                      width: "100%",
                      padding: "12px 16px",
                      border: "0.8px solid #e5e7eb",
                      borderRadius: "8px",
                      outline: "none",
                      fontSize: "16px",
                      boxSizing: "border-box"
                    }}
            />

            {error && <div className="error-msg">{error}</div>}

            <button type="submit" style={{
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
            }}>
              S'inscrire
            </button>

            <div className="divider">ou</div>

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

            <p className="footer-text" style={{
              margin: "20px",}}>
              Déjà un compte ? <Link to="/login">Se connecter</Link>
            </p>
          </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
