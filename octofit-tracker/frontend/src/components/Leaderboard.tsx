import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setRankings(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <CapabilityCard title="Leaderboard" description="Compare team point totals." loading />;
  if (error) return <div role="alert" className="alert alert-danger">{error}</div>;
  if (rankings.length === 0) return <CapabilityCard title="Leaderboard" description="Compare team point totals." emptyText="No leaderboard scores" />;
  return <CapabilityCard title="Leaderboard" description="Compare team point totals." content={rankings.map((entry) =>
    <p key={entry.rank}>{entry.rank}. {entry.teamName}: {entry.totalPoints}</p>
  )} />;
}
