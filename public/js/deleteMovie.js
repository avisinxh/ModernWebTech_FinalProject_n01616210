document.addEventListener('click', (e) => {
  if (!e.target.matches('.delete-movie')) return;
  if (!confirm('Delete this movie?')) return;
  const id = e.target.dataset.id;
  fetch(`/movies/${id}/delete`, { method: 'POST', headers: { 'Content-Type': 'application/json' } })
    .then(r => r.json())
    .then(j => {
      if (j.success) {
        alert('Succesfully Deleted');
        window.location = '/';
      }
      else alert(j.error || 'Delete failed');
    })
    .catch(() => alert('Delete failed'));
});
