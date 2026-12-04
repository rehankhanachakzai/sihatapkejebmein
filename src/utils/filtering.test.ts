import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_DOCTORS } from '../data/doctors';
import { SPECIALTIES } from '../data/specialties';
import {
  filterDoctors,
  getFeaturedDoctors,
  isValidPakistaniPhone,
  normalizePakistaniPhone,
  validateAuthForm,
  validateBookingInput,
  validateContactForm,
  validateDoctorApplication,
} from './filtering';

test('contains all 15 medical specialties', () => {
  assert.equal(SPECIALTIES.length, 15);
  const ids = new Set(SPECIALTIES.map((s) => s.id));
  assert.equal(ids.size, 15);
  assert.ok(ids.has('cardiologist'));
  assert.ok(ids.has('endocrinologist'));
  assert.ok(ids.has('general-physician'));
});

test('contains 10 clearly labeled demonstration doctor profiles', () => {
  assert.equal(DEMO_DOCTORS.length, 10);
  for (const doc of DEMO_DOCTORS) {
    assert.equal(doc.isDemo, true);
    assert.ok(doc.city === 'quetta' || doc.city === 'chaman');
    assert.ok(doc.nameEn.includes('Demo Profile'));
    assert.ok(doc.nameUr.includes('نمائشی پروفائل'));
  }
});

test('filterDoctors filters accurately by city, specialty, and query', () => {
  const quettaDoctors = filterDoctors(DEMO_DOCTORS, SPECIALTIES, {
    query: '',
    city: 'quetta',
    specialty: 'all',
  });
  assert.ok(quettaDoctors.length > 0);
  assert.ok(quettaDoctors.every((d) => d.city === 'quetta'));

  const chamanDoctors = filterDoctors(DEMO_DOCTORS, SPECIALTIES, {
    query: '',
    city: 'chaman',
    specialty: 'all',
  });
  assert.ok(chamanDoctors.length > 0);
  assert.ok(chamanDoctors.every((d) => d.city === 'chaman'));

  const cardioQuetta = filterDoctors(DEMO_DOCTORS, SPECIALTIES, {
    query: '',
    city: 'quetta',
    specialty: 'cardiologist',
  });
  assert.equal(cardioQuetta.length, 1);
  assert.equal(cardioQuetta[0].id, 'demo-doc-01');

  const pashtoQuery = filterDoctors(DEMO_DOCTORS, SPECIALTIES, {
    query: 'pashto',
    city: 'all',
    specialty: 'all',
  });
  assert.ok(pashtoQuery.length >= 4);
});

test('getFeaturedDoctors returns up to requested count', () => {
  const featured = getFeaturedDoctors(DEMO_DOCTORS, 4);
  assert.equal(featured.length, 4);
});

test('Pakistani phone validation and normalization handle 03XX and +92 formats and reject invalid numbers', () => {
  assert.equal(isValidPakistaniPhone('03180004417'), true);
  assert.equal(isValidPakistaniPhone('0318-0004417'), true);
  assert.equal(isValidPakistaniPhone('+92 327 3802949'), true);
  assert.equal(isValidPakistaniPhone('923001234567'), true);
  assert.equal(isValidPakistaniPhone('00923331234567'), true);

  assert.equal(isValidPakistaniPhone('1234567'), false);
  assert.equal(isValidPakistaniPhone('+15551234567'), false);
  assert.equal(isValidPakistaniPhone('04123456789'), false);
  assert.equal(isValidPakistaniPhone('abc'), false);

  assert.equal(normalizePakistaniPhone('+92 318-0004417'), '03180004417');
  assert.equal(normalizePakistaniPhone('00923273802949'), '03273802949');
});

test('form validators reject empty/invalid inputs and accept valid inputs', () => {
  const badBooking = validateBookingInput({
    requesterName: '',
    contactNumber: '12',
    city: '',
    preferredSlot: '',
  });
  assert.equal(badBooking.valid, false);
  assert.ok(badBooking.errors.requesterName);
  assert.ok(badBooking.errors.contactNumber);

  const goodBooking = validateBookingInput({
    requesterName: 'Tariq Mahmood',
    contactNumber: '03180004417',
    city: 'quetta',
    preferredSlot: 'Morning (10:00 AM - 01:00 PM)',
  });
  assert.equal(goodBooking.valid, true);

  const badApp = validateDoctorApplication({
    fullName: 'A',
    specialty: '',
    city: 'lahore',
    pmdcPlaceholder: '12',
    contact: 'invalid',
  });
  assert.equal(badApp.valid, false);

  const goodApp = validateDoctorApplication({
    fullName: 'Dr. Sample Name',
    specialty: 'cardiologist',
    city: 'quetta',
    pmdcPlaceholder: 'PMDC-SAMPLE-001',
    contact: '03273802949',
  });
  assert.equal(goodApp.valid, true);

  const badContact = validateContactForm({
    name: '',
    contact: '',
    city: 'quetta',
    message: 'hi',
  });
  assert.equal(badContact.valid, false);

  const badRegister = validateAuthForm({
    mode: 'register',
    fullName: 'Ayesha Khan',
    email: 'ayesha@example.com',
    phone: '12345',
    password: 'password123',
  });
  assert.equal(badRegister.valid, false);
  assert.ok(badRegister.errors.phone);

  const goodAuth = validateAuthForm({
    mode: 'register',
    fullName: 'Ayesha Khan',
    email: 'ayesha@example.com',
    phone: '0318-0004417',
    password: 'password123',
  });
  assert.equal(goodAuth.valid, true);

  const goodLogin = validateAuthForm({
    mode: 'login',
    email: 'ayesha@example.com',
    password: 'password123',
  });
  assert.equal(goodLogin.valid, true);
});
