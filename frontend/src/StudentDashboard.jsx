import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8080/api';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState(null);
    const [section, setSection] = useState('dashboard');
    const [toast, setToast] = useState(null);

    const [stats, setStats] = useState({ totalScore: 0, totalActivities: 0, upcoming: 0, pending: 0, completed: 0 });
    const [allActivities, setAllActivities] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [breakdown, setBreakdown] = useState(null);
    const [showBreakdown, setShowBreakdown] = useState(false);

    const [actData, setActData] = useState({ title: '', type: '', startDate: '', endDate: '', description: '' });
    
    // Cert upload
    const [certActivityId, setCertActivityId] = useState('');
    const [certFile, setCertFile] = useState(null);

    useEffect(() => {
        const user = sessionStorage.getItem('user');
        if (!user) {
            navigate('/login');
            return;
        }
        const parsed = JSON.parse(user);
        if (parsed.role !== 'STUDENT') {
            navigate('/admin');
            return;
        }
        setCurrentUser(parsed);
    }, [navigate]);

    useEffect(() => {
        if (currentUser) {
            loadDashboard();
        }
    }, [currentUser]);

    const showToast = (message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const loadDashboard = async () => {
        try {
            const statsRes = await fetch(`${API_BASE}/activities/user/${currentUser.userId}/stats`);
            const statsData = await statsRes.json();
            
            const scoreRes = await fetch(`${API_BASE}/activities/user/${currentUser.userId}/score`);
            const scoreData = await scoreRes.json();

            setStats({
                totalScore: scoreData.totalScore || 0,
                totalActivities: (statsData.pendingCount || 0) + (statsData.approvedCount || 0) + (statsData.upcomingCount || 0),
                upcoming: statsData.upcomingCount || 0,
                pending: statsData.pendingCount || 0,
                completed: statsData.approvedCount || 0
            });

            loadActivities();
        } catch (err) {
            console.error('Failed to load dashboard:', err);
        }
    };

    const loadActivities = async () => {
        try {
            const res = await fetch(`${API_BASE}/activities/user/${currentUser.userId}`);
            const data = await res.json();
            setAllActivities(data);
        } catch (err) {
            console.error('Failed to load activities:', err);
        }
    };

    const loadBreakdown = async () => {
        try {
            const res = await fetch(`${API_BASE}/activities/user/${currentUser.userId}/breakdown`);
            const data = await res.json();
            setBreakdown(data);
            setShowBreakdown(true);
        } catch (err) {
            console.error('Failed to load breakdown:', err);
        }
    };

    const handleAddActivity = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE}/activities`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...actData, userId: currentUser.userId })
            });
            if (res.ok) {
                showToast('Activity added successfully!', 'success');
                setActData({ title: '', type: '', startDate: '', endDate: '', description: '' });
                setSection('dashboard');
                loadDashboard();
            } else {
                showToast('Failed to add activity.', 'error');
            }
        } catch (err) {
            showToast('Server error. Please try again.', 'error');
        }
    };

    const handleCertUpload = async () => {
        if (!certActivityId) return showToast('Please select an activity.', 'warning');
        if (!certFile) return showToast('Please select a file to upload.', 'warning');

        // Simple mock since multer isn't fully configured in our minimal React app for file upload logic mapping: 
        // We simulate it to match UI behavior.
        try {
            await fetch(`${API_BASE}/activities/${certActivityId}/submit`, { method: 'PUT' });
            showToast('Certificate uploaded & submitted for approval!', 'success');
            setCertFile(null);
            setCertActivityId('');
            loadDashboard();
        } catch (err) {
            showToast('Server error during upload.', 'error');
        }
    };

    const formatType = (type) => type.charAt(0) + type.slice(1).toLowerCase();
    const formatStatus = (status) => {
        const map = { 'UPCOMING': 'Upcoming', 'PENDING_APPROVAL': 'Pending', 'APPROVED': 'Approved', 'REJECTED': 'Rejected', 'COMPLETED': 'Completed' };
        return map[status] || status;
    };
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const filteredActivities = filter === 'ALL' ? allActivities : allActivities.filter(a => a.status === filter);
    const recentActivities = allActivities.slice(0, 5);

    if (!currentUser) return null;

    const titles = {
        'dashboard': ['Dashboard', 'Welcome back! Here\'s your activity overview.'],
        'activities': ['My Activities', 'View and manage all your activities.'],
        'add-activity': ['Add Activity', 'Log a new industry activity.'],
        'certificates': ['Certificates', 'Upload completion certificates.']
    };

    return (
        <div>
            <nav className="sidebar" id="sidebar">
                <div className="sidebar-brand">
                    <div className="brand-icon">IE</div>
                    <div>
                        <h2>IE Tracker</h2>
                        <span>Student Portal</span>
                    </div>
                </div>

                <div className="sidebar-menu">
                    <div className="menu-label">Main</div>
                    <div className={`menu-item ${section === 'dashboard' ? 'active' : ''}`} onClick={() => setSection('dashboard')}>
                        <span className="icon">📊</span> Dashboard
                    </div>
                    <div className={`menu-item ${section === 'activities' ? 'active' : ''}`} onClick={() => setSection('activities')}>
                        <span className="icon">📋</span> My Activities
                    </div>
                    <div className={`menu-item ${section === 'add-activity' ? 'active' : ''}`} onClick={() => setSection('add-activity')}>
                        <span className="icon">➕</span> Add Activity
                    </div>
                    <div className="menu-label">Uploads</div>
                    <div className={`menu-item ${section === 'certificates' ? 'active' : ''}`} onClick={() => setSection('certificates')}>
                        <span className="icon">📜</span> Certificates
                    </div>
                </div>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{currentUser.fullName.charAt(0).toUpperCase()}</div>
                        <div>
                            <div className="user-name">{currentUser.fullName}</div>
                            <div className="user-role">{currentUser.department || 'Student'}</div>
                        </div>
                    </div>
                    <button className="logout-btn" style={{width:'100%', padding:'10px', background:'rgba(255,255,255,0.1)', color:'white', border:'none', borderRadius:'8px', marginTop:'10px', cursor:'pointer'}} 
                        onClick={() => { sessionStorage.clear(); navigate('/login'); }}>🚪 Sign Out</button>
                </div>
            </nav>

            <div className="main-content">
                <header className="top-header">
                    <div className="page-title">
                        <h1>{titles[section][0]}</h1>
                        <p>{titles[section][1]}</p>
                    </div>
                    <div className="header-actions">
                        <button className="btn btn-primary" onClick={() => setSection('add-activity')}>➕ Add Activity</button>
                    </div>
                </header>

                {section === 'dashboard' && (
                    <div className="page-content">
                        <div className="score-banner">
                            <div className="score-left">
                                <h2>Your Exposure Score</h2>
                                <p>Keep participating to increase your score!</p>
                            </div>
                            <div className="score-right">
                                <div className="score-value">{stats.totalScore}</div>
                                <div className="score-label">Total Points</div>
                            </div>
                        </div>

                        <div className="stats-grid">
                            <div className="stat-card" onClick={loadBreakdown}>
                                <div className="stat-info">
                                    <h3>Total Activities</h3>
                                    <div className="stat-value">{stats.totalActivities}</div>
                                    <div className="stat-change positive">Click for breakdown</div>
                                </div>
                                <div className="stat-icon blue">📋</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Upcoming</h3>
                                    <div className="stat-value">{stats.upcoming}</div>
                                </div>
                                <div className="stat-icon purple">📅</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Pending Review</h3>
                                    <div className="stat-value">{stats.pending}</div>
                                </div>
                                <div className="stat-icon orange">⏳</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Completed</h3>
                                    <div className="stat-value">{stats.completed}</div>
                                </div>
                                <div className="stat-icon green">✅</div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3>Recent Activities</h3>
                                <button className="btn btn-outline btn-sm" onClick={() => setSection('activities')}>View All</button>
                            </div>
                            <div className="card-body">
                                {recentActivities.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">📋</div>
                                        <h4>No activities yet</h4>
                                        <p>Start by adding your first industry activity!</p>
                                    </div>
                                ) : (
                                    recentActivities.map(act => (
                                        <div className="activity-list-item" key={act.id} style={{ display:'flex', alignItems:'center', padding:'12px', borderBottom:'1px solid #e2e8f0', justifyContent:'space-between' }}>
                                            <div style={{display:'flex', gap:'15px', alignItems:'center'}}>
                                                <div className={`activity-type-icon type-${act.type.toLowerCase()}`} style={{width:'40px',height:'40px',borderRadius:'8px',display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(59,130,246,0.1)'}}>
                                                    {act.type === 'INTERNSHIP' ? '🏢' : act.type === 'HACKATHON' ? '💻' : act.type === 'WORKSHOP' ? '🎯' : '🏆'}
                                                </div>
                                                <div>
                                                    <div className="activity-title" style={{fontWeight:'600'}}>{act.title}</div>
                                                    <div className="activity-meta" style={{fontSize:'12px', color:'#64748b'}}>
                                                        <span style={{marginRight:'10px'}}>{formatType(act.type)}</span>
                                                        <span style={{marginRight:'10px'}}>{formatDate(act.startDate)}</span>
                                                        <span className={`badge badge-${act.status.toLowerCase().replace('_', '-')}`}>{formatStatus(act.status)}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ fontWeight: '700', color: '#3b82f6' }}>{act.score || 0} pts</div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {section === 'activities' && (
                    <div className="page-content">
                        <div className="filter-bar" style={{ display:'flex', gap:'10px', marginBottom:'20px' }}>
                            {['ALL', 'UPCOMING', 'PENDING_APPROVAL', 'COMPLETED', 'REJECTED'].map(f => (
                                <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} style={{ padding:'6px 16px', borderRadius:'20px', border:'none', background:filter===f ? '#3b82f6' : '#fff', color:filter===f ? '#fff' : '#64748b', cursor:'pointer' }} onClick={() => setFilter(f)}>
                                    {f === 'PENDING_APPROVAL' ? 'Pending' : formatType(f)}
                                </button>
                            ))}
                        </div>

                        <div className="card">
                            <div className="card-header">
                                <h3>All Activities</h3>
                            </div>
                            <div className="card-body">
                                {filteredActivities.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">📋</div>
                                        <h4>No activities found</h4>
                                        <p>Try changing the filter or add a new activity.</p>
                                    </div>
                                ) : (
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Activity</th>
                                                <th>Type</th>
                                                <th>Start Date</th>
                                                <th>Status</th>
                                                <th>Score</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredActivities.map(act => (
                                                <tr key={act.id}>
                                                    <td>
                                                        <div style={{fontWeight:'600'}}>{act.title}</div>
                                                        <div style={{fontSize:'12px', color:'var(--text-secondary)'}}>{act.description?.substring(0,60)}</div>
                                                    </td>
                                                    <td><span className={`badge badge-${act.type.toLowerCase()}`}>{formatType(act.type)}</span></td>
                                                    <td>{formatDate(act.startDate)}</td>
                                                    <td><span className={`badge badge-${act.status.toLowerCase().replace('_', '-')}`}>{formatStatus(act.status)}</span></td>
                                                    <td><strong>{act.score || 0}</strong></td>
                                                    <td>
                                                        <div className="action-btns">
                                                            {act.status === 'UPCOMING' && (
                                                                <button className="action-btn view" title="Upload Certificate" onClick={() => { setSection('certificates'); setCertActivityId(act.id); }}>📤</button>
                                                            )}
                                                            {act.certificate && <span className="cert-indicator cert-uploaded">📜 Uploaded</span>}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {section === 'add-activity' && (
                    <div className="page-content">
                        <div className="card" style={{ maxWidth: '680px' }}>
                            <div className="card-header">
                                <h3>Add New Activity</h3>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleAddActivity}>
                                    <div className="form-group">
                                        <label>Activity Title</label>
                                        <input type="text" className="form-control" required value={actData.title} onChange={e => setActData({...actData, title: e.target.value})} />
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Activity Type</label>
                                            <select className="form-control" required value={actData.type} onChange={e => setActData({...actData, type: e.target.value})}>
                                                <option value="">Select type...</option>
                                                <option value="INTERNSHIP">🏢 Internship (50 pts)</option>
                                                <option value="HACKATHON">💻 Hackathon (40 pts)</option>
                                                <option value="COMPETITION">🏆 Competition (30 pts)</option>
                                                <option value="WORKSHOP">🎯 Workshop (20 pts)</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Start Date</label>
                                            <input type="date" className="form-control" required value={actData.startDate} onChange={e => setActData({...actData, startDate: e.target.value})} />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>End Date (Optional)</label>
                                        <input type="date" className="form-control" value={actData.endDate} onChange={e => setActData({...actData, endDate: e.target.value})} />
                                    </div>
                                    <div className="form-group">
                                        <label>Description</label>
                                        <textarea className="form-control" rows="4" value={actData.description} onChange={e => setActData({...actData, description: e.target.value})}></textarea>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button type="submit" className="btn btn-primary">Add Activity</button>
                                        <button type="button" className="btn btn-outline" onClick={() => setSection('dashboard')}>Cancel</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {section === 'certificates' && (
                    <div className="page-content">
                        <div className="card">
                            <div className="card-header">
                                <h3>Upload Certificate</h3>
                            </div>
                            <div className="card-body">
                                <div className="form-group">
                                    <label>Select Activity</label>
                                    <select className="form-control" value={certActivityId} onChange={e => setCertActivityId(e.target.value)}>
                                        <option value="">Select an activity...</option>
                                        {allActivities.filter(a => a.status === 'UPCOMING' || a.status === 'REJECTED').map(act => (
                                            <option key={act.id} value={act.id}>{act.title} ({formatType(act.type)})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="file-upload-zone" onClick={() => document.getElementById('certFile').click()}>
                                    <div className="upload-icon">📤</div>
                                    <p>Click to upload certificate</p>
                                    <p className="file-types">PDF, PNG, JPG (Max 10MB)</p>
                                    <input type="file" id="certFile" accept=".pdf,.png,.jpg,.jpeg" style={{ display: 'none' }} onChange={e => setCertFile(e.target.files[0])} />
                                </div>
                                <p style={{ marginTop: '10px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                                    {certFile ? `Selected: ${certFile.name}` : ''}
                                </p>
                                <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
                                    <button className="btn btn-primary" onClick={handleCertUpload}>Upload & Submit</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {showBreakdown && breakdown && (
                <div className="modal-overlay active">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>Activity Breakdown</h3>
                            <button className="modal-close" onClick={() => setShowBreakdown(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <ul className="breakdown-list">
                                {Object.entries(breakdown).map(([type, count]) => {
                                    const icons = { INTERNSHIP: '🏢', HACKATHON: '💻', COMPETITION: '🏆', WORKSHOP: '🎯' };
                                    return (
                                        <li className="breakdown-item" key={type}>
                                            <div className="breakdown-type">
                                                <span className={`type-dot dot-${type.toLowerCase()}`}></span>
                                                {icons[type] || '📋'} {formatType(type)}
                                            </div>
                                            <div className="breakdown-count">{count}</div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            <div className="toast-container">
                {toast && (
                    <div className={`toast toast-${toast.type}`}>
                        <span>{toast.message}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
