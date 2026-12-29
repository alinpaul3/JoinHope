import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CalendarClock,
  Edit3,
  Mail,
  MapPin,
  Phone,
  UserCircle2,
} from 'lucide-react';
import { Alert } from '../../components/common/Alert';
import { Badge, ParticipationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { extractApiErrorMessage } from '../../services/api';
import { getMyVolunteerProfile } from '../../services/volunteer.service';
import type { VolunteerProfile } from '../../types';

export function VolunteerProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<VolunteerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getMyVolunteerProfile();
        if (active) setProfile(data);
      } catch (err) {
        if (active) {
          setError(extractApiErrorMessage(err, 'Unable to load your profile.'));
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
    return <LoadingSpinner label="Loading your volunteer profile..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Volunteer Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Your personal volunteering information stored securely with Hope Foundation.
          </p>
        </div>
        <Link to="/volunteer/profile/edit">
          <Button>
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            {profile ? 'Edit Profile' : 'Create Profile'}
          </Button>
        </Link>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      {!profile ? (
        <EmptyState
          icon={UserCircle2}
          title="No volunteer profile created yet"
          description="Create your profile to record your location, skills, areas of interest, availability, and short biography."
          action={
            <Link to="/volunteer/profile/edit">
              <Button>Create Profile</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Identity summary card */}
          <div className="card-padded flex flex-col items-center text-center lg:items-start lg:text-left">
            {profile.profileImage ? (
              <img
                src={profile.profileImage}
                alt={profile.fullName}
                className="h-24 w-24 rounded-2xl object-cover ring-1 ring-slate-200"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-hope-50 text-hope-700">
                <UserCircle2 className="h-12 w-12" aria-hidden="true" />
              </div>
            )}

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {profile.fullName}
            </h2>
            <div className="mt-1.5 flex items-center gap-2">
              <Badge tone="teal">Volunteer</Badge>
              {user?.emailVerified && <Badge tone="emerald">Email Verified</Badge>}
            </div>

            <dl className="mt-6 w-full space-y-3 border-t border-slate-100 pt-5 text-left text-sm">
              <div className="flex items-start gap-2.5 text-slate-600">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dd className="break-all">{profile.email}</dd>
              </div>
              {profile.phone && (
                <div className="flex items-start gap-2.5 text-slate-600">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <dd>{profile.phone}</dd>
                </div>
              )}
              <div className="flex items-start gap-2.5 text-slate-600">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dd>{profile.location}</dd>
              </div>
              {profile.preferredLocation && (
                <div className="flex items-start gap-2.5 text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-hope-600" aria-hidden="true" />
                  <dd>Preferred: {profile.preferredLocation}</dd>
                </div>
              )}
              {profile.preferredParticipationType && (
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="text-xs text-slate-500">Preferred format:</span>
                  <ParticipationBadge type={profile.preferredParticipationType} />
                </div>
              )}
              <div className="flex items-start gap-2.5 text-slate-600">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <dd>{profile.availability}</dd>
              </div>
            </dl>

            <p className="mt-6 text-xs text-slate-400">
              Updated {new Date(profile.updatedAt).toLocaleString('en-GB')}
            </p>
          </div>

          {/* Details column */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card-padded space-y-4">
              <h3 className="text-base font-semibold text-slate-900">Biography</h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {profile.bio || 'No biography provided yet.'}
              </p>
            </div>

            <div className="card-padded space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-hope-700" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900">
                  Relevant Experience
                </h3>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {profile.relevantExperience ||
                  'No relevant volunteering or project experience added yet.'}
              </p>
            </div>

            <div className="card-padded space-y-4">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-hope-700" aria-hidden="true" />
                <h3 className="text-base font-semibold text-slate-900">
                  Educational or Professional Background
                </h3>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {profile.background || 'No background information provided yet.'}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="card-padded">
                <h3 className="text-base font-semibold text-slate-900">Skills</h3>
                {profile.skills.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.skills.map((skill) => (
                      <Badge key={skill} tone="teal">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No skills added yet.</p>
                )}
              </div>

              <div className="card-padded">
                <h3 className="text-base font-semibold text-slate-900">
                  Areas of Interest
                </h3>
                {profile.interests.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.interests.map((interest) => (
                      <Badge key={interest} tone="amber">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    No areas of interest added yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
