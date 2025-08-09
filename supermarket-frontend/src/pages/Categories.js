import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const token = localStorage.getItem('access');

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/categories/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCategories(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load categories');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!name) {
      setError('Category name is required');
      return;
    }

    try {
      await axios.post(
        'http://localhost:8000/api/categories/',
        { name },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setSuccess('Category added successfully');
      setName('');
      fetchCategories(); // refresh the list
    } catch (err) {
      console.error(err);
      setError('Failed to add category');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>📂 Categories</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}

      <form onSubmit={handleAddCategory} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="New Category Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <button type="submit">Add Category</button>
      </form>

      <h3>📝 Existing Categories</h3>
      <ul>
        {categories.length === 0 && <p>No categories available.</p>}
        {categories.map((cat) => (
          <li key={cat.id}>{cat.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default Categories;
