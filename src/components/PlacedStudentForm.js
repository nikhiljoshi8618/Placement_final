// PlacedStudentForm.jsx
import { useState } from 'react';
import axios from 'axios';
import './PlacedStudentForm.css';

function PlacedStudentForm() {
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    branch: '',
    cgpa: '',
    company: '',
    package: '',
    placementDate: '',
  });

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/placedstudents', formData);
      alert('Placed student added successfully!');
    } catch (err) {
      alert('Failed to add student');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="placed-student-form">
  <input name="name" placeholder="Name" onChange={handleChange} required />
  <input name="rollNumber" placeholder="Roll Number" onChange={handleChange} required />
  <input name="branch" placeholder="Branch" onChange={handleChange} required />
  <input name="cgpa" type="number" step="0.01" placeholder="CGPA" onChange={handleChange} required />
  <input name="company" placeholder="Company" onChange={handleChange} required />
  <input name="package" placeholder="Package (e.g., 10 LPA)" onChange={handleChange} required />
  <input name="placementDate" type="date" onChange={handleChange} required />
  <button type="submit">Add Placed Student</button>
</form>
  );
}

export default PlacedStudentForm;
