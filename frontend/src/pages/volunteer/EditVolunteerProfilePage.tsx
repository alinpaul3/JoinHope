import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Select } from '../../components/common/Select';
import { TagInput } from '../../components/common/TagInput';
import { Textarea } from '../../components/common/Textarea';
import { useAuth } from '../../hooks/useAuth';
import { extractApiErrorMessage } from '../../services/api';
import {
  getMyVolunteerProfile,
  saveMyVolunteerProfile,
} from '../../services/volunteer.service';
import type { ParticipationType } from '../../types';

const PREFERRED_PARTICIPATION_OPTIONS = [
  { value: '', label: 'No preference' },
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export function EditVolunteerProfilePage() {
  const { user, firebaseUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [preferredParticipationType, setPreferredParticipationType] = useState<
    ParticipationType | ''
  >('');
  const [availability, setAvailability] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [relevantExperience, setRelevantExperience] = useState('');
  const [background, setBackground] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);

  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const existing = await getMyVolunteerProfile();
        if (!active) return;

        if (existing) {
          setHasExistingProfile(true);
          setFullName(existing.fullName);
          setPhone(existing.phone ?? '');
          setLocation(existing.location);
          setPreferredLocation(existing.preferredLocation ?? '');
          setPreferredParticipationType(existing.preferredParticipationType ?? '');
          setAvailability(existing.availability);
          setProfileImage(existing.profileImage ?? '');
          setRelevantExperience(existing.relevantExperience ?? '');
          setBackground(existing.background ?? '');
          setBio(existing.bio ?? '');
          setSkills(existing.skills);
          setInterests(existing.interests);
        } else if (firebaseUser?.displayName) {
          setFullName(firebaseUser.displayName);
        }
      } catch (err) {
        if (active) {
          setLoadError(
            extractApiErrorMessage(err, 'Unable to load your profile data.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [firebaseUser?.displayName]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (location.trim().length < 2) {
      next.location = 'Please enter your location (e.g., Bristol, UK).';
    }
    if (availability.trim().length < 2) {
      next.availability = 'Please describe your availability.';
    }
    if (phone.trim() && !/^[0-9+\-\s()]{7,30}$/.test(phone.trim())) {
      next.phone = 'Please enter a valid UK or international phone number.';
    }
    if (profileImage.trim()) {
      try {
        const parsed = new URL(profileImage.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
          next.profileImage = 'Image URL must start with https:// or http://.';
        }
      } catch {
        next.profileImage = 'Please enter a valid image URL.';
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    if (!validate()) return;

    setSaving(true);
    try {
      await saveMyVolunteerProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        location: location.trim(),
        preferredLocation: preferredLocation.trim(),
        preferredParticipationType,
        availability: availability.trim(),
        profileImage: profileImage.trim(),
        relevantExperience: relevantExperience.trim(),
        background: background.trim(),
        bio: bio.trim(),
        skills,
        interests,
      });
      await refreshUser();
      setHasExistingProfile(true);
      setSuccessMessage('Your volunteer profile has been saved.');
      setTimeout(() => {
        navigate('/volunteer/profile');
      }, 600);
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, 'Unable to save your volunteer profile.')
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading profile form..." />;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {hasExistingProfile
            ? 'Edit Volunteer Profile'
            : 'Create Volunteer Profile'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your personal details, skills, interests, and availability accurate for
          Hope Foundation coordinators.
        </p>
      </div>

      {loadError && <Alert variant="error">{loadError}</Alert>}
      {submitError && <Alert variant="error">{submitError}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="card-padded space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Personal Details
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Full name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Amelia Clarke"
              error={errors.fullName}
            />
            <Input
              label="Email address"
              type="email"
              value={user?.email ?? ''}
              disabled
              hint="Managed through your Firebase sign-in account."
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Phone number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +44 7700 900123"
              hint="Optional"
              error={errors.phone}
            />
            <Input
              label="Location"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Birmingham, UK"
              error={errors.location}
            />
          </div>

          <Input
            label="Profile image URL"
            type="url"
            value={profileImage}
            onChange={(e) => setProfileImage(e.target.value)}
            placeholder="https://..."
            hint="Optional direct link to a profile photo."
            error={errors.profileImage}
          />
        </div>

        <div className="card-padded space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Skills, Interests &amp; Availability
            </h2>
          </div>

          <Input
            label="Availability"
            required
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g. Weekends & Tuesday evenings (4–6 hrs/week)"
            error={errors.availability}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Preferred participation type"
              value={preferredParticipationType}
              onChange={(e) =>
                setPreferredParticipationType(
                  e.target.value as ParticipationType | ''
                )
              }
              options={PREFERRED_PARTICIPATION_OPTIONS}
              hint="Optional — used to personalise project recommendations."
            />
            <Input
              label="Preferred volunteering location"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="e.g. London, Manchester, or Remote"
              hint="Optional — defaults to your profile location when matching."
            />
          </div>

          <TagInput
            label="Skills"
            values={skills}
            onChange={setSkills}
            placeholder="e.g. Community Outreach, First Aid, Teaching"
            hint="Press Enter or comma after each skill."
          />

          <TagInput
            label="Areas of interest"
            values={interests}
            onChange={setInterests}
            placeholder="e.g. Youth Mentoring, Environment, Food Poverty"
            hint="Press Enter or comma after each area of interest."
          />
        </div>

        <div className="card-padded space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">About You</h2>
          </div>

          <Textarea
            label="Relevant volunteering or project experience"
            rows={4}
            maxLength={2000}
            value={relevantExperience}
            onChange={(e) => setRelevantExperience(e.target.value)}
            placeholder="Optional summary of past volunteering, mentoring, fundraising, or community activities."
            hint={`${relevantExperience.length}/2000 characters — used for experience relevance matching.`}
          />

          <Textarea
            label="Educational or professional background"
            rows={3}
            value={background}
            onChange={(e) => setBackground(e.target.value)}
            placeholder="Optional summary of your studies, occupation, or past volunteering."
          />

          <Textarea
            label="Short biography"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell Hope Foundation a little about why you want to volunteer."
          />
        </div>

        <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
          <Button
            variant="outline"
            onClick={() => navigate('/volunteer/profile')}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={saving}>
            {hasExistingProfile ? 'Save Changes' : 'Save Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
