const API_BASE_URL = 'http://localhost:3000';

export async function fetchBooths(lat?: number, lon?: number) {
    const query = lat && lon ? `?lat=${lat}&lon=${lon}` : '';
    const res = await fetch(`${API_BASE_URL}/booths${query}`);
    if (!res.ok) throw new Error('Failed to fetch booths');
    return res.json();
}

export async function fetchBoothById(id: number) {
    const res = await fetch(`${API_BASE_URL}/booths/${id}`);
    if (!res.ok) throw new Error('Failed to fetch booth');
    return res.json();
}

export async function fetchItems(boothId: number) {
    const res = await fetch(`${API_BASE_URL}/items?boothId=${boothId}`);
    if (!res.ok) throw new Error('Failed to fetch items');
    return res.json();
}

export async function loginAdmin(credentials: any) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
}

export async function createBooth(data: any, token: string) {
    const res = await fetch(`${API_BASE_URL}/booths`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // Backend might not enforce yet but good practice
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create booth');
    return res.json();
}

export async function createItem(data: any, token: string) {
    const res = await fetch(`${API_BASE_URL}/items`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create item');
    return res.json();
}

export async function updateItem(id: number, data: any, token: string) {
    const res = await fetch(`${API_BASE_URL}/items/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update item');
    return res.json();
}
