document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.sidebar');
  const toggleBtn = document.getElementById('toggle-btn');
  const tabs = document.querySelectorAll('.menu li');
  const contents = document.querySelectorAll('.tab-content');
  const historySection = document.getElementById('history-section');

  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    sidebar.style.width = sidebar.classList.contains('collapsed') ? '80px' : '240px';
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      contents[index].classList.add('active');

      if (tab.innerText.includes("History")) loadUploadHistory();
    });
  });

const userDetails = JSON.parse(localStorage.getItem('loggedInUser'));
  document.getElementById('username').textContent = userDetails?.name || userDetails?.email || 'Unknown User';

  document.querySelector('.logout-btn').addEventListener('click', () => {
    localStorage.removeItem('loggedInUser');
    window.location.href = 'index.html';
  });

  document.getElementById("excelFile").addEventListener("change", async function () {
    const file = this.files[0];
    if (!file) return;

const formData = new FormData();
formData.append("file", file);

const res = await fetch("/api/upload", {
  method: "POST",
  body: formData,
  headers: {
    'x-user-email': userDetails.email
  }
});



    const result = await res.json();
    if (!result.data || result.data.length < 1) return alert("Upload failed or empty data");

    // Draw Table
    const tableContainer = document.getElementById("excel-table-container");
    const headers = Object.keys(result.data[0]);
    let tableHTML = `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>`;
    result.data.forEach(row => {
      tableHTML += `<tr>${headers.map(h => `<td>${row[h]}</td>`).join('')}</tr>`;
    });
    tableHTML += "</tbody></table>";
    tableContainer.innerHTML = tableHTML;

    // Render Charts
    const chartGrid = document.getElementById("charts-container");
    chartGrid.innerHTML = "";
    const labels = result.data.map(row => Object.values(row)[0]);
    const values = result.data.map(row => Object.values(row)[1]);

    const chartTypes = ['bar', 'line', 'pie', 'doughnut', 'radar', 'polarArea'];
    chartTypes.forEach((type, i) => {
      const card = document.createElement('div');
      card.className = 'chart-card';

      const canvas = document.createElement('canvas');
      canvas.id = `chart${i + 1}`;
      card.appendChild(canvas);
      chartGrid.appendChild(card);

      new Chart(canvas.getContext('2d'), {
        type: type,
        data: {
          labels,
          datasets: [{
            label: 'Excel Data',
            data: values,
            backgroundColor: [
              '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26a69a', '#ef5350'
            ],
            borderColor: '#ccc',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false
        }
      });
    });

    // Auto-switch to Analyse section
    tabs.forEach(t => t.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));
    tabs[2].classList.add('active');
    contents[2].classList.add('active');
  });

  // PDF Export
  document.getElementById("downloadPdfBtn").addEventListener("click", async () => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    const chartCanvases = document.querySelectorAll(".charts-grid canvas");

    for (let i = 0; i < chartCanvases.length; i++) {
      const canvas = chartCanvases[i];
      const imgData = canvas.toDataURL("image/png", 1.0);
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 15, 20, 180, 100);
    }

    pdf.save("all_charts.pdf");
  });

  async function loadUploadHistory() {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user || !user.email) return;

    const res = await fetch(`/api/history?email=${user.email}`);
    const uploads = await res.json();

    historySection.innerHTML = '<h2>Upload History</h2>';
    if (uploads.length === 0) {
      historySection.innerHTML += `<p>No uploads found.</p>`;
      return;
    }

    uploads.forEach(upload => {
      const entry = document.createElement('div');
      entry.className = 'history-entry';
      entry.textContent = `${upload.filename} - ${new Date(upload.timestamp).toLocaleString()}`;
      historySection.appendChild(entry);
    });
  }
});
