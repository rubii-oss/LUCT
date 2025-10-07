// client/src/RatingView.js
import React, { useState, useEffect } from 'react';

export default function RatingView() {
  const userRole = localStorage.getItem('userRole');
  const userId = localStorage.getItem('userId');

  const [reports, setReports] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [selectedReport, setSelectedReport] = useState('');
  const [ratingValue, setRatingValue] = useState(5);
  const [comment, setComment] = useState('');
  const [lecturerName, setLecturerName] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/reports')
      .then(r => r.json())
      .then(setReports)
      .catch(err => console.error('Failed to load reports'));

    fetch('http://localhost:5000/api/ratings')
      .then(r => r.json())
      .then(setRatings)
      .catch(err => console.error('Failed to load ratings'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return alert('You must be logged in to rate.');

    // Only Students can submit ratings
    if (userRole !== 'Student') {
      return alert('Only students can submit ratings.');
    }

    const selectedReportData = reports.find(r => r.id == selectedReport);

    const res = await fetch('http://localhost:5000/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        rater_id: userId,
        report_id: selectedReport, 
        rating: ratingValue, 
        comment,
        lecturer_name: selectedReportData?.lecturer_name || lecturerName
      })
    });

    if (res.ok) {
      alert('Rating submitted successfully!');
      setComment('');
      setSelectedReport('');
      setLecturerName('');
      // Refresh ratings
      fetch('http://localhost:5000/api/ratings')
        .then(r => r.json())
        .then(setRatings);
    } else {
      const error = await res.json();
      alert('❌ ' + (error.error || 'Failed to submit rating'));
    }
  };

  return (
    <div className="main-content">
      <h2>Lecture Ratings</h2>

      {/* Rating form ONLY for Students */}
      {userRole === 'Student' && (
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', background: '#f9f9f9', borderRadius: '8px' }}>
          <h4>Submit Your Rating</h4>
          
          <div className="form-group">
            <label>Select Lecture Report</label>
            <select 
              value={selectedReport} 
              onChange={e => {
                setSelectedReport(e.target.value);
                const selected = reports.find(r => r.id == e.target.value);
                if (selected) setLecturerName(selected.lecturer_name);
              }} 
              required
            >
              <option value="">-- Choose a report --</option>
              {reports.map(r => (
                <option key={r.id} value={r.id}>
                  {r.course_name} ({r.course_code}) - {r.lecturer_name} - {r.date_of_lecture}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Lecturer Being Rated</label>
            <input 
              type="text" 
              value={lecturerName} 
              readOnly 
              style={{background: '#f0f0f0'}}
              placeholder="Lecturer name will auto-fill when you select a report"
            />
          </div>

          <div className="form-group">
            <label>Rating (1–5 Stars)</label>
            <select 
              value={ratingValue} 
              onChange={e => setRatingValue(Number(e.target.value))}
              style={{width: '100%'}}
            >
              <option value="1">1 ⭐ - Poor</option>
              <option value="2">2 ⭐⭐ - Fair</option>
              <option value="3">3 ⭐⭐⭐ - Good</option>
              <option value="4">4 ⭐⭐⭐⭐ - Very Good</option>
              <option value="5">5 ⭐⭐⭐⭐⭐ - Excellent</option>
            </select>
          </div>

          <div className="form-group">
            <label>Comment (Optional)</label>
            <textarea 
              value={comment} 
              onChange={e => setComment(e.target.value)} 
              rows="3"
              placeholder="Share your feedback about the lecturer and lecture..."
              style={{width: '100%'}}
            />
          </div>

          <button type="submit" className="btn">Submit Rating</button>
        </form>
      )}

      {/* Existing Ratings — visible to all roles */}
      <h3>Submitted Ratings</h3>
      {ratings.length === 0 ? (
        <p>No ratings available yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Lecturer</th>
              <th>Rater</th>
              <th>Rating</th>
              <th>Comment</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((r, i) => (
              <tr key={i}>
                <td>{r.course_name}</td>
                <td><strong>{r.lecturer_name}</strong></td>
                <td>{r.rater_name || 'Anonymous'}</td>
                <td>
                  <span style={{ color: '#ffc107', fontSize: '1.2em' }}>
                    {'⭐'.repeat(r.rating)}
                  </span>
                  ({r.rating}/5)
                </td>
                <td>{r.comment || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}