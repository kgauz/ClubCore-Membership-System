
import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/members`;

const emptyForm = {
  name: '',
  email: '',
  membershipType: 'Player'
};

function App() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function loadMembers() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Could not retrieve members.');
      }

      const data = await response.json();

      setMembers(data.sort((a, b) => a.id - b.id));
    } catch (err) {
      setError('Unable to connect to the server. Check that your API is running.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    return members.filter(member =>
      member.name.toLowerCase().includes(search.toLowerCase()) ||
      member.email.toLowerCase().includes(search.toLowerCase()) ||
      member.membershipType.toLowerCase().includes(search.toLowerCase())
    );
  }, [members, search]);

  const playerCount = members.filter(m => m.membershipType === 'Player').length;
  const supporterCount = members.filter(m => m.membershipType === 'Supporter').length;
  const juniorCount = members.filter(m => m.membershipType === 'Junior').length;

  function openAddForm() {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  }

  function openEditForm(member) {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      email: member.email,
      membershipType: member.membershipType
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Could not save member.');
      }

      await loadMembers();
      closeForm();

    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteMember(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this member?'
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Could not delete member.');
      }

      setMembers(previous => previous.filter(member => member.id !== id));

    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <i className="bi bi-shield-check"></i>
          </div>
          <div>
            <h3>ClubCore</h3>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="side-nav">
          <a href="#dashboard" className="nav-link active">
            <i className="bi bi-grid-1x2-fill"></i>
            Dashboard
          </a>

          <a href="#members" className="nav-link">
            <i className="bi bi-people-fill"></i>
            Members
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot"></span>
            Membership system
            <span>Online</span>
          </div>
          <p>ClubCore © 2026</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Overview</span>
            <h1>Dashboard</h1>
            <p>Manage your club membership and registrations.</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>System Admin</span>
            </div>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <span>MEMBERSHIP OVERVIEW</span>
            <h2>Welcome to ClubCore</h2>
            <p>Everything you need to manage your club members in one place.</p>
          </div>
          <i className="bi bi-people-fill banner-icon"></i>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Members</span>
              <div className="stat-icon blue">
                <i className="bi bi-people-fill"></i>
              </div>
            </div>
            <h2>{members.length}</h2>
            <p>Registered members</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Players</span>
              <div className="stat-icon purple">
                <i className="bi bi-trophy-fill"></i>
              </div>
            </div>
            <h2>{playerCount}</h2>
            <p>Player memberships</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Supporters</span>
              <div className="stat-icon green">
                <i className="bi bi-heart-fill"></i>
              </div>
            </div>
            <h2>{supporterCount}</h2>
            <p>Supporter memberships</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Juniors</span>
              <div className="stat-icon orange">
                <i className="bi bi-person-fill"></i>
              </div>
            </div>
            <h2>{juniorCount}</h2>
            <p>Junior memberships</p>
          </div>

        </section>

        <section className="members-panel" id="members">

          <div className="panel-heading">
            <div>
              <h2>Club Members</h2>
              <p>View, register and manage your members.</p>
            </div>

            <button className="primary-button" onClick={openAddForm}>
              <i className="bi bi-plus-lg"></i>
              Add new member
            </button>
          </div>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <div className="table-toolbar">
            <div className="search-field">
              <i className="bi bi-search"></i>
              <input
                type="text"
                placeholder="Search by name, email or membership..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <button className="refresh-button" onClick={loadMembers}>
              <i className="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
          </div>

          <div className="table-responsive">
            <table className="members-table">
              <thead>
                <tr>
                  <th>NO.</th>
                  <th>MEMBER</th>
                  <th>EMAIL ADDRESS</th>
                  <th>MEMBERSHIP TYPE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      Loading members...
                    </td>
                  </tr>
                ) : filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      <i className="bi bi-people"></i>
                      <p>No members found.</p>
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((member, index) => (
                    <tr key={member.id}>
                      <td className="member-number">
                        {String(index + 1).padStart(2, '0')}
                      </td>

                      <td>
                        <div className="member-name">
                          <div className="member-avatar">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <strong>{member.name}</strong>
                        </div>
                      </td>

                      <td className="email-cell">{member.email}</td>

                      <td>
                        <span className={`membership-tag ${member.membershipType.toLowerCase()}`}>
                          {member.membershipType}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-button edit"
                            title="Edit member"
                            onClick={() => openEditForm(member)}
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          <button
                            className="action-button delete"
                            title="Delete member"
                            onClick={() => deleteMember(member.id)}
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            Showing {filteredMembers.length} of {members.length} members
          </div>

        </section>

      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="member-modal">

            <div className="modal-heading">
              <div>
                <span>MEMBER MANAGEMENT</span>
                <h2>{editingId ? 'Edit member' : 'Register new member'}</h2>
                <p>Enter the member's information below.</p>
              </div>

              <button className="close-button" onClick={closeForm}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Full name</label>
              <input
                className="form-control"
                name="name"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                maxLength="100"
                required
              />

              <label>Email address</label>
              <input
                type="email"
                className="form-control"
                name="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Membership type</label>
              <select
                className="form-select"
                name="membershipType"
                value={formData.membershipType}
                onChange={handleChange}
              >
                <option value="Player">Player</option>
                <option value="Supporter">Supporter</option>
                <option value="Junior">Junior</option>
              </select>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Register member'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
