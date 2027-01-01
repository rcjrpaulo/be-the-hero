import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { FiPower, FiTrash2 } from 'react-icons/fi';

import api from '../../services/api';

import './styles.css';

import logoImg from '../../assets/logo.svg';

export default function Profile() {
  const ngoName = localStorage.getItem('ngoName');
  const ngoId = localStorage.getItem('ngoId');
  const [incidents, setIncidents] = useState([]);
  const navigate = useNavigate();

  async function handleDeleteIncident(id) {
    try {
      await api.delete(`incidents/${id}`, {
        headers: {
          Authorization: ngoId,
        },
      });

      setIncidents(incidents.filter(incident => incident.id !== id));
    } catch {
      alert('Erro ao deletar caso, tente novamente');
    }
  }

  function handleLogout() {
    localStorage.clear();
    navigate('/');
  }

  useEffect(() => {
    let ignore = false;

    api
      .get('profile', {
        headers: {
          Authorization: ngoId,
        },
      })
      .then(response => {
        if (!ignore) {
          setIncidents(response.data);
        }
      });

    // A response that arrives after leaving the screen no longer touches the state.
    return () => {
      ignore = true;
    };
  }, [ngoId]);

  return (
    <div className="profile-container">
      <header>
        <img src={logoImg} alt="Be the Hero" />
        <span>Bem vinda, {ngoName}</span>

        <Link className="button" to="/incidents/new">
          Cadastrar novo caso
        </Link>
        <button aria-label="Sair" onClick={handleLogout} type="button">
          <FiPower size={18} color="#e02041" />
        </button>
      </header>

      <h1>Casos Cadastrados</h1>

      <ul>
        {incidents.map(incident => (
          <li key={incident.id}>
            <strong>CASO:</strong>
            <p>{incident.title}</p>

            <strong>DESCRIÇÃO:</strong>
            <p>{incident.description}</p>

            <strong>VALOR:</strong>
            <p>{Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(incident.value)}</p>

            <button
              aria-label={`Apagar o caso ${incident.title}`}
              onClick={() => handleDeleteIncident(incident.id)}
              type="button"
            >
              <FiTrash2 size={20} color="#a8a8b3" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
