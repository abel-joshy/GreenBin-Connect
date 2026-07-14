const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';


export const login = async (email, password) => {
axios.post("http://localhost:5000/api/login", data);


const res = await fetch(`${API_BASE}/auth/login`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ email, password })
});
return res.json();
};


const authHeaders = () => {
const token = localStorage.getItem('token');
return token ? { Authorization: `Bearer ${token}` } : {};
};


export const fetchPickups = async () => {
const res = await fetch(`${API_BASE}/pickups`, { headers: { ...authHeaders(), 'Content-Type': 'application/json' } });
return res.json();
};


export const updatePickupStatus = async (id, status) => {
const res = await fetch(`${API_BASE}/pickups/${id}/status`) 
}