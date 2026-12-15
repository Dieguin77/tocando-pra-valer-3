export async function pedirAdmin(action, data = {}) {
  const response = await fetch(`/api/admin?action=${action}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 404) throw new Error('A administração só funciona no site da Vercel.');
    throw new Error(result.error || 'Falha na comunicação com a administração.');
  }
  return result;
}
