"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { fetchBooths, fetchItems, createBooth, createItem, updateItem } from '@/services/api';

interface Booth {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    address?: string;
}

interface Item {
    id: number;
    name: string;
    price: number;
    isAvailable: boolean;
    description?: string;
}

export default function Dashboard() {
    const router = useRouter();
    const [booths, setBooths] = useState<Booth[]>([]);
    const [selectedBooth, setSelectedBooth] = useState<Booth | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [token, setToken] = useState<string | null>(null);

    // Form states
    const [newBooth, setNewBooth] = useState({ name: '', latitude: '', longitude: '', address: '' });
    const [newItem, setNewItem] = useState({ name: '', price: '', description: '' });

    useEffect(() => {
        const t = localStorage.getItem('admin_token');
        if (!t) {
            router.push('/admin');
            return;
        }
        setToken(t);
        loadBooths();
    }, []);

    useEffect(() => {
        if (selectedBooth) {
            loadItems(selectedBooth.id);
        }
    }, [selectedBooth]);

    async function loadBooths() {
        try {
            const data = await fetchBooths();
            setBooths(data);
        } catch (e) {
            console.error(e);
        }
    }

    async function loadItems(boothId: number) {
        try {
            const data = await fetchItems(boothId);
            setItems(data);
        } catch (e) {
            console.error(e);
        }
    }

    async function handleCreateBooth(e: React.FormEvent) {
        e.preventDefault();
        if (!token) return;
        try {
            await createBooth({
                name: newBooth.name,
                latitude: parseFloat(newBooth.latitude),
                longitude: parseFloat(newBooth.longitude),
                address: newBooth.address
            }, token);
            setNewBooth({ name: '', latitude: '', longitude: '', address: '' });
            loadBooths();
        } catch (err) {
            alert('Failed to create booth');
        }
    }

    async function handleCreateItem(e: React.FormEvent) {
        e.preventDefault();
        if (!token || !selectedBooth) return;
        try {
            await createItem({
                name: newItem.name,
                price: parseFloat(newItem.price),
                description: newItem.description,
                boothId: selectedBooth.id,
                isAvailable: true
            }, token);
            setNewItem({ name: '', price: '', description: '' });
            loadItems(selectedBooth.id);
        } catch (err) {
            alert('Failed to create item');
        }
    }

    async function toggleStock(item: Item) {
        if (!token) return;
        try {
            await updateItem(item.id, { isAvailable: !item.isAvailable }, token);
            setItems(items.map(i => i.id === item.id ? { ...i, isAvailable: !i.isAvailable } : i));
        } catch (err) {
            alert('Failed to update stock');
        }
    }

    if (!token) return null;

    return (
        <div className={styles.dashboard}>
            <aside className={styles.sidebar}>
                <h2 className={styles.sectionTitle}>Booths</h2>
                <div className={styles.boothList}>
                    {booths.map(b => (
                        <div
                            key={b.id}
                            className={`${styles.boothItem} ${selectedBooth?.id === b.id ? styles.activeBooth : ''}`}
                            onClick={() => setSelectedBooth(b)}
                        >
                            <strong>{b.name}</strong>
                            <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>{b.address || 'No address'}</div>
                        </div>
                    ))}
                </div>

                <form className={styles.form} onSubmit={handleCreateBooth}>
                    <h3>Add New Booth</h3>
                    <input className={styles.input} placeholder="Name" value={newBooth.name} onChange={e => setNewBooth({ ...newBooth, name: e.target.value })} required />
                    <input className={styles.input} placeholder="Latitude" type="number" step="any" value={newBooth.latitude} onChange={e => setNewBooth({ ...newBooth, latitude: e.target.value })} required />
                    <input className={styles.input} placeholder="Longitude" type="number" step="any" value={newBooth.longitude} onChange={e => setNewBooth({ ...newBooth, longitude: e.target.value })} required />
                    <input className={styles.input} placeholder="Address" value={newBooth.address} onChange={e => setNewBooth({ ...newBooth, address: e.target.value })} />
                    <button className={styles.btn} type="submit">Create Booth</button>
                </form>
            </aside>

            <main className={styles.main}>
                {selectedBooth ? (
                    <>
                        <h2 className={styles.sectionTitle}>Inventory: {selectedBooth.name}</h2>

                        <form className={styles.form} style={{ flexDirection: 'row', flexWrap: 'wrap' }} onSubmit={handleCreateItem}>
                            <input className={styles.input} placeholder="Item Name" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} required style={{ flex: 1 }} />
                            <input className={styles.input} placeholder="Price" type="number" value={newItem.price} onChange={e => setNewItem({ ...newItem, price: e.target.value })} required style={{ width: '100px' }} />
                            <input className={styles.input} placeholder="Description" value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} style={{ flex: 1 }} />
                            <button className={styles.btn} type="submit">Add Item</button>
                        </form>

                        <div className={styles.itemList}>
                            {items.map(item => (
                                <div key={item.id} className={styles.itemRow}>
                                    <div>
                                        <strong>{item.name}</strong>
                                        <div style={{ color: '#666', fontSize: '0.9rem' }}>Rp {item.price.toLocaleString()}</div>
                                    </div>
                                    <div
                                        className={`${styles.stockStatus} ${item.isAvailable ? styles.inStock : styles.outOfStock}`}
                                        onClick={() => toggleStock(item)}
                                    >
                                        {item.isAvailable ? 'In Stock' : 'Sold Out'}
                                    </div>
                                </div>
                            ))}
                            {items.length === 0 && <p style={{ color: '#888', textAlign: 'center', marginTop: '2rem' }}>No items in this booth.</p>}
                        </div>
                    </>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#888' }}>
                        Select a booth to manage inventory
                    </div>
                )}
            </main>
        </div>
    );
}
