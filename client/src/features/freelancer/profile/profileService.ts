import type { FreelancerProfile, UpdateFreelancerProfileInput } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

let mockProfile: FreelancerProfile = {
  headline: 'Full-Stack React & Node.js Developer',
  bio: 'Experienced engineer building scalable TypeScript web applications, REST APIs, and clean responsive dashboards.',
  location: 'Bengaluru, India',
  skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Tailwind CSS'],
  hourlyRate: 45,
  availability: 'available',
  updatedAt: '2026-12-31T10:00:00.000Z',
};

export async function fetchFreelancerProfile(): Promise<FreelancerProfile> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { ...mockProfile, skills: [...mockProfile.skills] };
  }

  const response = await fetch(`${API_BASE_URL}/v1/freelancer/profile`, {
    credentials: 'include',
  });
  if (!response.ok) {
    throw new Error(`Failed to load profile (${response.status})`);
  }
  return response.json() as Promise<FreelancerProfile>;
}

export async function updateFreelancerProfile(
  input: UpdateFreelancerProfileInput
): Promise<FreelancerProfile> {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    mockProfile = {
      ...input,
      headline: input.headline.trim(),
      bio: input.bio.trim(),
      location: input.location.trim(),
      skills: input.skills.map((s) => s.trim()).filter(Boolean),
      updatedAt: new Date().toISOString(),
    };
    return { ...mockProfile, skills: [...mockProfile.skills] };
  }

  const response = await fetch(`${API_BASE_URL}/v1/freelancer/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `Failed to save profile (${response.status})`);
  }
  return response.json() as Promise<FreelancerProfile>;
}
