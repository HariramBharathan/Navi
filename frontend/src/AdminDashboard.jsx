import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8080/api';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [adminUser, setAdminUser] = useState(null);
    const [section, setSection] = useState('overview');
    const [toast, setToast] = useState(null);

    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
    const [pendingActivities, setPendingActivities] = useState([]);
    const [allActivities, setAllActivities] = useState([]);
    const [performance, setPerformance] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);

    const [remarksModal, setRemarksModal] = useState({ show: false, action: '', activity: null });
    const [remarks, setRemarks] = useState('');

    useEffect(() => {
        const user = sessionStorage.getItem('user');
        if (!user) {
            navigate('/login');
            return;
        }
        const parsed = JSON.parse(user);
        if (parsed.role !== 'ADMIN') {
            navigate('/student');
            return;
        }
        setAdminUser(parsed);
    }, [navigate]);

    useEffect(() => {
        if (adminUser) {
            loadAdminOverview();
        }
    }, [adminUser]);

    const showToast = (message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const loadAdminOverview = async () => {
        try {
            const allRes = await fetch(`${API_BASE}/admin/activities/all`);
            const allActs = await allRes.json();
            
            const pending = allActs.filter(a => a.status === 'PENDING_APPROVAL').length;
            setStats({
                total: allActs.length,
                pending,
                approved: allActs.filter(a => ['COMPLETED', 'APPROVED'].includes(a.status)).length,
                rejected: allActs.filter(a => a.status === 'REJECTED').length
            });
            
            setAllActivities(allActs);
            
            const pRes = await fetch(`${API_BASE}/admin/activities/pending`);
            setPendingActivities(await pRes.json());
            
            const lbRes = await fetch(`${API_BASE}/admin/leaderboard`);
            const lb = await lbRes.json();
            setLeaderboard(lb.map((entry, index) => ({ ...entry, rank: index + 1 })));
            
            const perfRes = await fetch(`${API_BASE}/admin/students/performance`);
            setPerformance(await perfRes.json());

        } catch (err) {
            console.error('Failed to load admin overview', err);
        }
    };

    const confirmAction = async () => {
        if (!remarksModal.activity) return;
        try {
            const res = await fetch(`${API_BASE}/admin/activities/${remarksModal.activity.id}/${remarksModal.action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminId: adminUser.userId, remarks })
            });
            const data = await res.json();
            if (data.success) {
                showToast(`Activity ${remarksModal.action}d successfully.`, 'success');
                setRemarksModal({ show: false, action: '', activity: null });
                setRemarks('');
                loadAdminOverview();
            } else {
                showToast('Action failed.', 'error');
            }
        } catch (err) {
            showToast('Server error.', 'error');
        }
    };

    const formatType = (type) => type ? type.charAt(0) + type.slice(1).toLowerCase() : '';
    const formatStatus = (status) => {
        const map = { 'UPCOMING': 'Upcoming', 'PENDING_APPROVAL': 'Pending', 'APPROVED': 'Approved', 'REJECTED': 'Rejected', 'COMPLETED': 'Completed' };
        return map[status] || status;
    };
    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    if (!adminUser) return null;

    const titles = {
        'overview': ['Dashboard', 'Overview of all student activities and performance.'],
        'pending': ['Pending Approvals', 'Review and approve/reject student submissions.'],
        'all-activities': ['All Activities', 'View all student activities across the platform.'],
        'performance': ['Student Performance', 'Monitor individual student progress and scores.'],
        'leaderboard': ['Leaderboard', 'Student rankings based on total scores.']
    };

    return (
        <div>
            <nav className="sidebar" id="sidebar">
                <div className="sidebar-brand">
                    <div className="brand-icon">IE</div>
                    <div>
                        <h2>IE Tracker</h2>
                        <span>Admin Panel</span>
                    </div>
                </div>

                <div className="sidebar-menu">
                    <div className="menu-label">Overview</div>
                    <div className={`menu-item ${section === 'overview' ? 'active' : ''}`} onClick={() => setSection('overview')}>
                        <span className="icon">📊</span> Dashboard
                    </div>
                    <div className="menu-label">Management</div>
                    <div className={`menu-item ${section === 'pending' ? 'active' : ''}`} onClick={() => setSection('pending')}>
                        <span className="icon">⏳</span> Pending Approvals
                        <span className="badge">{stats.pending}</span>
                    </div>
                    <div className={`menu-item ${section === 'all-activities' ? 'active' : ''}`} onClick={() => setSection('all-activities')}>
                        <span className="icon">📋</span> All Activities
                    </div>
                    <div className="menu-label">Analytics</div>
                    <div className={`menu-item ${section === 'performance' ? 'active' : ''}`} onClick={() => setSection('performance')}>
                        <span className="icon">📈</span> Student Performance
                    </div>
                    <div className={`menu-item ${section === 'leaderboard' ? 'active' : ''}`} onClick={() => setSection('leaderboard')}>
                        <span className="icon">🏆</span> Leaderboard
                    </div>
                </div>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-avatar">{adminUser.fullName.charAt(0).toUpperCase()}</div>
                        <div>
                            <div className="user-name">{adminUser.fullName}</div>
                            <div className="user-role">Administrator</div>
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
                </header>

                {section === 'overview' && (
                    <div className="page-content">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Total Activities</h3>
                                    <div className="stat-value">{stats.total}</div>
                                </div>
                                <div className="stat-icon blue">📋</div>
                            </div>
                            <div className="stat-card" onClick={() => setSection('pending')} style={{cursor:'pointer'}}>
                                <div className="stat-info">
                                    <h3>Pending Approval</h3>
                                    <div className="stat-value">{stats.pending}</div>
                                </div>
                                <div className="stat-icon orange">⏳</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Approved</h3>
                                    <div className="stat-value">{stats.approved}</div>
                                </div>
                                <div className="stat-icon green">✅</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>Rejected</h3>
                                    <div className="stat-value">{stats.rejected}</div>
                                </div>
                                <div className="stat-icon red">❌</div>
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="card">
                                <div className="card-header">
                                    <h3>Recent Pending Reviews</h3>
                                    <button className="btn btn-outline btn-sm" onClick={() => setSection('pending')}>View All</button>
                                </div>
                                <div className="card-body">
                                    {pendingActivities.length === 0 ? (
                                        <div className="empty-state">
                                            <div className="empty-icon">✅</div>
                                            <h4>All caught up!</h4>
                                            <p>No pending activities to review.</p>
                                        </div>
                                    ) : (
                                        pendingActivities.slice(0, 3).map(act => (
                                            <div className="pending-activity" key={act.id} style={{ display:'flex', padding:'12px 0', borderBottom:'1px solid #e2e8f0', justifyContent:'space-between', alignItems:'center' }}>
                                                <div>
                                                    <div style={{fontWeight:'600'}}>{act.title}</div>
                                                    <div style={{fontSize:'12px', color:'#64748b'}}>by {act.user?.fullName} · {act.user?.department}</div>
                                                </div>
                                                <div style={{display:'flex', gap:'8px'}}>
                                                    <button className="btn btn-success btn-sm" onClick={() => setRemarksModal({show: true, action: 'approve', activity: act})}>✓</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => setRemarksModal({show: true, action: 'reject', activity: act})}>✕</button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="card">
                                <div className="card-header">
                                    <h3>Top Performers</h3>
                                    <button className="btn btn-outline btn-sm" onClick={() => setSection('leaderboard')}>Full Board</button>
                                </div>
                                <div className="card-body">
                                    {leaderboard.length === 0 ? (
                                        <div className="empty-state">
                                            <div className="empty-icon">🏆</div>
                                            <h4>No data yet</h4>
                                        </div>
                                    ) : (
                                        leaderboard.slice(0, 5).map(entry => (
                                            <div className="leaderboard-item" key={entry.id} style={{ display:'flex', padding:'12px 0', borderBottom:'1px solid #e2e8f0', alignItems:'center' }}>
                                                <div className={`leaderboard-rank rank-${entry.rank}`} style={{width:'30px',height:'30px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'bold',marginRight:'12px', background: entry.rank<=3?'#fbbf24':'#e2e8f0', color: entry.rank<=3?'#fff':'#000'}}>{entry.rank}</div>
                                                <div style={{flex:1}}>
                                                    <div style={{fontWeight:'600'}}>{entry.fullName}</div>
                                                </div>
                                                <div style={{fontWeight:'700', color:'#3b82f6'}}>{entry.totalScore} pts</div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {section === 'pending' && (
                    <div className="page-content">
                        <div className="card">
                            <div className="card-header"><h3>Pending Approvals</h3></div>
                            <div className="card-body">
                                {pendingActivities.length === 0 ? (
                                    <div className="empty-state">
                                        <div className="empty-icon">✅</div>
                                        <h4>No pending approvals</h4>
                                    </div>
                                ) : (
                                    pendingActivities.map(act => (
                                        <div className="pending-activity" key={act.id} style={{ display:'flex', padding:'16px', borderBottom:'1px solid #e2e8f0', justifyContent:'space-between', alignItems:'center' }}>
                                            <div>
                                                <div style={{fontWeight:'600'}}>{act.title}</div>
                                                <div style={{fontSize:'12px', color:'#64748b'}}>by {act.user?.fullName} · {act.user?.department}</div>
                                                <div style={{fontSize:'12px', marginTop:'4px'}}>
                                                    <span style={{marginRight:'10px'}}>{formatType(act.type)}</span>
                                                    <span>{formatDate(act.startDate)}</span>
                                                </div>
                                            </div>
                                            <div style={{display:'flex', gap:'8px'}}>
                                                <button className="btn btn-success btn-sm" onClick={() => setRemarksModal({show: true, action: 'approve', activity: act})}>✓ Approve</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => setRemarksModal({show: true, action: 'reject', activity: act})}>✕ Reject</button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {section === 'all-activities' && (
                    <div className="page-content">
                        <div className="card">
                            <div className="card-header"><h3>All Student Activities</h3></div>
                            <div className="card-body">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Activity</th>
                                            <th>Type</th>
                                            <th>Date</th>
                                            <th>Status</th>
                                            <th>Score</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allActivities.map(act => (
                                            <tr key={act.id}>
                                                <td>
                                                    <div style={{fontWeight:'600'}}>{act.user?.fullName || 'Unknown'}</div>
                                                    <div style={{fontSize:'12px', color:'var(--text-secondary)'}}>{act.user?.department || ''}</div>
                                                </td>
                                                <td>{act.title}</td>
                                                <td><span className={`badge badge-${act.type?.toLowerCase()}`}>{formatType(act.type)}</span></td>
                                                <td>{formatDate(act.startDate)}</td>
                                                <td><span className={`badge badge-${act.status?.toLowerCase().replace('_', '-')}`}>{formatStatus(act.status)}</span></td>
                                                <td><strong>{act.score || 0}</strong></td>
                                                <td>
                                                    {act.status === 'PENDING_APPROVAL' ? (
                                                        <div style={{display:'flex',gap:'5px'}}>
                                                            <button className="btn btn-success btn-xs" onClick={() => setRemarksModal({show: true, action: 'approve', activity: act})}>✓</button>
                                                            <button className="btn btn-danger btn-xs" onClick={() => setRemarksModal({show: true, action: 'reject', activity: act})}>✕</button>
                                                        </div>
                                                    ) : '-'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {section === 'leaderboard' && (
                    <div className="page-content">
                        <div className="card">
                            <div className="card-header"><h3>🏆 Student Leaderboard</h3></div>
                            <div className="card-body">
                                {leaderboard.map(entry => (
                                    <div className="leaderboard-item" key={entry.id} style={{ display:'flex', padding:'16px 0', borderBottom:'1px solid #e2e8f0', alignItems:'center' }}>
                                        <div className={`leaderboard-rank rank-${entry.rank}`} style={{width:'36px',height:'36px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'bold',marginRight:'16px', background: entry.rank<=3?'#fbbf24':'#e2e8f0', color: entry.rank<=3?'#fff':'#000'}}>{entry.rank}</div>
                                        <div style={{flex:1}}>
                                            <div style={{fontWeight:'600'}}>{entry.fullName}</div>
                                            <div style={{fontSize:'12px', color:'#64748b'}}>{entry.department}</div>
                                        </div>
                                        <div style={{fontWeight:'700', color:'#3b82f6', fontSize:'18px'}}>{entry.totalScore} pts</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {section === 'performance' && (
                    <div className="page-content">
                        <div className="card">
                            <div className="card-header"><h3>Student Performance Monitor</h3></div>
                            <div className="card-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                                {performance.map(s => (
                                    <div key={s.id} style={{ padding:'16px', border:'1px solid #e2e8f0', borderRadius:'8px' }}>
                                        <div style={{fontWeight:'600'}}>{s.fullName}</div>
                                        <div style={{fontSize:'12px', color:'#64748b', marginBottom:'10px'}}>{s.department || 'No Department'}</div>
                                        <div style={{display:'flex', justifyContent:'space-between'}}>
                                            <div style={{fontWeight:'bold', color:'#3b82f6'}}>{s.totalScore} pts</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

            </div>

            {remarksModal.show && (
                <div className="modal-overlay active">
                    <div className="modal">
                        <div className="modal-header">
                            <h3>{remarksModal.action === 'approve' ? 'Approve' : 'Reject'} Activity</h3>
                            <button className="modal-close" onClick={() => setRemarksModal({show:false, action:'', activity:null})}>✕</button>
                        </div>
                        <div className="modal-body">
                            <p style={{marginBottom:'12px', fontSize:'14px', color:'var(--text-secondary)'}}>
                                {remarksModal.activity?.title} by {remarksModal.activity?.user?.fullName}
                            </p>
                            <div className="form-group">
                                <label>Remarks (Optional)</label>
                                <textarea className="form-control" rows="3" placeholder="Add your review comments..."
                                    value={remarks} onChange={e => setRemarks(e.target.value)}></textarea>
                            </div>
                        </div>
                        <div className="modal-footer" style={{display:'flex', gap:'10px', justifyContent:'flex-end'}}>
                            <button className="btn btn-outline" onClick={() => setRemarksModal({show:false, action:'', activity:null})}>Cancel</button>
                            {remarksModal.action === 'approve' ? (
                                <button className="btn btn-success" onClick={confirmAction}>Approve</button>
                            ) : (
                                <button className="btn btn-danger" onClick={confirmAction}>Reject</button>
                            )}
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

export default AdminDashboard;
