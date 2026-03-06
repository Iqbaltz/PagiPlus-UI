"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';
import { useLocation } from '@/hooks/useLocation';
import { fetchBooths } from '@/services/api';

interface Booth {
  id: number;
  name: string;
  distance?: number;
}

export default function Home() {
  const { location, error: locationError } = useLocation();
  const [booths, setBooths] = useState<Booth[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If we have location, fetch sorted booths
    // If location fails or is pending, we might just fetch all (backend handles missing lat/lon by returning unsorted or default)
    // But for "Estimate closest", we really want location.

    // We'll try to fetch as soon as we have location, or if location errors out, fetch anyway (unsorted).
    if (location) {
      loadBooths(location.lat, location.lon);
    } else if (locationError) {
      loadBooths(); // Fetch without location
    }
    // If still waiting for location, we can wait a bit or show "Locating..."
    // Let's set a timeout to stop waiting for location? No, keep it simple.
  }, [location, locationError]);

  // Initial fetch if location takes too long? 
  // Better UX: Show "Locating..." then list.

  async function loadBooths(lat?: number, lon?: number) {
    try {
      setLoading(true);
      const data = await fetchBooths(lat, lon);
      setBooths(data);
    } catch (err) {
      setError('Failed to load booths');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>MorningEat</h1>
        <p className={styles.subtitle}>Find your breakfast nearby</p>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      {!location && !locationError && !error && (
        <div className={styles.loading}>
          <p>📍 Locating you...</p>
        </div>
      )}

      <div className={styles.boothList}>
        {booths.map((booth) => (
          <Link href={`/booth/${booth.id}`} key={booth.id} className={styles.card}>
            <div className={styles.boothInfo}>
              <h2>{booth.name}</h2>
              {booth.distance && (
                <span className={styles.distance}>
                  {booth.distance < 1
                    ? `${(booth.distance * 1000).toFixed(0)}m away`
                    : `${booth.distance.toFixed(1)}km away`}
                </span>
              )}
            </div>
            <button className={styles.viewButton}>View Menu</button>
          </Link>
        ))}
        {booths.length === 0 && !loading && (
          <div className={styles.loading}>No booths found nearby.</div>
        )}
      </div>
    </main>
  );
}
