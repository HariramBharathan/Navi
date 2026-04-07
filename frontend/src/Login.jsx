import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8080/api';

const Login = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState('login'); // 'login' or 'register'
    const [role, setRole] = useState('STUDENT');
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [loginData, setLoginData] = useState({ username: '', password: '' });
    const [regData, setRegData] = useState({
        fullName: '', username: '', email: '', password: '', department: ''
    });

    useEffect(() => {
        const user = sessionStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            navigate(userData.role === 'ADMIN' ? '/admin' : '/student');
        }
    }, [navigate]);

    const showToast = (message, type = 'info') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        if (!loginData.username || !loginData.password) {
            setErrorMsg('Please fill in all fields');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });
            const data = await res.json();
            if (data.success) {
                sessionStorage.setItem('user', JSON.stringify({
                    userId: data.userId,
                    username: data.username,
                    fullName: data.fullName,
                    role: data.role,
                    department: data.department
                }));
                showToast('Login successful! Redirecting...', 'success');
                setTimeout(() => {
                    navigate(data.role === 'ADMIN' ? '/admin' : '/student');
                }, 800);
            } else {
                setErrorMsg(data.message || 'Invalid credentials');
            }
        } catch (err) {
            setErrorMsg('Server error. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        if (!regData.fullName || !regData.username || !regData.email || !regData.password) {
            setErrorMsg('Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...regData, role })
            });
            const data = await res.json();
            if (data.success) {
                showToast('Account created successfully! Please sign in.', 'success');
                setTimeout(() => setMode('login'), 1000);
            } else {
                setErrorMsg(data.message || 'Registration failed');
            }
        } catch (err) {
            setErrorMsg('Server error. Make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', display: 'block', paddingTop: '10vh' }}>
            <div className="login-wrapper">
                <div className="login-form-panel">
                    <div className="login-form-container">
                        {mode === 'login' ? (
                            <div id="loginSection">
                                <h2>Welcome back</h2>
                                <p className="subtitle">Sign in to your account to continue</p>

                                <div className="auth-toggle">
                                    <button className={role === 'STUDENT' ? 'active' : ''} onClick={() => setRole('STUDENT')}>Student</button>
                                    <button className={role === 'ADMIN' ? 'active' : ''} onClick={() => setRole('ADMIN')}>Admin</button>
                                </div>

                                <form className="login-form" onSubmit={handleLogin}>
                                    <div className="form-group">
                                        <label>Username</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Enter your username"
                                            value={loginData.username}
                                            onChange={(e) => setLoginData({ ...loginData, username: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Password</label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Enter your password"
                                            value={loginData.password}
                                            onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className={`form-error ${errorMsg ? 'show' : ''}`}>{errorMsg}</div>
                                    <button type="submit" className="login-btn" disabled={loading}>
                                        {loading ? 'Signing in...' : 'Sign In'}
                                    </button>
                                </form>
                                <div className="auth-switch">
                                    Don't have an account? <a style={{cursor:'pointer'}} onClick={() => { setMode('register'); setErrorMsg(''); }}>Register here</a>
                                </div>
                            </div>
                        ) : (
                            <div id="registerSection">
                                <h2>Create Account</h2>
                                <p className="subtitle">Register to start tracking your industry activities</p>

                                <form className="login-form" onSubmit={handleRegister}>
                                    <div className="role-select-group">
                                        <div className={`role-option ${role === 'STUDENT' ? 'selected' : ''}`} onClick={() => setRole('STUDENT')}>
                                            <div className="role-icon">🎓</div>
                                            <div className="role-label">Student</div>
                                        </div>
                                        <div className={`role-option ${role === 'ADMIN' ? 'selected' : ''}`} onClick={() => setRole('ADMIN')}>
                                            <div className="role-icon">👨‍💼</div>
                                            <div className="role-label">Faculty/Admin</div>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Full Name</label>
                                        <input type="text" className="form-control" placeholder="Enter your full name" 
                                            value={regData.fullName} onChange={(e) => setRegData({...regData, fullName: e.target.value})} required />
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Username</label>
                                            <input type="text" className="form-control" placeholder="Choose username" 
                                                value={regData.username} onChange={(e) => setRegData({...regData, username: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Email</label>
                                            <input type="email" className="form-control" placeholder="your@email.com" 
                                                value={regData.email} onChange={(e) => setRegData({...regData, email: e.target.value})} required />
                                        </div>
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Password</label>
                                            <input type="password" className="form-control" placeholder="Min 6 characters" minLength="6"
                                                value={regData.password} onChange={(e) => setRegData({...regData, password: e.target.value})} required />
                                        </div>
                                        <div className="form-group">
                                            <label>Department</label>
                                            <input type="text" className="form-control" placeholder="e.g. Computer Science" 
                                                value={regData.department} onChange={(e) => setRegData({...regData, department: e.target.value})} />
                                        </div>
                                    </div>
                                    <div className={`form-error ${errorMsg ? 'show' : ''}`}>{errorMsg}</div>
                                    <button type="submit" className="login-btn" disabled={loading}>
                                        {loading ? 'Creating account...' : 'Create Account'}
                                    </button>
                                </form>
                                <div className="auth-switch">
                                    Already have an account? <a style={{cursor:'pointer'}} onClick={() => { setMode('login'); setErrorMsg(''); }}>Sign in</a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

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

export default Login;
