import React, { useContext, useState, useEffect } from "react";
import axios from "axios";
import { UserContext } from "./UserContext"; // adapte le chemin
import "./settings.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'font-awesome/css/font-awesome.min.css';

export default function Settings() {
  const { user, updateUser } = useContext(UserContext);
  const [localUser, setLocalUser] = useState({
    username: "",
    biography: "",
    first_name: "",
    last_name: "",
    email: "",
    image_profile: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (user) {
      setLocalUser({
        username: user.username || "",
        biography: user.profile?.biography || "",
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        image_profile: user.profile?.image_profile || "",
      });
      setLoading(false);
    }
  }, [user]);

  const handleChange = (e) => {
    setLocalUser({ ...localUser, [e.target.id]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setAvatar(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    // Ajout des champs user (attention à la structure backend)
    formData.append("username", localUser.username);
    formData.append("first_name", localUser.first_name);
    formData.append("last_name", localUser.last_name);
    formData.append("email", localUser.email);
    formData.append("profile.biography", localUser.biography);
    if (profileImage) {
      formData.append("profile.image_profile", profileImage);
    }

    axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/profile/`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .then((res) => {
      alert("Modifications enregistrées");
      updateUser(res.data); // Met à jour le contexte => Navbar se rafraîchira
      setProfileImage(null);
      setAvatar(null);
    })
    .catch((error) => {
      if (error.response && error.response.data) {
        const data = error.response.data;
        if (data.username) alert("Erreur: " + data.username);
        else if (data.email) alert("Erreur: " + data.email);
        else alert("Erreur lors de l’enregistrement.");
      } else {
        alert("Erreur inconnue.");
      }
    });
  };

  if (loading) return <div className="card profile-card p-3">Chargement…</div>;
  if (error) return <div className="card profile-card p-3 text-danger">{error}</div>;

  const avatarUrl = avatar
    || (localUser.image_profile ? `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}${localUser.image_profile}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(localUser.username)}&background=4e73df&color=fff&size=128`);

  return (
    <div className="container p-0">
      {/* Ton formulaire */}
      <form onSubmit={handleSubmit}>
        {/* Public info */}
        <div className="card mb-4">
          <div className="card-header"><h5 className="card-title mb-0">Informations publiques</h5></div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-8">
                <div className="form-group">
                  <label htmlFor="username">Nom d'utilisateur</label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    value={localUser.username}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="biography">Biographie</label>
                  <textarea
                    rows="2"
                    className="form-control"
                    id="biography"
                    value={localUser.biography}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="col-md-4 text-center">
                <img
                  alt="Avatar"
                  src={avatarUrl}
                  className="rounded-circle img-responsive mt-2"
                  width="128"
                  height="128"
                />
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/*"
                    id="profileImage"
                    className="form-control-file"
                    
                    onChange={handleImageChange}
                  />
                </div>
                <small className="d-block mt-2">
                  Pour un meilleure résultat, utiliser une image d'au moins 128px × 128px en jpg 
               </small>
              </div>
            </div>
          </div>
        </div>

        {/* Private info */}
        <div className="card">
          <div className="card-header"><h5 className="card-title mb-0">Informations privées</h5></div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group col-md-6">
                <label htmlFor="first_name">Prénom</label>
                <input
                  type="text"
                  className="form-control"
                  id="first_name"
                  value={localUser.first_name}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group col-md-6">
                <label htmlFor="last_name">Nom</label>
                <input
                  type="text"
                  className="form-control"
                  id="last_name"
                  value={localUser.last_name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                className="form-control"
                id="email"
                value={localUser.email}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Enregistrer les changements
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
