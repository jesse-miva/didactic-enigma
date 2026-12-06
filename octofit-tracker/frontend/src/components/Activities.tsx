import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch(() => setError('Unable to load activities'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <CapabilityCard title="Activities" description="Track student activity minutes and points." loading />;
  if (error) return <div role="alert" className="alert alert-danger">{error}</div>;
  if (activities.length === 0) return <CapabilityCard title="Activities" description="Track student activity minutes and points." emptyText="No activities recorded" />;
  return <CapabilityCard title="Activities" description="Track student activity minutes and points." content={activities.map((activity, index) =>
    <p key={index}>{activity.type}: {activity.minutes} minutes, {activity.points} points</p>
  )} />;
}
