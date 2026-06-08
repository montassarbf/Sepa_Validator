// src/Profile.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import './profile.css'; // Assure-toi d'ajouter un fichier CSS si besoin

export default function Profile() {
  const [user, setUser] = useState({
    username: "",
    biography: "",
    first_name: "",
    last_name: "",
    email: "",
    image_profile: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/profile/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser({
          username: res.data.username || "",
          biography: res.data.profile?.biography || "",
          first_name: res.data.first_name || "",
          last_name: res.data.last_name || "",
          email: res.data.email || "",
          image_profile: res.data.profile?.image_profile || "",
        });
        setLoading(false);
      })
      .catch(() => {
        setError("Impossible de récupérer les données utilisateur.");
        setLoading(false);
      });
  }, [token]);

  if (loading) return <div>Chargement du profil…</div>;
  if (error) return <div className="text-danger">{error}</div>;

  const avatarUrl = user.image_profile
    ? `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}${user.image_profile}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=4e73df&color=fff&size=128`;

  return (
    <div className="profile-container container p-4">
      <div className="card mx-auto" style={{ maxWidth: '600px' }}>
        <div className="card-body text-center">
          <img
            src={avatarUrl}
            alt="Avatar"
            className="rounded-circle mb-3"
            width="128"
            height="128"
          />
          <h4 className="card-title">{user.username}</h4>
          <p className="text-muted mb-1">{user.email}</p>
          {user.biography && <p className="mb-3">{user.biography}</p>}

          <div className="row text-start mb-3">
            <div className="col-6">
              <strong>Prénom:</strong> {user.first_name}
            </div>
            <div className="col-6">
              <strong>Nom:</strong> {user.last_name}
            </div>
          </div>

          <Link to="/settings" className="btn btn-primary">
            Modifier mes informations
          </Link>
        </div>
      </div>
    </div>
  );
}
