import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LabelList
} from "recharts";
import "./stats.css";

const COLORS = ["#00C49F", "#FF4D4F", "#0088FE"];

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/stats/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((res) => {
        setStats(res.data);
        setLoading(false);
      })
      .catch(() => {
        setStats(null);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="stats-loader">
        <div className="loader"></div>
        <p>Chargement des statistiques...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card error-card">
        <p>❌ Erreur lors du chargement des statistiques.</p>
      </div>
    );
  }

  const fileData = [
    { name: "Valides", value: stats.valid_files },
    { name: "Invalides", value: stats.invalid_files },
  ];

  const typeData = [
    {
      name: "Types SEPA",
      Virements: stats.virement_count,
      Prélèvements: stats.prelevement_count,
    },
  ];

  return (
    <div className="stats-container">
      <div className="card">
        <h2 className="title">Statistiques globales</h2>  
        <table>
          
          <tr>
            <td>
              <ul className="stats-list">
          <li><strong>Total fichiers :</strong> {stats.total_files}</li>
          <li><strong>Fichiers valides :</strong> {stats.valid_files}</li>
          <li><strong>Fichiers invalides :</strong> {stats.invalid_files}</li>
          <li><strong>% Valides :</strong> {stats.valid_percentage}%</li>
          <li><strong>Virements :</strong> {stats.virement_count}</li>
          <li><strong>Prélèvements :</strong> {stats.prelevement_count}</li>
          <li><strong>Montant total validé :</strong> {stats.total_valid_amount} €</li>
        </ul>
            </td>
            <td>
              <h3 className="subtitle">Répartition fichiers valides / invalides</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={fileData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
            >
              {fileData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
            </td>
            
          </tr>
        </table>

        

        
        <h3 className="subtitle">Types de fichiers SEPA</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={typeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend verticalAlign="top" />
            <Bar dataKey="Virements" fill="#8884d8">
              <LabelList dataKey="Virements" position="top" />
            </Bar>
            <Bar dataKey="Prélèvements" fill="#82ca9d">
              <LabelList dataKey="Prélèvements" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
