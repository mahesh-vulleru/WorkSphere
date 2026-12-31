import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, Save, X } from 'lucide-react';
import { ProfileCompletenessCard } from '../../features/freelancer/profile/ProfileCompletenessCard';
import {
  fetchFreelancerProfile,
  updateFreelancerProfile,
} from '../../features/freelancer/profile/profileService';
import type {
  AvailabilityStatus,
  FreelancerProfileErrors,
  UpdateFreelancerProfileInput,
} from '../../features/freelancer/profile/types';
import { validateFreelancerProfile } from '../../features/freelancer/profile/validation';

const EMPTY_FORM: UpdateFreelancerProfileInput = {
  headline: '',
  bio: '',
  location: '',
  skills: [],
  hourlyRate: 0,
  availability: 'available',
};

export function FreelancerProfilePage() {
  const [form, setForm] = useState<UpdateFreelancerProfileInput>(EMPTY_FORM);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState<FreelancerProfileErrors>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const profile = await fetchFreelancerProfile();
      setForm({
        headline: profile.headline,
        bio: profile.bio,
        location: profile.location,
        skills: profile.skills,
        hourlyRate: profile.hourlyRate,
        availability: profile.availability,
      });
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load profile.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (form.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkillInput('');
      return;
    }
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setErrors((prev) => ({ ...prev, skills: undefined }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    const validationErrors = validateFreelancerProfile(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await updateFreelancerProfile(form);
      setSaveMessage('Profile updated successfully.');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-8">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile &amp; Skills</h1>
        <p className="mt-1 text-sm text-slate-500">
          Keep your headline, bio, skills, rate, and availability up to date.
        </p>
      </header>

      {loadError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {loadError}
        </div>
      )}

      {saveMessage && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {saveMessage}
        </div>
      )}

      <ProfileCompletenessCard profile={form} />

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="headline" className="block text-sm font-medium text-slate-700">
            Headline
          </label>
          <input
            id="headline"
            type="text"
            value={form.headline}
            onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            placeholder="e.g. Full-Stack React & Node.js Developer"
          />
          {errors.headline && <p className="mt-1 text-xs text-rose-600">{errors.headline}</p>}
        </div>

        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-slate-700">
            Bio
          </label>
          <textarea
            id="bio"
            rows={4}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            placeholder="Describe your experience and strengths..."
          />
          {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-slate-700">
              Location
            </label>
            <input
              id="location"
              type="text"
              value={form.location}
              onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {errors.location && <p className="mt-1 text-xs text-rose-600">{errors.location}</p>}
          </div>

          <div>
            <label htmlFor="hourlyRate" className="block text-sm font-medium text-slate-700">
              Hourly Rate (USD)
            </label>
            <input
              id="hourlyRate"
              type="number"
              min={1}
              max={1000}
              value={form.hourlyRate || ''}
              onChange={(e) =>
                setForm((p) => ({ ...p, hourlyRate: Number(e.target.value) || 0 }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {errors.hourlyRate && <p className="mt-1 text-xs text-rose-600">{errors.hourlyRate}</p>}
          </div>

          <div>
            <label htmlFor="availability" className="block text-sm font-medium text-slate-700">
              Availability
            </label>
            <select
              id="availability"
              value={form.availability}
              onChange={(e) =>
                setForm((p) => ({ ...p, availability: e.target.value as AvailabilityStatus }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="available">Available</option>
              <option value="busy">Busy</option>
              <option value="unavailable">Unavailable</option>
            </select>
            {errors.availability && (
              <p className="mt-1 text-xs text-rose-600">{errors.availability}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="skillInput" className="block text-sm font-medium text-slate-700">
            Skills
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="skillInput"
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              placeholder="Add a skill and press Enter"
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          {errors.skills && <p className="mt-1 text-xs text-rose-600">{errors.skills}</p>}

          <div className="mt-3 flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="text-indigo-500 hover:text-indigo-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </section>
  );
}
