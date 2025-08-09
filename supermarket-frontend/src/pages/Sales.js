import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({
    product: '',
    quantity: '',
    total: '',
    date: '',
    category: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const accessToken = localStorage.getItem('access');

  useEffect(() => {
    if (!accessToken) {
      navigate('/login');
      return;
    }

    axios
      .get('http://localhost:8000/api/sales/', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      .then((res) => setSales(res.data))
      .catch((err) => {
        console.error(err);
        setError('Failed to fetch sales.');
      });
  }, [accessToken, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await axios.post('http://localhost:8000/api/sales/', form, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setForm({ product: '', quantity: '', total: '', date: '', category: '' });

      const res = await axios.get('http://localhost:8000/api/sales/', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setSales(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to add sale.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    navigate('/login');
  };

  return (
    <div style={{ padding: '20px' }}>
      <button onClick={handleLogout} style={{ float: 'right', marginBottom: '20px' }}>
        Logout
      </button>

      <h2>Sales</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {/* Sale Form */}
      <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
        <div>
          <label>Product:</label><br />
          <input
            type="text"
            name="product"
            value={form.product}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Category:</label><br />
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Quantity:</label><br />
          <input
            type="number"
            name="quantity"
            value={form.quantity}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Total (₦):</label><br />
          <input
            type="number"
            name="total"
            step="0.01"
            value={form.total}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label>Date:</label><br />
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" style={{ marginTop: '10px' }}>Add Sale</button>
      </form>

      {/* Sales Table */}
      {sales.length === 0 ? (
        <p>No sales found.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Total (₦)</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id}>
                <td>{sale.product}</td>
                <td>{sale.category}</td>
                <td>{sale.quantity}</td>
                <td>{sale.total}</td>
                <td>{sale.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Sales;
