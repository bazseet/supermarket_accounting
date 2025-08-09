import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const [summary, setSummary] = useState({
    totalExpenses: 0,
    totalSales: 0,
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const accessToken = localStorage.getItem('access');

  useEffect(() => {
    if (!accessToken) {
      navigate('/login');
      return;
    }

    const fetchSummary = async () => {
      try {
        const [expensesRes, salesRes] = await Promise.all([
          axios.get('http://localhost:8000/api/expenses/', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
          axios.get('http://localhost:8000/api/sales/', {
            headers: { Authorization: `Bearer ${accessToken}` },
          }),
        ]);

        const totalExpenses = expensesRes.data.reduce(
          (sum, item) => sum + parseFloat(item.amount),
          0
        );
        const totalSales = salesRes.data.reduce(
          (sum, item) => sum + parseFloat(item.total),
          0
        );

        setSummary({ totalExpenses, totalSales });
      } catch (err) {
        console.error(err);
        setError('Failed to load summary.');
      }
    };

    fetchSummary();
  }, [accessToken, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    navigate('/login');
  };

  return (
    <div style={{ padding: '30px' }}>
      <button onClick={handleLogout} style={{ float: 'right', marginBottom: '20px' }}>
        Logout
      </button>

      <h2>📊 Supermarket Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
        <div style={cardStyle}>
          <h3>Total Expenses</h3>
          <p>₦{summary.totalExpenses.toFixed(2)}</p>
        </div>
        <div style={cardStyle}>
          <h3>Total Sales</h3>
          <p>₦{summary.totalSales.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};

const cardStyle = {
  border: '1px solid #ccc',
  padding: '20px',
  width: '200px',
  borderRadius: '8px',
  backgroundColor: '#f7f7f7',
  textAlign: 'center',
};

export default Home;
