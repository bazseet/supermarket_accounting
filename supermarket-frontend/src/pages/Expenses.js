
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Expenses.css';

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [category, setCategory] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem('access');
      const params = {
        category,
        start_date: startDate,
        end_date: endDate,
        page: currentPage,
      };
      const response = await axios.get('/api/expenses/', {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setExpenses(response.data.results);
      setTotalPages(Math.ceil(response.data.count / 10));
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [category, startDate, endDate, currentPage]);

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) setCurrentPage(newPage);
  };

  return (
    <div>
      <h2>Expenses</h2>
      <div className="filters">
        <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        <button onClick={fetchExpenses}>Filter</button>
      </div>
      <ul className="expense-list">
        {expenses.map((expense) => (
          <li key={expense.id}>
            <strong>{expense.category}</strong> - ₦{expense.amount} <br />
            <small>{expense.date}</small>
          </li>
        ))}
      </ul>
      <div className="pagination">
        <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>Prev</button>
        <span>{currentPage} / {totalPages}</span>
        <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
      </div>
    </div>
  );
};

export default ExpensesPage;
