const API_URL = 'http://localhost:3001/api';

function getHeaders() {
  const token = sessionStorage.getItem('denta_token');
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : ''
  };
}

export async function login(email, password) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Error al iniciar sesión');
  }
  const data = await res.json();
  sessionStorage.setItem('denta_token', data.token);
  sessionStorage.setItem('denta_user', JSON.stringify(data.user));
  return data.user;
}

export async function register(name, email, password, phone, treatmentId) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, phone, treatmentId })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Error al registrarse');
  }
  const data = await res.json();
  sessionStorage.setItem('denta_token', data.token);
  sessionStorage.setItem('denta_user', JSON.stringify(data.user));
  return data.user;
}

export async function getPublicTreatments() {
  const res = await fetch(`${API_URL}/public/treatments`);
  return res.json();
}

export function logout() {
  sessionStorage.removeItem('denta_token');
  sessionStorage.removeItem('denta_user');
}

export async function getPatients() {
  const res = await fetch(`${API_URL}/patients`, { headers: getHeaders() });
  return res.json();
}

export async function createPatient(patient) {
  const res = await fetch(`${API_URL}/patients`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(patient)
  });
  return res.json();
}

export async function updatePatient(id, patient) {
  const res = await fetch(`${API_URL}/patients/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(patient)
  });
  return res.json();
}

export async function deletePatient(id) {
  const res = await fetch(`${API_URL}/patients/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return res.json();
}

export async function getTreatments() {
  const res = await fetch(`${API_URL}/treatments`, { headers: getHeaders() });
  return res.json();
}

export async function createTreatment(treatment) {
  const res = await fetch(`${API_URL}/treatments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(treatment)
  });
  return res.json();
}

export async function updateTreatment(id, treatment) {
  const res = await fetch(`${API_URL}/treatments/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(treatment)
  });
  return res.json();
}

export async function deleteTreatment(id) {
  const res = await fetch(`${API_URL}/treatments/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return res.json();
}

export async function getAppointments() {
  const res = await fetch(`${API_URL}/appointments`, { headers: getHeaders() });
  return res.json();
}

export async function createAppointment(appointment) {
  const res = await fetch(`${API_URL}/appointments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(appointment)
  });
  return res.json();
}

export async function updateAppointment(id, appointment) {
  const res = await fetch(`${API_URL}/appointments/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(appointment)
  });
  return res.json();
}

export async function getClinicalRecords() {
  const res = await fetch(`${API_URL}/clinical-records`, { headers: getHeaders() });
  return res.json();
}

export async function createClinicalRecord(record) {
  const res = await fetch(`${API_URL}/clinical-records`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(record)
  });
  return res.json();
}

export async function getPayments() {
  const res = await fetch(`${API_URL}/payments`, { headers: getHeaders() });
  return res.json();
}

export async function createPayment(payment) {
  const res = await fetch(`${API_URL}/payments`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payment)
  });
  return res.json();
}

export async function getImages() {
  const res = await fetch(`${API_URL}/images`, { headers: getHeaders() });
  return res.json();
}

export async function createImage(image) {
  const res = await fetch(`${API_URL}/images`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(image)
  });
  return res.json();
}

export async function deleteImage(id) {
  const res = await fetch(`${API_URL}/images/${id}`, {
    method: 'DELETE',
    headers: getHeaders()
  });
  return res.json();
}

export async function getNotifications(patientId) {
  const res = await fetch(`${API_URL}/notifications/patient/${patientId}`, { headers: getHeaders() });
  return res.json();
}

export async function createNotification(notification) {
  const res = await fetch(`${API_URL}/notifications`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(notification)
  });
  return res.json();
}

export async function updateNotification(id, status) {
  const res = await fetch(`${API_URL}/notifications/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify({ status })
  });
  return res.json();
}
