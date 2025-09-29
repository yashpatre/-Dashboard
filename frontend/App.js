import React, { useState } from 'react';
import axios from 'axios';
import { Bar, Pie, Line } from 'react-chartjs-2';
import * as XLSX from 'xlsx';
import './App.css';

function App() {
  const [excelData, setExcelData] = useState([]);
  const [chartType, setChartType] = useState('bar');

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json(worksheet);
    setExcelData(json);
  };

  const generateChartData = () => {
    if (!excelData.length) return {};

    const labels = excelData.map((item, idx) => item.Name || `Item ${idx + 1}`);
    const values = excelData.map((item) => Object.values(item)[1]);

    return {
      labels,
      datasets: [
        {
          label: 'Value',
          data: values,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
        },
      ],
    };
  };

  const renderChart = () => {
    const chartData = generateChartData();
    if (chartType === 'bar') return <Bar data={chartData} />;
    if (chartType === 'pie') return <Pie data={chartData} />;
    if (chartType === 'line') return <Line data={chartData} />;
  };

  return (
    <div className="container">
      <h2>Excel Dashboard</h2>
      <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />
      <select onChange={(e) => setChartType(e.target.value)}>
        <option value="bar">Bar</option>
        <option value="pie">Pie</option>
        <option value="line">Line</option>
      </select>

      <div className="chart">{renderChart()}</div>
    </div>
  );
}

export default App;
