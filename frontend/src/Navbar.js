// src/components/Navbar.js

import { NavLink, useNavigate } from 'react-router-dom';

import './Navbar.css';
import React, { useContext, useState, useEffect } from 'react';
import { UserContext } from './UserContext'; // adapte le chemin
import {
  FaUpload,
  FaHistory,
  FaChartBar,
  FaDollarSign,
  FaUserCog,
  FaSignOutAlt,
  FaUser,
  FaBars
} from 'react-icons/fa';


// ... autres imports

export default function Navbar() {
  const { user } = useContext(UserContext);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  // Ici, on génère avatarUrl à partir de `user`
  const avatarUrl = user?.profile?.image_profile
    ? `${process.env.REACT_APP_API_URL || 'http://localhost:8000'}${user.profile.image_profile}`
    : user?.username
      ? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=4e73df&color=fff&size=128`
      : '';


  

  


  useEffect(() => {
    document
      .querySelectorAll('#sidebar .label')
      .forEach(label => {
        label.style.display = collapsed ? 'none' : 'inline';
      });
  }, [collapsed]);









  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };


  return (
    <nav id="sidebar" className={collapsed ? 'collapsed' : ''} >
      <div>
        <div class="label split-text-container">
    <span class="text-part left">Validateur Sepa</span>
  
</div>
      <button id="sidebarCollapse" onClick={() => setCollapsed(prev => !prev)}>
        <FaBars />
      </button>
    </div>
      <NavLink to="/profile">
      <div
        className="logo"
        style={{ backgroundImage: `url(${avatarUrl})` }}
      />
      
      </NavLink>

      <div className="profile-section">
       
        {/* ✅ Fix uniquement ici pour éviter l'erreur */}
        {user && (
          <div className="profile-info">
            <div className="name">{user.username}</div>
          </div>
        )}
      </div>

      <ul className="components">
        <li>
          <NavLink to="/upload">
            <FaUpload />
            <span className="label">Importer</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/history">
            <FaHistory />
            <span className="label">Historique</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/stats">
            <FaChartBar />
            <span className="label">Statistiques</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/amount">
            <FaDollarSign />
            <span className="label">Montants</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/profile">
            <FaUser />
            <span className="label">Profil</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/login" onClick={handleLogout}>
            <FaSignOutAlt />
            <span className="label">Déconnexion</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
} 