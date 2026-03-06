// Profile data management using localStorage

export interface UserProfile {
  name: string;
  imageUrl: string | null;
  email: string;
  phone: string;
  website: string;
  location: string;
}

const PROFILE_KEY = 'user-profile';

export const getProfile = (): UserProfile => {
  if (typeof window === 'undefined') {
    return { 
      name: 'Saanndec5ty', 
      imageUrl: null,
      email: 'user@example.com',
      phone: '+62 812 3456 7890',
      website: 'yourwebsite.com',
      location: 'Indonesia'
    };
  }
  const stored = localStorage.getItem(PROFILE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return { 
        name: 'Saanndec5ty', 
        imageUrl: null,
        email: 'user@example.com',
        phone: '+62 812 3456 7890',
        website: 'yourwebsite.com',
        location: 'Indonesia'
      };
    }
  }
  return { 
    name: 'Saanndec5ty', 
    imageUrl: null,
    email: 'user@example.com',
    phone: '+62 812 3456 7890',
    website: 'yourwebsite.com',
    location: 'Indonesia'
  };
};

export const saveProfile = (profile: UserProfile): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
};

