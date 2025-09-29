document.addEventListener('DOMContentLoaded', async () => {
  const userList = document.getElementById('user-list');

  try {
    const res = await fetch('/api/admin/users');
    const users = await res.json();

    users.forEach(user => {
      const div = document.createElement('div');
      div.className = 'history-entry';
      div.innerHTML = `
        <strong>${user.name}</strong> (${user.email}) 
        <br>Status: ${user.isBlocked ? 'Blocked' : 'Active'} | Role: ${user.isAdmin ? 'Admin' : 'User'}
        <br>
        <button onclick="blockUser('${user.email}', ${!user.isBlocked})">${user.isBlocked ? 'Unblock' : 'Block'}</button>
        <button onclick="deleteUser('${user.email}')">Delete</button>
        ${!user.isAdmin ? `<button onclick="promoteUser('${user.email}')">Promote to Admin</button>` : ''}
      `;
      userList.appendChild(div);
    });
  } catch (err) {
    alert('Failed to fetch user list');
  }
});

async function blockUser(email, block) {
  const res = await fetch('/api/admin/block', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, block })
  });
  location.reload();
}

async function deleteUser(email) {
  const res = await fetch('/api/admin/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  location.reload();
}

async function promoteUser(email) {
  const res = await fetch('/api/admin/promote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  location.reload();
}
