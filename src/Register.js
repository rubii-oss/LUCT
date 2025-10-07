import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Student');
  const [faculty, setFaculty] = useState('ICT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    console.log('🔄 Register form data:', { name, email, password, role, faculty });

    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, faculty })
      });

      console.log('📡 Register response status:', response.status);
      
      const data = await response.json();
      console.log('📦 Register response data:', data);

      if (data.success) {
        alert(`✅ ${role} registration successful! Please log in.`);
        navigate('/login');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      console.error('❌ Register error:', err);
      setError('Cannot connect to server. Please make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '500px', margin: '0 auto' }}>
      <div className="login-container">
        <h2>User Registration</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <input 
              className="form-control" 
              placeholder="Full Name" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <input 
              type="email" 
              className="form-control" 
              placeholder="Email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <input 
              type="password" 
              className="form-control" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Select Role</label>
            <select className="form-control" value={role} onChange={e => setRole(e.target.value)} required>
              <option value="Student">Student</option>
              <option value="Lecturer">Lecturer</option>
              <option value="PRL">PRL Officer</option>
              <option value="PL">Program Leader</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Select Faculty</label>
            <select className="form-control" value={faculty} onChange={e => setFaculty(e.target.value)} required>
              <option value="ICT">Information & Communication Technology</option>
              <option value="Business">Business Studies</option>
              <option value="Engineering">Engineering</option>
              <option value="Health">Health Sciences</option>
              <option value="Education">Education</option>
            </select>
          </div>

          {error && (
            <div style={{ 
              color: 'red', 
              backgroundColor: '#ffe6e6', 
              padding: '10px', 
              marginBottom: '15px',
              borderRadius: '4px'
            }}>
              {error}
            </div>
          )}
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{width: '100%'}}
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
          <p style={{ marginTop: '15px', textAlign: 'center' }}>
            <a href="/login">← Back to Login</a>
          </p>
        </form>
      </div>
    </div>
  ); 
}