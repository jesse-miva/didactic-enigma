import { CapabilityCard } from './CapabilityCard.js';
import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Workout = { title: string; reason: string };

export default function Workouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setWorkouts(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading />;
  if (error) return <div role="alert" className="alert alert-danger">{error}</div>;
  if (workouts.length === 0) return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." emptyText="No workout suggestions" />;
  return <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." content={workouts.map((workout, index) =>
    <p key={index}><strong>{workout.title}</strong>: {workout.reason}</p>
  )} />;
}
