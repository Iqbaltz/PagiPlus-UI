"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './page.module.css';
import { fetchBoothById, fetchItems } from '@/services/api';

interface Item {
    id: number;
    name: string;
    description: string;
    price: number;
    isAvailable: boolean;
}

interface Booth {
    id: number;
    name: string;
}

export default function BoothMenu() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params?.id);

    const [booth, setBooth] = useState<Booth | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            loadData();
        }
    }, [id]);

    async function loadData() {
        try {
            setLoading(true);
            const [boothData, itemsData] = await Promise.all([
                fetchBoothById(id),
                fetchItems(id)
            ]);
            setBooth(boothData);
            setItems(itemsData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    if (loading) return <div className={styles.container}>Loading menu...</div>;
    if (!booth) return <div className={styles.container}>Booth not found</div>;

    return (
        <main className={styles.container}>
            <button onClick={() => router.back()} className={styles.backButton}>
                ← Back to Booths
            </button>

            <header className={styles.header}>
                <h1 className={styles.title}>{booth.name} Menu</h1>
            </header>

            <div className={styles.menuList}>
                {items.map((item) => (
                    <div key={item.id} className={`${styles.itemCard} ${!item.isAvailable ? styles.unavailable : ''}`}>
                        <div className={styles.itemInfo}>
                            <h3>
                                {item.name}
                                {!item.isAvailable && <span className={styles.tag}>Sold Out</span>}
                            </h3>
                            {item.description && <p className={styles.description}>{item.description}</p>}
                            <div className={styles.price}>Rp {Number(item.price).toLocaleString()}</div>
                        </div>
                    </div>
                ))}
                {items.length === 0 && <p>No items available yet.</p>}
            </div>
        </main>
    );
}
