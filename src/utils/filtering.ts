import {
  CityFilter,
  CityRecord,
  DoctorProfile,
  DoctorSearchCriteria,
  Language,
  SpecialtyId,
  SpecialtyItem,
  ValidationResult,
} from '../types/healthcare';

export function getSpecialtyById(
  specialties: SpecialtyItem[],
  id: SpecialtyId
): SpecialtyItem | undefined {
  return specialties.find((s) => s.id === id);
}

export function formatCityName(
  city: string,
  lang: Language,
  cities?: Pick<CityRecord, 'id' | 'nameEn' | 'nameUr'>[]
): string {
  const matched = cities?.find((c) => c.id === city);
  if (matched) {
    return lang === 'ur' ? matched.nameUr : matched.nameEn;
  }
  if (lang === 'ur') {
    if (city === 'quetta') return 'کوئٹہ';
    if (city === 'chaman') return 'چمن';
    return city;
  }
  if (city === 'quetta') return 'Quetta';
  if (city === 'chaman') return 'Chaman';
  return city
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function filterDoctors(
  doctors: DoctorProfile[],
  specialties: SpecialtyItem[],
  criteria: DoctorSearchCriteria,
  cities?: Pick<CityRecord, 'id' | 'nameEn' | 'nameUr'>[]
): DoctorProfile[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return doctors.filter((doc) => {
    if (doc.isActive === false) {
      return false;
    }

    if (criteria.city !== 'all' && doc.city !== criteria.city) {
      return false;
    }

    if (criteria.specialty !== 'all' && doc.specialtyId !== criteria.specialty) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const spec = getSpecialtyById(specialties, doc.specialtyId);
    const searchableFields = [
      doc.nameEn,
      doc.nameUr,
      doc.city,
      formatCityName(doc.city, 'en', cities),
      formatCityName(doc.city, 'ur', cities),
      doc.demoCode,
      doc.qualificationPlaceholder,
      spec?.nameEn ?? '',
      spec?.nameUr ?? '',
      ...doc.languagesEn,
      ...doc.languagesUr,
    ]
      .join(' ')
      .toLowerCase();

    return searchableFields.includes(normalizedQuery);
  });
}

export function getFeaturedDoctors(doctors: DoctorProfile[], limit = 4): DoctorProfile[] {
  const featured = doctors.filter((d) => d.isFeatured && d.isActive !== false);
  return featured.slice(0, limit);
}

export function normalizePakistaniPhone(value: string): string {
  const compact = value.trim().replace(/[\s\-().]+/g, '');
  if (!compact) return '';
  if (/^\+923\d{9}$/.test(compact)) {
    return `0${compact.slice(3)}`;
  }
  if (/^00923\d{9}$/.test(compact)) {
    return `0${compact.slice(4)}`;
  }
  if (/^923\d{9}$/.test(compact)) {
    return `0${compact.slice(2)}`;
  }
  return compact;
}

export function isValidPakistaniPhone(value: string): boolean {
  const compact = value.trim().replace(/[\s\-().]+/g, '');
  if (!compact) return false;
  return /^(?:\+92|0092|92|0)3\d{9}$/.test(compact);
}

export function isValidEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPakistaniPhoneOrEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return isValidEmailAddress(trimmed) || isValidPakistaniPhone(trimmed);
}

export function validateBookingInput(input: {
  requesterName: string;
  contactNumber: string;
  city: string;
  preferredSlot: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.requesterName.trim().length < 2) {
    errors.requesterName = 'requiredName';
  }
  if (!isValidPakistaniPhoneOrEmail(input.contactNumber)) {
    errors.contactNumber = 'invalidContact';
  }
  if (!input.city) {
    errors.city = 'requiredCity';
  }
  if (!input.preferredSlot) {
    errors.preferredSlot = 'requiredSlot';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateDoctorApplication(input: {
  fullName: string;
  specialty: string;
  city: string;
  pmdcPlaceholder: string;
  contact: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 3) {
    errors.fullName = 'requiredName';
  }
  if (!input.specialty) {
    errors.specialty = 'requiredSpecialty';
  }
  if (input.city !== 'quetta' && input.city !== 'chaman') {
    errors.city = 'requiredCity';
  }
  if (input.pmdcPlaceholder.trim().length < 4) {
    errors.pmdcPlaceholder = 'requiredLicense';
  }
  if (!isValidPakistaniPhoneOrEmail(input.contact)) {
    errors.contact = 'invalidContact';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactForm(input: {
  name: string;
  contact: string;
  city: CityFilter;
  message: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'requiredName';
  }
  if (!isValidPakistaniPhoneOrEmail(input.contact)) {
    errors.contact = 'invalidContact';
  }
  if (input.message.trim().length < 10) {
    errors.message = 'requiredMessage';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAuthForm(input: {
  mode: 'login' | 'register';
  fullName?: string;
  email: string;
  phone?: string;
  password: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.mode === 'register' && (!input.fullName || input.fullName.trim().length < 3)) {
    errors.fullName = 'requiredName';
  }
  if (!isValidEmailAddress(input.email)) {
    errors.email = 'invalidEmail';
  }
  if (input.mode === 'register' && !isValidPakistaniPhone(input.phone ?? '')) {
    errors.phone = 'invalidPakistaniPhone';
  }
  if (input.password.length < 6) {
    errors.password = 'shortPassword';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
