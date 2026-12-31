export const fields = {
  fullName: { label: 'Full name', limit: 100 },
  bio: { label: 'Professional bio', limit: 600 },
  phone: { label: 'Phone number', limit: 32 },
  location: { label: 'Location', limit: 100 },
  country: { label: 'Country', limit: 80 },
  companyName: { label: 'Company name', limit: 120 },
  industry: { label: 'Industry', limit: 80 },
  companySize: { label: 'Company size', limit: 40 },
  website: { label: 'Website URL', limit: 300 },
  description: { label: 'Company description', limit: 1200 },
};

export type Field = keyof typeof fields;
export type ClientProfile = Record<Field, string>;
export const keys = Object.keys(fields) as Field[];
export const options: Partial<Record<Field, string[]>> = {
  industry: ['Technology', 'Design', 'Education', 'Finance', 'Healthcare', 'Marketing', 'Retail', 'Manufacturing', 'Other'],
  companySize: ['Just me', '2–10', '11–50', '51–200', '201–500', '501–1,000', '1,001+'],
};

// Allowlist both incoming data and the update payload.
export function editableProfile(input: Partial<ClientProfile>): ClientProfile {
  return Object.fromEntries(keys.map(key => {
    const value = input[key];
    return [key, typeof value === 'string' ? value.trim() : ''];
  })) as ClientProfile;
}

export function validateProfile(profile: ClientProfile) {
  const errors: Partial<Record<Field, string>> = {};
  for (const key of keys) {
    const value = profile[key].trim();
    const choices = options[key];
    if (key === 'fullName' && !value) {
      errors[key] = 'Enter your full name.';
    } else if (profile[key].length > fields[key].limit) {
      errors[key] = `Use no more than ${fields[key].limit} characters.`;
    } else if (value && choices && !choices.includes(value)) {
      errors[key] = 'Select a listed option.';
    } else if (key === 'phone' && value && (!/^\+?[\d ().-]+$/.test(value)
      || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) {
      errors.phone = 'Enter 7 to 15 digits, optionally starting with +.';
    } else if (key === 'website' && value) {
      try {
        const url = new URL(value);
        if (!/^https?:\/\/[^/\s]/i.test(value) || /\s/.test(value) || url.username || url.password) {
          errors.website = 'Use an HTTP or HTTPS URL without credentials.';
        }
      } catch {
        errors.website = 'Enter a full URL such as https://example.com.';
      }
    }
  }
  return errors;
}

export function profileCompletion(profile: ClientProfile) {
  const errors = validateProfile(profile);
  const missing = keys.filter(key => !profile[key].trim() || errors[key]);
  const percentage = Math.round(100 * (keys.length - missing.length) / keys.length);
  return { missing, percentage };
}
