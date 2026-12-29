import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { extractApiErrorMessage } from '../../services/api';
import { fetchAdminVolunteers } from '../../services/admin.service';
import type { AdminVolunteerRecord } from '../../types';

export function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState<AdminVolunteerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchAdminVolunteers();
        if (active) setVolunteers(result);
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load volunteers.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading registered volunteers..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Volunteer Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Overview of registered Hope Foundation volunteer accounts and profile completion.
        </p>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {volunteers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No volunteers registered yet"
          description="Registered volunteer accounts will appear here once individuals sign up on JoinHope."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Volunteer</th>
                  <th className="px-5 py-3.5">Profile</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Skills</th>
                  <th className="px-5 py-3.5">Availability</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {volunteers.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">
                        {v.profile?.fullName || 'Name not added'}
                      </p>
                      <p className="text-xs text-slate-500">{v.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={v.profileCompleted ? 'emerald' : 'amber'}>
                        {v.profileCompleted ? 'Completed' : 'Incomplete'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {v.profile?.location || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      {v.profile && v.profile.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {v.profile.skills.slice(0, 3).map((skill) => (
                            <Badge key={skill} tone="teal">
                              {skill}
                            </Badge>
                          ))}
                          {v.profile.skills.length > 3 && (
                            <Badge tone="slate">
                              +{v.profile.skills.length - 3}
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {v.profile?.availability || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500">
                      {new Date(v.createdAt).toLocaleDateString('en-GB')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
