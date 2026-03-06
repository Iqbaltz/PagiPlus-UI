"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAdmin } from '@/services/api';
import styles from '../page.module.css'; // Reuse container styles

export default function AdminLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        try {
            const data = await loginAdmin({ username, password });
            // Store token (in a real app used httpOnly cookies or secure storage)
            localStorage.setItem('admin_token', 'fake-token');
            router.push('/admin/dashboard');
        } catch (err) {
            setError('Invalid credentials');
        }
    }

    return (
        <div className={styles.container}>
            <div style={{ maxWidth: '400px', margin: '4rem auto', textAlign: 'center' }}>
                <h1 className={styles.title}>Admin Login</h1>
                <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                    {error && <p style={{ color: 'red' }}>{error}</p>}
                    <button type="submit" className={styles.viewButton} style={{ marginTop: '1rem' }}>
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
}
