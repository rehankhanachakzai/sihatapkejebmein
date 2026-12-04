import { Language } from '../types/healthcare';

export interface TranslationBundle {
  brandName: string;
  tagline: string;
  langSwitchLabel: string;
  nav: {
    home: string;
    findDoctor: string;
    specialties: string;
    howItWorks: string;
    joinDoctor: string;
    about: string;
    contact: string;
    login: string;
    dashboard: string;
    doctorDashboard: string;
  };
  prototypeBanner: string;
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    ctaFind: string;
    ctaBook: string;
    ctaJoin: string;
    searchPlaceholder: string;
    cityLabel: string;
    allCities: string;
    quetta: string;
    chaman: string;
    specialtyLabel: string;
    allSpecialties: string;
    searchButton: string;
    coverageNote: string;
  };
  home: {
    howTitle: string;
    howSubtitle: string;
    steps: { num: string; title: string; desc: string }[];
    specialtiesTitle: string;
    specialtiesSubtitle: string;
    viewAllSpecialties: string;
    featuredTitle: string;
    featuredSubtitle: string;
    featuredDisclaimer: string;
    viewAllDoctors: string;
    whyTitle: string;
    whySubtitle: string;
    whyPoints: { title: string; desc: string }[];
    contactBannerTitle: string;
    contactBannerDesc: string;
    goToContact: string;
  };
  doctorCard: {
    demoBadge: string;
    verifiedBadge: string;
    photoPlaceholder: string;
    verifiedPhotoLabel: string;
    cityLabel: string;
    feeLabel: string;
    experienceLabel: string;
    viewProfile: string;
    saveProfile: string;
    savedProfile: string;
    pkr: string;
  };
  findDoctor: {
    title: string;
    subtitle: string;
    demoNoticeTitle: string;
    demoNoticeBody: string;
    filterAllCities: string;
    searchInputLabel: string;
    searchInputPlaceholder: string;
    specialtyFilterLabel: string;
    resultsCount: string;
    emptyTitle: string;
    emptyBody: string;
    resetFilters: string;
  };
  profileModal: {
    demoNotice: string;
    verifiedNotice: string;
    qualificationLabel: string;
    languagesLabel: string;
    availabilityLabel: string;
    feeLabel: string;
    experienceLabel: string;
    cityLabel: string;
    bookRequestBtn: string;
    closeBtn: string;
  };
  bookingModal: {
    title: string;
    prototypeNotice: string;
    doctorLabel: string;
    generalInquiryDoctor: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    cityLabel: string;
    dateLabel: string;
    slotLabel: string;
    timeLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    slots: string[];
    noMedicalDataNote: string;
    videoConsultationNotice: string;
    demoProfileBookingNote: string;
    submitBtn: string;
    submitDashboardBtn: string;
    cancelBtn: string;
    successTitle: string;
    successBody: string;
    savedSuccessBody: string;
    roomAssignedLabel: string;
    viewDashboardBtn: string;
    doneBtn: string;
    deactivatedNotice: string;
  };
  specialtiesPage: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    browseDoctors: string;
    countLabel: string;
  };
  howItWorksPage: {
    title: string;
    subtitle: string;
    patientHeading: string;
    doctorHeading: string;
    patientSteps: { num: string; title: string; desc: string }[];
    doctorSteps: { num: string; title: string; desc: string }[];
    roadmapTitle: string;
    roadmapBody: string;
  };
  joinDoctorPage: {
    title: string;
    subtitle: string;
    benefitsTitle: string;
    benefits: { title: string; desc: string }[];
    formTitle: string;
    formSubtitle: string;
    signInGateTitle: string;
    signInGateBody: string;
    signInBtn: string;
    fullName: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    specialty: string;
    selectSpecialty: string;
    city: string;
    qualificationsLabel: string;
    qualificationsPlaceholder: string;
    universityLabel: string;
    universityPlaceholder: string;
    graduationYearLabel: string;
    graduationYearPlaceholder: string;
    licenseLabel: string;
    licensePlaceholder: string;
    experienceLabel: string;
    experiencePlaceholder: string;
    documentsLabel: string;
    documentsHelp: string;
    addDocBtn: string;
    docTypes: {
      cnic: string;
      degree: string;
      pmdc: string;
      other: string;
    };
    docNotePlaceholder: string;
    removeDoc: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successBody: string;
    submitAnother: string;
    myAppsTitle: string;
    statusLabels: {
      PENDING: string;
      APPROVED: string;
      REJECTED: string;
    };
    rejectionReasonLabel: string;
    deactivatedTitle: string;
    deactivatedBody: string;
  };
  aboutPage: {
    title: string;
    subtitle: string;
    missionTitle: string;
    missionBody1: string;
    missionBody2: string;
    citiesTitle: string;
    quettaTitle: string;
    quettaDesc: string;
    chamanTitle: string;
    chamanDesc: string;
    teamTitle: string;
    teamSubtitle: string;
    stageNoticeTitle: string;
    stageNoticeBody: string;
  };
  contactPage: {
    title: string;
    subtitle: string;
    directTitle: string;
    directSubtitle: string;
    rehanRole: string;
    haiderRole: string;
    regionalTitle: string;
    regionalBody: string;
    formTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    cityLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitBtn: string;
    successTitle: string;
    successBody: string;
  };
  authPage: {
    title: string;
    subtitle: string;
    prototypeNotice: string;
    googleSignInBtn: string;
    googleSubtitle: string;
    signedInHeading: string;
    goToDashboard: string;
    signOutBtn: string;
    loginTab: string;
    registerTab: string;
    patientRole: string;
    doctorRole: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitLogin: string;
    submittingLogin: string;
    submitRegister: string;
    submittingRegister: string;
    doctorRegistrationHint: string;
    goToJoinDoctor: string;
    successTitle: string;
    successBodyLogin: string;
    successBodyRegister: string;
    resetAuth: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    securityNote: string;
    gateTitle: string;
    gateBody: string;
    gateSignInBtn: string;
    emailSignInLinkBtn: string;
    signingIn: string;
    welcomePrefix: string;
    preferredCityLabel: string;
    phoneLabel: string;
    phonePlaceholder: string;
    savePhoneBtn: string;
    savingPhoneBtn: string;
    phoneSavedNotice: string;
    deactivatedTitle: string;
    deactivatedBody: string;
    signOut: string;
    loadingText: string;
    stats: {
      upcomingLabel: string;
      historyLabel: string;
      savedLabel: string;
    };
    tabs: {
      all: string;
      upcoming: string;
      history: string;
      saved: string;
    };
    upcomingTitle: string;
    upcomingEmptyTitle: string;
    upcomingEmptyBody: string;
    scheduleNewBtn: string;
    createSampleSessionBtn: string;
    historyTitle: string;
    historyEmptyTitle: string;
    historyEmptyBody: string;
    savedTitle: string;
    savedEmptyTitle: string;
    savedEmptyBody: string;
    browseDoctorsBtn: string;
    actions: {
      markCompleted: string;
      cancelSession: string;
      markMissed: string;
      reschedule: string;
      saveChanges: string;
      cancelEdit: string;
      viewProfile: string;
      bookSession: string;
      removeSaved: string;
      joinConsultation: string;
    };
    statusLabels: {
      upcoming: string;
      completed: string;
      cancelled: string;
      missed: string;
    };
    consultationLabels: {
      sectionTitle: string;
      statusTitle: string;
      meetingStatusTitle: string;
      roomLabel: string;
      timeRangeLabel: string;
      confirmed: string;
      pending: string;
      lateArrival: string;
      tooEarly: string;
      inProgress: string;
      missed: string;
      cancelled: string;
      completed: string;
      meetingNotStarted: string;
      waitingForDoctor: string;
      waitingForPatient: string;
      meetingInProgress: string;
      meetingEnded: string;
      windowOpensNotice: string;
      demoDoctorNotice: string;
      noRecordingNotice: string;
    };
    dateLabel: string;
    slotLabel: string;
    feeLabel: string;
    notesLabel: string;
    demoTag: string;
  };
  doctorDashboard: {
    title: string;
    subtitle: string;
    gateTitle: string;
    gateBody: string;
    applyBtn: string;
    patientPortalBtn: string;
    verifiedBannerTitle: string;
    stats: {
      upcomingLabel: string;
      completedLabel: string;
      missedCancelledLabel: string;
    };
    upcomingTitle: string;
    historyTitle: string;
    emptyUpcoming: string;
    emptyHistory: string;
    patientLabel: string;
    contactLabel: string;
    joinBtn: string;
    endCompleteBtn: string;
    markMissedBtn: string;
    cancelBtn: string;
  };
  consultationRoom: {
    title: string;
    backToDashboard: string;
    backToDoctorDashboard: string;
    authorizingTitle: string;
    authorizingBody: string;
    accessDeniedTitle: string;
    waitingTitle: string;
    waitingForDoctorDesc: string;
    waitingForPatientDesc: string;
    liveJoinedNotice: string;
    noRecordingBadge: string;
    securityHmacNotice: string;
    securityJaasNotice: string;
    dateLabel: string;
    timeLabel: string;
    doctorLabel: string;
    patientLabel: string;
    consultationStatusLabel: string;
    meetingStatusLabel: string;
    leaveCallBtn: string;
    endAndCompleteBtn: string;
    endingBtn: string;
    endedSuccessTitle: string;
    endedSuccessBody: string;
    scriptErrorNotice: string;
    retryLoadBtn: string;
    openInNewTabBtn: string;
  };
  validation: {
    requiredName: string;
    invalidContact: string;
    invalidPhone: string;
    invalidPakistaniPhone: string;
    invalidEmail: string;
    requiredCity: string;
    requiredSlot: string;
    requiredSpecialty: string;
    requiredQualifications: string;
    requiredUniversity: string;
    invalidGraduationYear: string;
    requiredExperience: string;
    requiredLicense: string;
    requiredDocuments: string;
    requiredMessage: string;
    shortPassword: string;
  };
  adminLogin: {
    title: string;
    subtitle: string;
    securityNote: string;
    googleBtn: string;
    verifyingBtn: string;
    signedInLabel: string;
    openDashboardBtn: string;
    signOutBtn: string;
    accessDeniedTitle: string;
    accessDeniedBody: string;
    bootstrapTitle: string;
    bootstrapSteps: string[];
    backHomeBtn: string;
  };
  adminDashboard: {
    title: string;
    subtitle: string;
    verifiedBadge: string;
    signOut: string;
    backToSite: string;
    sections: {
      overview: string;
      patients: string;
      doctors: string;
      applications: string;
      appointments: string;
      specialties: string;
      cities: string;
      settings: string;
    };
    overview: {
      pendingApps: string;
      approvedDoctors: string;
      registeredPatients: string;
      totalAppointments: string;
      upcomingAppts: string;
      activeSpecialties: string;
      activeCities: string;
      recentAppsTitle: string;
      noRecentApps: string;
    };
    applications: {
      title: string;
      searchPlaceholder: string;
      allStatuses: string;
      viewApplication: string;
      approveBtn: string;
      rejectBtn: string;
      credentialCheckLabel: string;
      defaultFeeLabel: string;
      rejectionReasonLabel: string;
      rejectionPlaceholder: string;
      confirmApprove: string;
      confirmReject: string;
      emptyText: string;
      fields: {
        fullName: string;
        phone: string;
        email: string;
        city: string;
        specialty: string;
        qualifications: string;
        university: string;
        graduationYear: string;
        experience: string;
        pmdcNumber: string;
        documents: string;
        appliedOn: string;
        status: string;
      };
    };
    doctors: {
      title: string;
      searchPlaceholder: string;
      allCities: string;
      allSpecialties: string;
      editDoctor: string;
      activate: string;
      deactivate: string;
      activeStatus: string;
      inactiveStatus: string;
      saveChanges: string;
      emptyText: string;
    };
    patients: {
      title: string;
      searchPlaceholder: string;
      allStatuses: string;
      active: string;
      deactivated: string;
      activateBtn: string;
      deactivateBtn: string;
      inspectAppointments: string;
      privacyNote: string;
      noPhone: string;
      emptyText: string;
    };
    appointments: {
      title: string;
      searchPlaceholder: string;
      allStatuses: string;
      idLabel: string;
      patientLabel: string;
      doctorLabel: string;
      dateTimeLabel: string;
      feeLabel: string;
      statusLabel: string;
      manageBtn: string;
      resolutionNoteLabel: string;
      saveResolution: string;
      emptyText: string;
    };
    specialties: {
      title: string;
      seedBtn: string;
      addBtn: string;
      nameEn: string;
      nameUr: string;
      focusEn: string;
      focusUr: string;
      category: string;
      saveBtn: string;
    };
    cities: {
      title: string;
      seedBtn: string;
      addBtn: string;
      nameEn: string;
      nameUr: string;
      province: string;
      saveBtn: string;
    };
    settings: {
      title: string;
      siteNameEn: string;
      siteNameUr: string;
      taglineEn: string;
      taglineUr: string;
      bannerEnabled: string;
      bannerEn: string;
      bannerUr: string;
      rehanPhone: string;
      haiderPhone: string;
      saveSettingsBtn: string;
      savedNotice: string;
      adminRegistryTitle: string;
      adminRegistrySubtitle: string;
      grantUidLabel: string;
      grantEmailLabel: string;
      grantNameLabel: string;
      grantBtn: string;
    };
  };
  footer: {
    description: string;
    pagesTitle: string;
    citiesTitle: string;
    contactTitle: string;
    adminPortal: string;
    stageNote: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandName: 'Sihat Apke Jaib Me',
    tagline: 'Healthcare Within Your Reach',
    langSwitchLabel: 'اردو',
    nav: {
      home: 'Home',
      findDoctor: 'Find a Doctor',
      specialties: 'Specialties',
      howItWorks: 'How It Works',
      joinDoctor: 'Join as Doctor',
      about: 'About Us',
      contact: 'Contact',
      login: 'Sign In',
      dashboard: 'Patient Dashboard',
      doctorDashboard: 'Doctor Portal',
    },
    prototypeBanner:
      'Stage 1 Frontend Prototype — Sample data only. No live video calls, payments, or medical records are active yet.',
    hero: {
      kicker: 'Serving Quetta & Chaman · English & Urdu',
      title: 'Healthcare Within Your Reach',
      subtitle:
        'Sihat Apke Jaib Me connects families across Quetta and Chaman with qualified medical specialists. Browse 15 core specialties, compare sample consultation fees, and preview our bilingual telemedicine experience.',
      ctaFind: 'Find a Doctor',
      ctaBook: 'Book Appointment',
      ctaJoin: 'Join as a Doctor',
      searchPlaceholder: 'Search doctor, specialty, or language...',
      cityLabel: 'City',
      allCities: 'Quetta & Chaman',
      quetta: 'Quetta',
      chaman: 'Chaman',
      specialtyLabel: 'Medical Specialty',
      allSpecialties: 'All 15 Specialties',
      searchButton: 'Find a Doctor',
      coverageNote: 'Initial Coverage: Quetta & Chaman, Balochistan · Bilingual Interface (English / اردو)',
    },
    home: {
      howTitle: 'How It Works',
      howSubtitle: 'A straightforward four-step path designed for patients and families in Quetta and Chaman.',
      steps: [
        {
          num: '01',
          title: 'Choose City & Specialty',
          desc: 'Select Quetta or Chaman and pick from 15 medical specialties tailored to your family’s needs.',
        },
        {
          num: '02',
          title: 'Review Doctor Profiles',
          desc: 'Compare transparent consultation fees, spoken languages, and sample clinic schedules clearly.',
        },
        {
          num: '03',
          title: 'Request an Appointment Slot',
          desc: 'Submit a quick appointment inquiry in English or Urdu without complex forms.',
        },
        {
          num: '04',
          title: 'Guided Care Access',
          desc: 'Prepare for guided remote or clinic follow-ups as full telemedicine services launch in upcoming stages.',
        },
      ],
      specialtiesTitle: '15 Medical Specialties',
      specialtiesSubtitle: 'Select any specialty to explore matching demonstration doctor profiles across Quetta and Chaman.',
      viewAllSpecialties: 'View All 15 Specialties',
      featuredTitle: 'Featured Demonstration Doctors',
      featuredSubtitle: 'Sample doctor cards showing how regional specialists will appear on Sihat Apke Jaib Me.',
      featuredDisclaimer:
        'Notice: All profiles shown below are clearly labeled fictional demonstration profiles for Stage 1 design preview.',
      viewAllDoctors: 'Browse All 10 Demo Profiles',
      whyTitle: 'Built for Trustworthy Regional Care',
      whySubtitle: 'Designed around the real connectivity, language, and travel needs of Balochistan.',
      whyPoints: [
        {
          title: 'Focused on Quetta & Chaman',
          desc: 'Starting locally ensures reliable coordination with regional clinics instead of generic nationwide directories.',
        },
        {
          title: 'Full English & Urdu Experience',
          desc: 'Switch seamlessly between English and right-to-left Urdu so every family member can navigate comfortably.',
        },
        {
          title: 'Transparent Consultation Fees',
          desc: 'Upfront PKR fee visibility helps households plan medical visits with clarity before booking.',
        },
        {
          title: 'Privacy-First Prototype',
          desc: 'This initial frontend stage collects zero patient medical histories, ensuring safety while architecture scales.',
        },
      ],
      contactBannerTitle: 'Questions or Doctor Onboarding Inquiries?',
      contactBannerDesc: 'Reach our regional coordination team directly for partnership or prototype feedback.',
      goToContact: 'Contact Team',
    },
    doctorCard: {
      demoBadge: 'Demonstration Profile',
      verifiedBadge: 'Admin Verified · PMDC',
      photoPlaceholder: 'Photo Placeholder · Demo',
      verifiedPhotoLabel: 'Verified Specialist Profile',
      cityLabel: 'City',
      feeLabel: 'Consultation Fee',
      experienceLabel: 'Experience',
      viewProfile: 'View Profile',
      saveProfile: 'Save Profile',
      savedProfile: 'Saved',
      pkr: 'PKR',
    },
    findDoctor: {
      title: 'Find a Doctor',
      subtitle: 'Browse admin-approved specialists and Stage 1 demonstration profiles across Quetta and Chaman.',
      demoNoticeTitle: 'Verified & Demonstration Listings',
      demoNoticeBody:
        'Approved doctor profiles added via the Admin Management System appear with a Verified badge. Demonstration profiles remain clearly labeled as fictional sample placeholders.',
      filterAllCities: 'All Cities',
      searchInputLabel: 'Search',
      searchInputPlaceholder: 'Search by name, specialty, or language...',
      specialtyFilterLabel: 'Specialty',
      resultsCount: 'Showing {count} specialist profiles',
      emptyTitle: 'No specialist profiles match your filter',
      emptyBody: 'Try switching to All Cities or resetting the selected specialty.',
      resetFilters: 'Reset Filters',
    },
    profileModal: {
      demoNotice: 'Fictional Demonstration Profile — Not a verified real doctor listing.',
      verifiedNotice: 'Verified Specialist Profile — Credentials reviewed and approved by Sihat Apke Jaib Me Administration.',
      qualificationLabel: 'Qualifications',
      languagesLabel: 'Spoken Languages',
      availabilityLabel: 'Availability',
      feeLabel: 'Consultation Fee',
      experienceLabel: 'Experience',
      cityLabel: 'City',
      bookRequestBtn: 'Request Appointment',
      closeBtn: 'Close',
    },
    bookingModal: {
      title: 'Schedule Demonstration Appointment',
      prototypeNotice:
        'Prototype Scheduling: No live video calls, payments, or clinical medical records are processed. Signed-in patients save requests directly to their Patient Dashboard.',
      doctorLabel: 'Selected Profile',
      generalInquiryDoctor: 'General Specialist Consultation (Demo)',
      nameLabel: 'Your Name',
      namePlaceholder: 'Enter your full name',
      contactLabel: 'Mobile Number or Email',
      contactPlaceholder: 'e.g. 0318-0004417',
      cityLabel: 'Preferred City',
      dateLabel: 'Preferred Date',
      slotLabel: 'Preferred Time Window',
      timeLabel: 'Consultation Time (PKT)',
      notesLabel: 'Scheduling Note (Optional, Non-Medical)',
      notesPlaceholder: 'e.g. Prefer Urdu-speaking consultation',
      slots: [
        'Morning (10:00 AM – 01:00 PM)',
        'Afternoon (02:00 PM – 05:00 PM)',
        'Evening (06:00 PM – 09:00 PM)',
      ],
      noMedicalDataNote: 'Please do not enter sensitive medical records or symptoms in this preview.',
      videoConsultationNotice:
        'Confirmed bookings with Admin-Verified PMDC doctors automatically receive a private consultation room accessible 15 minutes before the scheduled time.',
      demoProfileBookingNote:
        'Note: This is a fictional Demonstration Profile. Live video calls require booking an Admin-Verified doctor with an active practitioner account.',
      submitBtn: 'Submit Demo Request',
      submitDashboardBtn: 'Confirm & Save Appointment',
      cancelBtn: 'Cancel',
      successTitle: 'Appointment Confirmed',
      successBody:
        'Your demonstration appointment inquiry has been validated locally. Sign in to save confirmed sessions to your dashboard.',
      savedSuccessBody:
        'Your appointment is confirmed and saved to your dashboard with a dedicated consultation room reference.',
      roomAssignedLabel: 'Consultation Room ID',
      viewDashboardBtn: 'Open Patient Dashboard',
      doneBtn: 'Done',
      deactivatedNotice:
        'Your account is currently deactivated. Deactivated accounts cannot create new appointments.',
    },
    specialtiesPage: {
      title: 'Medical Specialties',
      subtitle: 'Explore all 15 specialties planned for Sihat Apke Jaib Me across Quetta and Chaman.',
      searchPlaceholder: 'Filter specialties by name...',
      browseDoctors: 'View Matching Demo Doctors',
      countLabel: '15 Core Medical Specialties',
    },
    howItWorksPage: {
      title: 'How Sihat Apke Jaib Me Works',
      subtitle: 'Clear, accessible telemedicine workflows tailored for patients and doctors in Balochistan.',
      patientHeading: 'For Patients & Families',
      doctorHeading: 'For Doctors & Clinics',
      patientSteps: [
        {
          num: '01',
          title: 'Select Your City & Specialty',
          desc: 'Choose Quetta or Chaman and browse 15 medical specialties in English or Urdu.',
        },
        {
          num: '02',
          title: 'Compare Transparent Profiles',
          desc: 'Review doctor languages, sample fee ranges, and consultation windows before requesting a slot.',
        },
        {
          num: '03',
          title: 'Request an Appointment',
          desc: 'Pick a preferred time slot using simple phone-friendly inputs without complicated registration barriers.',
        },
        {
          num: '04',
          title: 'Prepare for Your Consultation',
          desc: 'In upcoming full releases, receive appointment reminders and secure tele-consultation access.',
        },
      ],
      doctorSteps: [
        {
          num: '01',
          title: 'Submit Onboarding Interest',
          desc: 'Apply through the Join as a Doctor page with your specialty, city (Quetta/Chaman), and contact details.',
        },
        {
          num: '02',
          title: 'Credential Verification (Future Stage)',
          desc: 'Our team will verify PMDC/PMC registration and clinic details prior to activating public listings.',
        },
        {
          num: '03',
          title: 'Configure Fees & Hours',
          desc: 'Set clear consultation fees in PKR and weekly availability suited to your schedule.',
        },
        {
          num: '04',
          title: 'Serve Patients Across the Region',
          desc: 'Expand access to patients in Quetta, Chaman, and nearby areas who face travel hurdles.',
        },
      ],
      roadmapTitle: 'Stage 1 Prototype Scope',
      roadmapBody:
        'Currently, this build focuses on frontend design, bilingual English/Urdu RTL layout, and core navigation. Live video consultations, digital payments, and patient medical record storage are intentionally excluded until backend security and verification layers are deployed.',
    },
    joinDoctorPage: {
      title: 'Join as a Doctor',
      subtitle: 'Apply to join Sihat Apke Jaib Me and reach patients across Quetta and Chaman after credential verification.',
      benefitsTitle: 'Why Physicians Partner With Us',
      benefits: [
        {
          title: 'Extended Regional Reach',
          desc: 'Connect with patients across Quetta, Chaman, and surrounding communities without extra clinic overhead.',
        },
        {
          title: 'Bilingual Patient Discovery',
          desc: 'Your profile is presented cleanly in both English and Urdu for wider family accessibility.',
        },
        {
          title: 'Verified Onboarding Review',
          desc: 'Every PMDC/PMC registration and medical degree is reviewed by an authorized administrator before publication.',
        },
      ],
      formTitle: 'Doctor Verification & Onboarding Application',
      formSubtitle: 'Complete all medical credentials and document references. New submissions enter PENDING status for admin review.',
      signInGateTitle: 'Sign In to Submit Your Doctor Application',
      signInGateBody: 'Sign in with your Google account so your application status and credential documents remain privately linked to your verified account.',
      signInBtn: 'Sign in with Google to Apply',
      fullName: 'Full Name',
      fullNamePlaceholder: 'e.g. Dr. Tariq Mahmood',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g. 03180004417',
      emailLabel: 'Email Address',
      emailPlaceholder: 'e.g. doctor@example.com',
      specialty: 'Medical Specialty',
      selectSpecialty: 'Choose a specialty',
      city: 'Practice City',
      qualificationsLabel: 'Medical Qualifications',
      qualificationsPlaceholder: 'e.g. MBBS, FCPS Cardiology',
      universityLabel: 'Medical University / College',
      universityPlaceholder: 'e.g. Bolan Medical College Quetta',
      graduationYearLabel: 'Graduation Year',
      graduationYearPlaceholder: 'e.g. 2016',
      licenseLabel: 'PMDC / PMC Registration Number',
      licensePlaceholder: 'e.g. PMDC-54321-B',
      experienceLabel: 'Professional Experience',
      experiencePlaceholder: 'e.g. 7 years clinical experience',
      documentsLabel: 'Submitted Verification Documents (CNIC, Degree, PMDC)',
      documentsHelp: 'Attach or reference your CNIC, MBBS/FCPS degree, and PMDC certificate files. Documents are restricted strictly to you and authorized administrators.',
      addDocBtn: 'Add Credential Document',
      docTypes: {
        cnic: 'CNIC Copy',
        degree: 'Medical Degree Certificate',
        pmdc: 'PMDC / PMC Registration',
        other: 'Supporting Document',
      },
      docNotePlaceholder: 'Document reference or file label (optional)',
      removeDoc: 'Remove',
      submitBtn: 'Submit Application for Review',
      submittingBtn: 'Submitting Application...',
      successTitle: 'Application Submitted (Status: PENDING)',
      successBody:
        'Your credentials have been securely saved to Firestore. An administrator will verify your PMDC and degree documents before publishing your doctor profile.',
      submitAnother: 'Submit Another Application',
      myAppsTitle: 'Your Submitted Applications',
      statusLabels: {
        PENDING: 'Pending Admin Review',
        APPROVED: 'Approved & Published',
        REJECTED: 'Rejected',
      },
      rejectionReasonLabel: 'Rejection Reason',
      deactivatedTitle: 'Account Deactivated',
      deactivatedBody:
        'Your account has been deactivated by an administrator and cannot submit doctor onboarding applications.',
    },
    aboutPage: {
      title: 'About Sihat Apke Jaib Me',
      subtitle: 'Bringing trustworthy healthcare navigation within reach for families in Quetta and Chaman.',
      missionTitle: 'Our Mission',
      missionBody1:
        'Sihat Apke Jaib Me (صحت آپ کے جیب میں — Healthcare Within Your Reach) was conceived to bridge the gap between patients and specialist doctors across Balochistan, beginning with Quetta and Chaman.',
      missionBody2:
        'Many families travel long distances just to check doctor availability or understand which specialist to consult. Our goal is a clean, respectful, bilingual platform where people can find clear medical specialty information in English and Urdu.',
      citiesTitle: 'Initial Regional Focus',
      quettaTitle: 'Quetta Hub',
      quettaDesc: 'Connecting urban and peripheral neighborhoods with 15 specialist categories and transparent fee visibility.',
      chamanTitle: 'Chaman Hub',
      chamanDesc: 'Making specialist discovery accessible locally in Urdu and regional languages without unnecessary travel.',
      teamTitle: 'Coordination Contacts',
      teamSubtitle: 'Reach the project coordinators for Stage 1 feedback and regional partnerships.',
      stageNoticeTitle: 'Development Stage Transparency',
      stageNoticeBody:
        'This is Stage 1 (Frontend Architecture & UX). All doctor cards are demonstration placeholders, and no patient medical information is collected or stored.',
    },
    contactPage: {
      title: 'Contact Us',
      subtitle: 'Connect with our coordination team for Quetta and Chaman inquiries.',
      directTitle: 'Direct Project Contacts',
      directSubtitle: 'Available for partnership discussions, doctor onboarding questions, and Stage 1 prototype feedback.',
      rehanRole: 'Project Coordinator · Quetta & Chaman Operations',
      haiderRole: 'Project Coordinator · Doctor & Community Outreach',
      regionalTitle: 'Service Coverage',
      regionalBody: 'Initial regional rollout focuses on Quetta and Chaman, Balochistan, Pakistan.',
      formTitle: 'Send a Message',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your name',
      contactLabel: 'Phone Number or Email',
      contactPlaceholder: 'e.g. 0318-0004417 or email@example.com',
      cityLabel: 'City',
      messageLabel: 'Message (Non-Medical Inquiry)',
      messagePlaceholder: 'Share your question or feedback (do not include personal medical details)...',
      submitBtn: 'Send Inquiry',
      successTitle: 'Inquiry Preview Sent',
      successBody: 'Thank you for reaching out. For immediate coordination, please call Rehan Khan or Haider Ali directly.',
    },
    authPage: {
      title: 'Patient Portal & Sign In',
      subtitle: 'Access your private Patient Dashboard to manage upcoming sessions, appointment history, and saved doctors.',
      prototypeNotice:
        'Patient accounts are authenticated via Firebase Authentication and saved in Firestore. Passwords are never stored in Firestore.',
      googleSignInBtn: 'Continue with Google',
      googleSubtitle: 'Sign in with your Google account or use Email & Password below to access your personal Patient Dashboard.',
      signedInHeading: 'You are signed in',
      goToDashboard: 'Open Patient Dashboard',
      signOutBtn: 'Sign Out',
      loginTab: 'Sign In',
      registerTab: 'Register',
      patientRole: 'Patient',
      doctorRole: 'Doctor',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      contactLabel: 'Phone Number or Email',
      contactPlaceholder: 'e.g. 0318-0004417',
      emailLabel: 'Email Address',
      emailPlaceholder: 'e.g. patient@example.com',
      phoneLabel: 'Pakistani Mobile Number',
      phonePlaceholder: 'e.g. 03180004417 or +923180004417',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      submitLogin: 'Sign In',
      submittingLogin: 'Signing in...',
      submitRegister: 'Create Patient Account',
      submittingRegister: 'Creating account...',
      doctorRegistrationHint:
        'Doctors create a verified user account first and then submit PMDC & degree documents on the Join as a Doctor page.',
      goToJoinDoctor: 'Go to Join as a Doctor',
      successTitle: 'Account Signed In',
      successBodyLogin: 'You are authenticated with Firebase and your Patient Dashboard is ready.',
      successBodyRegister: 'Your patient account and Firestore profile have been created.',
      resetAuth: 'Switch Account',
    },
    dashboard: {
      title: 'Patient Dashboard',
      subtitle: 'Manage your upcoming sessions, review appointment history, and access saved doctor profiles.',
      securityNote: 'Protected Session · Records are strictly isolated to your verified account and never shared publicly.',
      gateTitle: 'Sign In Required for Patient Dashboard',
      gateBody: 'To protect your privacy, appointment history, upcoming sessions, and saved doctor profiles are only accessible after signing in.',
      gateSignInBtn: 'Sign in with Google',
      emailSignInLinkBtn: 'Sign in or Register with Email',
      signingIn: 'Signing in...',
      welcomePrefix: 'Welcome,',
      preferredCityLabel: 'Preferred City',
      phoneLabel: 'Phone Number',
      phonePlaceholder: 'e.g. 03180004417',
      savePhoneBtn: 'Save Phone',
      savingPhoneBtn: 'Saving...',
      phoneSavedNotice: 'Pakistani phone number saved to your Firestore profile.',
      deactivatedTitle: 'Account Deactivated by Administrator',
      deactivatedBody:
        'Your patient account is currently deactivated. You cannot schedule new appointments or submit doctor applications while deactivated.',
      signOut: 'Sign Out',
      loadingText: 'Loading your dashboard records...',
      stats: {
        upcomingLabel: 'Upcoming Sessions',
        historyLabel: 'Appointment History',
        savedLabel: 'Saved Doctors',
      },
      tabs: {
        all: 'Overview',
        upcoming: 'Upcoming Sessions',
        history: 'Appointment History',
        saved: 'Saved Doctors',
      },
      upcomingTitle: 'Upcoming Sessions',
      upcomingEmptyTitle: 'No upcoming sessions scheduled',
      upcomingEmptyBody: 'Schedule a demonstration session with any Quetta or Chaman specialist, or load a sample upcoming session to preview.',
      scheduleNewBtn: 'Schedule Session',
      createSampleSessionBtn: 'Add Sample Upcoming Session',
      historyTitle: 'Appointment History',
      historyEmptyTitle: 'No past or cancelled sessions yet',
      historyEmptyBody: 'Completed or cancelled sessions appear here automatically for your reference.',
      savedTitle: 'Saved Doctor Profiles',
      savedEmptyTitle: 'No saved doctor profiles yet',
      savedEmptyBody: 'Bookmark demonstration doctors from Find a Doctor for quick access here.',
      browseDoctorsBtn: 'Browse Doctors',
      actions: {
        markCompleted: 'Mark Completed',
        cancelSession: 'Cancel Session',
        markMissed: 'Mark Missed',
        reschedule: 'Reschedule',
        saveChanges: 'Save Changes',
        cancelEdit: 'Cancel',
        viewProfile: 'View Profile',
        bookSession: 'Book Session',
        removeSaved: 'Remove',
        joinConsultation: 'Join Video Consultation',
      },
      statusLabels: {
        upcoming: 'Confirmed',
        completed: 'Completed',
        cancelled: 'Cancelled',
        missed: 'Missed',
      },
      consultationLabels: {
        sectionTitle: 'Video Consultation',
        statusTitle: 'Consultation Status',
        meetingStatusTitle: 'Meeting Status',
        roomLabel: 'Consultation Room',
        timeRangeLabel: 'Scheduled Time',
        confirmed: 'Confirmed',
        pending: 'Pending Confirmation',
        lateArrival: 'Late Arrival (Window Still Active)',
        tooEarly: 'Scheduled (Opens 15 min prior)',
        inProgress: 'Consultation In Progress',
        missed: 'Missed Appointment',
        cancelled: 'Cancelled',
        completed: 'Completed',
        meetingNotStarted: 'Not Started Yet',
        waitingForDoctor: 'Patient Ready · Waiting for Doctor',
        waitingForPatient: 'Doctor Ready · Waiting for Patient',
        meetingInProgress: 'Live Call Active',
        meetingEnded: 'Meeting Ended',
        windowOpensNotice: 'Join button activates 15 minutes before scheduled start time.',
        demoDoctorNotice: 'Demo profile only — live video rooms require an Admin-Verified doctor account.',
        noRecordingNotice: 'Private consultation · Recording disabled by default',
      },
      dateLabel: 'Date',
      slotLabel: 'Time Window',
      feeLabel: 'Consultation Fee',
      notesLabel: 'Note',
      demoTag: 'Demonstration Profile',
    },
    doctorDashboard: {
      title: 'Doctor Consultation Dashboard',
      subtitle: 'Review your confirmed patient appointments, join authorized Jitsi video rooms, and mark consultations completed.',
      gateTitle: 'Verified Doctor Profile Required',
      gateBody: 'This dashboard is reserved for Admin-Verified PMDC doctors. Submit your credentials via Join as a Doctor or sign in with your approved doctor account.',
      applyBtn: 'Apply via Join as a Doctor',
      patientPortalBtn: 'Go to Patient Dashboard',
      verifiedBannerTitle: 'Verified Practitioner Account Active',
      stats: {
        upcomingLabel: 'Active / Scheduled Consultations',
        completedLabel: 'Completed Consultations',
        missedCancelledLabel: 'Missed / Cancelled',
      },
      upcomingTitle: 'Assigned Upcoming Consultations',
      historyTitle: 'Past & Closed Consultations',
      emptyUpcoming: 'No upcoming patient consultations assigned to your account right now.',
      emptyHistory: 'Completed, missed, or cancelled consultations will appear here.',
      patientLabel: 'Patient',
      contactLabel: 'Contact',
      joinBtn: 'Join Video Consultation',
      endCompleteBtn: 'End Consultation & Mark Completed',
      markMissedBtn: 'Mark Missed',
      cancelBtn: 'Cancel Appointment',
    },
    consultationRoom: {
      title: 'Live Video Consultation Room',
      backToDashboard: 'Back to Patient Dashboard',
      backToDoctorDashboard: 'Back to Doctor Dashboard',
      authorizingTitle: 'Verifying Consultation Access...',
      authorizingBody: 'Checking Firebase authentication, appointment assignment, and scheduled consultation window.',
      accessDeniedTitle: 'Consultation Access Restricted',
      waitingTitle: 'Waiting Screen · Room Connected',
      waitingForDoctorDesc: 'You have entered the consultation room. Please wait here while your doctor connects.',
      waitingForPatientDesc: 'You have entered the consultation room as the attending physician. Waiting for the patient to join.',
      liveJoinedNotice: 'Both participants are connected in the consultation room.',
      noRecordingBadge: 'Recording Disabled by Default',
      securityHmacNotice: 'Private server-derived HMAC room via Jitsi Meet (recording disabled). Note: Public meet.jit.si enforces access through secret server-signed room names; upgrade to JaaS keys for JWT room locking.',
      securityJaasNotice: 'Secured with signed RS256 Jitsi JWT (recording disabled; doctor holds moderator role).',
      dateLabel: 'Appointment Date',
      timeLabel: 'Scheduled Time',
      doctorLabel: 'Doctor',
      patientLabel: 'Patient',
      consultationStatusLabel: 'Consultation Status',
      meetingStatusLabel: 'Meeting Status',
      leaveCallBtn: 'Leave Room',
      endAndCompleteBtn: 'End Consultation & Mark Completed',
      endingBtn: 'Completing Consultation...',
      endedSuccessTitle: 'Consultation Completed',
      endedSuccessBody: 'The video consultation has ended and this appointment is now marked Completed.',
      scriptErrorNotice: 'Unable to load the embedded Jitsi video interface in this browser frame. Check network access or retry below.',
      retryLoadBtn: 'Retry Video Connection',
      openInNewTabBtn: 'Open Jitsi Room Safely',
    },
    validation: {
      requiredName: 'Please enter a valid full name (at least 3 characters).',
      invalidContact: 'Please enter a valid Pakistani mobile number (e.g. 03180004417) or email address.',
      invalidPhone: 'Please enter a valid phone number (at least 7 digits).',
      invalidPakistaniPhone: 'Please enter a valid Pakistani mobile number (e.g. 03180004417 or +923180004417).',
      invalidEmail: 'Please enter a valid email address.',
      requiredCity: 'Please select a supported city.',
      requiredSlot: 'Please select a preferred time window.',
      requiredSpecialty: 'Please select a medical specialty.',
      requiredQualifications: 'Please enter your medical qualifications (e.g. MBBS, FCPS).',
      requiredUniversity: 'Please enter your medical university name.',
      invalidGraduationYear: 'Please enter a valid graduation year (1950–2035).',
      requiredExperience: 'Please enter your professional experience.',
      requiredLicense: 'Please enter a valid PMDC / PMC registration number (min 4 characters).',
      requiredDocuments: 'Please add at least one credential document (CNIC, Degree, or PMDC).',
      requiredMessage: 'Please enter a message of at least 10 characters.',
      shortPassword: 'Password must be at least 6 characters.',
    },
    adminLogin: {
      title: 'Administrator Portal Sign In',
      subtitle: 'Restricted access for authorized Sihat Apke Jaib Me administrators only.',
      securityNote:
        'Identity is verified server-side via Firebase Authentication ID tokens and Firestore security rules. Patients and unverified accounts cannot elevate themselves to administrator.',
      googleBtn: 'Sign in with Google (Admin)',
      verifyingBtn: 'Verifying Administrator Role...',
      signedInLabel: 'Signed in as',
      openDashboardBtn: 'Open Admin Dashboard',
      signOutBtn: 'Sign Out',
      accessDeniedTitle: 'Administrator Access Denied',
      accessDeniedBody:
        'Your account is authenticated as a standard user and is not authorized in the administrator registry. Please sign out and sign in with an authorized administrator Google account.',
      bootstrapTitle: 'First Administrator Assignment Process',
      bootstrapSteps: [
        'Primary platform administrator email (rr08312008@gmail.com) or server-configured ADMIN_EMAILS is pre-authorized via server ID token verification and Firestore security rules.',
        'Sign in with Google using that primary administrator email on /admin/login to verify server token & initialize your /admins record.',
        'Once inside Admin Dashboard → Website Settings → Administrator Registry, enter another verified user’s Firebase UID & Google email to promote additional administrators.',
      ],
      backHomeBtn: 'Return to Website',
    },
    adminDashboard: {
      title: 'Admin Management System',
      subtitle: 'Manage doctor onboarding approvals, directory profiles, patient accounts, bookings, specialties, cities, and website settings.',
      verifiedBadge: 'Server-Verified Admin',
      signOut: 'Sign Out',
      backToSite: 'Public Website',
      sections: {
        overview: 'Dashboard Overview',
        patients: 'Manage Patients',
        doctors: 'Manage Doctors',
        applications: 'Doctor Applications',
        appointments: 'Manage Appointments',
        specialties: 'Medical Specialties',
        cities: 'Manage Cities',
        settings: 'Website Settings',
      },
      overview: {
        pendingApps: 'Pending Applications',
        approvedDoctors: 'Approved Doctors',
        registeredPatients: 'Registered Patients',
        totalAppointments: 'Total Appointments',
        upcomingAppts: 'Upcoming Bookings',
        activeSpecialties: 'Active Specialties',
        activeCities: 'Active Cities',
        recentAppsTitle: 'Latest Doctor Applications',
        noRecentApps: 'No doctor onboarding applications submitted yet.',
      },
      applications: {
        title: 'Doctor Applications Review',
        searchPlaceholder: 'Search by name, email, phone, or PMDC...',
        allStatuses: 'All Statuses',
        viewApplication: 'View Application',
        approveBtn: 'Approve & Publish',
        rejectBtn: 'Reject Application',
        credentialCheckLabel:
          'I confirm I have manually reviewed the applicant’s PMDC registration, degree, university, and CNIC documents.',
        defaultFeeLabel: 'Initial Consultation Fee (PKR)',
        rejectionReasonLabel: 'Rejection Reason (Required)',
        rejectionPlaceholder: 'Specify missing or unverified credentials...',
        confirmApprove: 'Confirm Approval & Publish Profile',
        confirmReject: 'Confirm Rejection',
        emptyText: 'No applications match the current filter.',
        fields: {
          fullName: 'Full Name',
          phone: 'Phone Number',
          email: 'Email',
          city: 'City',
          specialty: 'Specialty',
          qualifications: 'Medical Qualifications',
          university: 'University',
          graduationYear: 'Graduation Year',
          experience: 'Experience',
          pmdcNumber: 'PMDC Registration #',
          documents: 'Submitted Documents (Protected)',
          appliedOn: 'Application Date',
          status: 'Status',
        },
      },
      doctors: {
        title: 'Manage Approved Doctors',
        searchPlaceholder: 'Search approved doctors...',
        allCities: 'All Cities',
        allSpecialties: 'All Specialties',
        editDoctor: 'Edit Profile',
        activate: 'Activate',
        deactivate: 'Deactivate',
        activeStatus: 'Active',
        inactiveStatus: 'Deactivated',
        saveChanges: 'Save Doctor Profile',
        emptyText: 'No approved Firestore doctors found yet. Approve an application from Doctor Applications to publish one.',
      },
      patients: {
        title: 'Manage Registered Patients',
        searchPlaceholder: 'Search by patient name or phone number...',
        allStatuses: 'All Accounts',
        active: 'Active',
        deactivated: 'Deactivated',
        activateBtn: 'Activate Account',
        deactivateBtn: 'Deactivate Account',
        inspectAppointments: 'View Bookings',
        privacyNote: 'Administrative view only: private clinical/medical histories are intentionally excluded for patient privacy.',
        noPhone: 'No phone added',
        emptyText: 'No patient accounts match your search.',
      },
      appointments: {
        title: 'Manage Appointments',
        searchPlaceholder: 'Search by Appointment ID, patient, or doctor...',
        allStatuses: 'All Statuses',
        idLabel: 'Appointment ID',
        patientLabel: 'Patient',
        doctorLabel: 'Doctor',
        dateTimeLabel: 'Date & Time',
        feeLabel: 'Fee',
        statusLabel: 'Status',
        manageBtn: 'Resolve / Edit',
        resolutionNoteLabel: 'Admin Resolution Note',
        saveResolution: 'Save Resolution',
        emptyText: 'No appointments found.',
      },
      specialties: {
        title: 'Manage Medical Specialties',
        seedBtn: 'Sync 15 Default Specialties',
        addBtn: 'Save Specialty',
        nameEn: 'Name (English)',
        nameUr: 'Name (Urdu)',
        focusEn: 'Clinical Focus (English)',
        focusUr: 'Clinical Focus (Urdu)',
        category: 'Category',
        saveBtn: 'Save Specialty',
      },
      cities: {
        title: 'Manage Service Cities',
        seedBtn: 'Sync Default Cities (Quetta & Chaman)',
        addBtn: 'Add / Update City',
        nameEn: 'City Name (English)',
        nameUr: 'City Name (Urdu)',
        province: 'Province',
        saveBtn: 'Save City',
      },
      settings: {
        title: 'Website Settings',
        siteNameEn: 'Website Name (English)',
        siteNameUr: 'Website Name (Urdu)',
        taglineEn: 'Tagline (English)',
        taglineUr: 'Tagline (Urdu)',
        bannerEnabled: 'Show Announcement / Maintenance Banner',
        bannerEn: 'Banner Text (English)',
        bannerUr: 'Banner Text (Urdu)',
        rehanPhone: 'Rehan Khan Contact Phone',
        haiderPhone: 'Haider Ali Contact Phone',
        saveSettingsBtn: 'Save Website Settings',
        savedNotice: 'Website settings updated in Firestore.',
        adminRegistryTitle: 'Administrator Role Registry',
        adminRegistrySubtitle: 'Only authorized administrators can grant or revoke admin access for another verified Google user UID.',
        grantUidLabel: 'Target User UID',
        grantEmailLabel: 'Target Verified Google Email',
        grantNameLabel: 'Administrator Name',
        grantBtn: 'Grant Admin Access',
      },
    },
    footer: {
      description:
        'Sihat Apke Jaib Me — Healthcare Within Your Reach. Bilingual telemedicine discovery for Quetta and Chaman.',
      pagesTitle: 'Navigation',
      citiesTitle: 'Supported Cities',
      contactTitle: 'Direct Contact',
      adminPortal: 'Admin Portal',
      stageNote: 'Sihat Apke Jaib Me · Bilingual Telemedicine Directory & Admin Management.',
      copyright: '© 2026 Sihat Apke Jaib Me. All rights reserved.',
    },
  },
  ur: {
    brandName: 'صحت آپ کے جیب میں',
    tagline: 'صحت کی سہولیات آپ کی دسترس میں',
    langSwitchLabel: 'English',
    nav: {
      home: 'صفحہ اول',
      findDoctor: 'ڈاکٹر تلاش کریں',
      specialties: 'طبی شعبہ جات',
      howItWorks: 'طریقہ کار',
      joinDoctor: 'بطور ڈاکٹر شامل ہوں',
      about: 'ہمارے بارے میں',
      contact: 'رابطہ کریں',
      login: 'لاگ ان',
      dashboard: 'مریض ڈیش بورڈ',
      doctorDashboard: 'ڈاکٹر پورٹل',
    },
    prototypeBanner:
      'پہلا ترقیاتی مرحلہ (فرنٹ اینڈ پروٹوٹائپ) — صرف نمائشی ڈیٹا۔ لائیو ویڈیو کال، ادائیگی یا مریض کا طبی ریکارڈ فی الحال فعال نہیں ہے۔',
    hero: {
      kicker: 'کوئٹہ اور چمن کے لیے · انگریزی اور اردو',
      title: 'صحت کی سہولیات آپ کی دسترس میں',
      subtitle:
        'صحت آپ کے جیب میں کوئٹہ اور چمن کے خاندانوں کو ماہر ڈاکٹروں تک آسان رسائی فراہم کرنے کا پلیٹ فارم ہے۔ 15 طبی شعبہ جات دیکھیں، نمائشی فیس کا موازنہ کریں اور اردو و انگریزی میں سہولت حاصل کریں۔',
      ctaFind: 'ڈاکٹر تلاش کریں',
      ctaBook: 'اپائنٹمنٹ بک کریں',
      ctaJoin: 'بطور ڈاکٹر شامل ہوں',
      searchPlaceholder: 'ڈاکٹر، شعبہ یا زبان تلاش کریں...',
      cityLabel: 'شہر',
      allCities: 'کوئٹہ اور چمن',
      quetta: 'کوئٹہ',
      chaman: 'چمن',
      specialtyLabel: 'طبی شعبہ',
      allSpecialties: 'تمام 15 شعبہ جات',
      searchButton: 'ڈاکٹر تلاش کریں',
      coverageNote: 'ابتدائی سہولت: کوئٹہ اور چمن، بلوچستان · دو لسانی انٹرفیس (اردو / English)',
    },
    home: {
      howTitle: 'یہ پلیٹ فارم کیسے کام کرتا ہے',
      howSubtitle: 'کوئٹہ اور چمن کے مریضوں اور خاندانوں کے لیے چار آسان مراحل۔',
      steps: [
        {
          num: '01',
          title: 'شہر اور شعبہ منتخب کریں',
          desc: 'کوئٹہ یا چمن کا انتخاب کریں اور 15 طبی شعبہ جات میں سے متعلقہ ماہر تلاش کریں۔',
        },
        {
          num: '02',
          title: 'ڈاکٹر کی پروفائل دیکھیں',
          desc: 'نمائشی مشاورتی فیس، زبانیں اور کلینک کے اوقاتِ کار کا واضح موازنہ کریں۔',
        },
        {
          num: '03',
          title: 'اپائنٹمنٹ کی درخواست دیں',
          desc: 'انگریزی یا اردو میں آسان فارم کے ذریعے اپنے پسندیدہ وقت کی درخواست بھیجیں۔',
        },
        {
          num: '04',
          title: 'رہنمائی اور علاج تک رسائی',
          desc: 'آئندہ مراحل میں مکمل ٹیلی میڈیسن خدمات کے تحت آن لائن یا کلینک میں مشاورت حاصل کریں۔',
        },
      ],
      specialtiesTitle: '15 طبی شعبہ جات',
      specialtiesSubtitle: 'کوئٹہ اور چمن میں متعلقہ نمائشی ڈاکٹرز دیکھنے کے لیے کسی بھی شعبے پر کلک کریں۔',
      viewAllSpecialties: 'تمام 15 شعبہ جات دیکھیں',
      featuredTitle: 'نمائشی ماہر ڈاکٹرز',
      featuredSubtitle: 'یہ نمونہ کارڈز دکھاتے ہیں کہ پلیٹ فارم پر ڈاکٹرز کی معلومات کس طرح پیش کی جائیں گی۔',
      featuredDisclaimer:
        'وضاحت: ذیل میں دی گئی تمام پروفائلز پہلے مرحلے کے ڈیزائن کے لیے فرضی اور نمائشی ہیں۔',
      viewAllDoctors: 'تمام 10 نمائشی پروفائلز دیکھیں',
      whyTitle: 'علاقائی صحت کے لیے قابلِ اعتماد پلیٹ فارم',
      whySubtitle: 'بلوچستان کے شہریوں کی زبان، سفری مشکلات اور بنیادی ضروریات کو مدنظر رکھ کر ڈیزائن کیا گیا۔',
      whyPoints: [
        {
          title: 'کوئٹہ اور چمن پر خصوصی توجہ',
          desc: 'مقامی شہروں سے آغاز تاکہ کلینکس اور مریضوں کے درمیان بہتر رابطہ ممکن ہو سکے۔',
        },
        {
          title: 'مکمل اردو اور انگریزی سہولت',
          desc: 'دائیں سے بائیں اردو لے آؤٹ اور انگریزی میں آسانی سے تبدیلی تاکہ ہر فرد سمجھ سکے۔',
        },
        {
          title: 'واضح اور شفاف فیس',
          desc: 'مشاورت سے پہلے پاکستانی روپے میں فیس کی معلومات تاکہ خاندان بہتر منصوبہ بندی کر سکیں۔',
        },
        {
          title: 'رازداری پر مبنی پروٹوٹائپ',
          desc: 'اس ابتدائی مرحلے میں مریضوں کا کوئی حقیقی طبی ریکارڈ جمع نہیں کیا جاتا۔',
        },
      ],
      contactBannerTitle: 'کوئی سوال یا بطور ڈاکٹر شمولیت کی معلومات؟',
      contactBannerDesc: 'تعاون یا پروٹوٹائپ سے متعلق رائے کے لیے ہماری رابطہ ٹیم سے براہِ راست بات کریں۔',
      goToContact: 'ٹیم سے رابطہ کریں',
    },
    doctorCard: {
      demoBadge: 'نمائشی پروفائل',
      verifiedBadge: 'تصدیق شدہ · PMDC',
      photoPlaceholder: 'تصویر کی جگہ · نمائشی',
      verifiedPhotoLabel: 'تصدیق شدہ ماہر ڈاکٹر',
      cityLabel: 'شہر',
      feeLabel: 'مشاورتی فیس',
      experienceLabel: 'تجربہ',
      viewProfile: 'پروفائل دیکھیں',
      saveProfile: 'محفوظ کریں',
      savedProfile: 'محفوظ شدہ',
      pkr: 'روپے',
    },
    findDoctor: {
      title: 'ڈاکٹر تلاش کریں',
      subtitle: 'کوئٹہ اور چمن کے لیے تصدیق شدہ اور نمائشی ماہر ڈاکٹرز کی فہرست فلٹر کریں۔',
      demoNoticeTitle: 'تصدیق شدہ اور نمائشی فہرستیں',
      demoNoticeBody:
        'ایڈمن مینجمنٹ سسٹم سے منظور شدہ ڈاکٹرز تصدیق شدہ نشان کے ساتھ ظاہر ہوتے ہیں، جبکہ پہلے مرحلے کی نمائشی پروفائلز واضح طور پر فرضی نمونہ کے طور پر درج ہیں۔',
      filterAllCities: 'تمام شہر',
      searchInputLabel: 'تلاش',
      searchInputPlaceholder: 'نام، شعبہ یا زبان لکھیں...',
      specialtyFilterLabel: 'طبی شعبہ',
      resultsCount: '{count} پروفائلز دکھائی جا رہی ہیں',
      emptyTitle: 'آپ کی تلاش کے مطابق کوئی پروفائل نہیں ملی',
      emptyBody: 'تمام شہر منتخب کریں یا فلٹر دوبارہ ترتیب دیں۔',
      resetFilters: 'فلٹرز صاف کریں',
    },
    profileModal: {
      demoNotice: 'فرضی نمائشی پروفائل — یہ کسی حقیقی ڈاکٹر کی تصدیق شدہ فہرست نہیں ہے۔',
      verifiedNotice: 'تصدیق شدہ ماہر ڈاکٹر — اسناد کی جانچ اور منظوری ایڈمنسٹریشن کی جانب سے مکمل ہو چکی ہے۔',
      qualificationLabel: 'تعلیمی قابلیت',
      languagesLabel: 'زبانیں',
      availabilityLabel: 'اوقاتِ کار',
      feeLabel: 'مشاورتی فیس',
      experienceLabel: 'تجربہ',
      cityLabel: 'شہر',
      bookRequestBtn: 'اپائنٹمنٹ کی درخواست',
      closeBtn: 'بند کریں',
    },
    bookingModal: {
      title: 'نمائشی اپائنٹمنٹ شیڈول کریں',
      prototypeNotice:
        'پروٹوٹائپ شیڈولنگ: کوئی لائیو ویڈیو کال، ادائیگی یا طبی ریکارڈ محفوظ نہیں ہوتا۔ سائن ان مریض اپنی درخواستیں ڈیش بورڈ میں محفوظ کر سکتے ہیں۔',
      doctorLabel: 'منتخب پروفائل',
      generalInquiryDoctor: 'عمومی ماہر ڈاکٹر مشاورت (نمائشی)',
      nameLabel: 'آپ کا نام',
      namePlaceholder: 'اپنا مکمل نام درج کریں',
      contactLabel: 'موبائل نمبر یا ای میل',
      contactPlaceholder: 'مثلاً 0318-0004417',
      cityLabel: 'پسندیدہ شہر',
      dateLabel: 'پسندیدہ تاریخ',
      slotLabel: 'پسندیدہ وقت',
      timeLabel: 'مشاورت کا وقت (پاکستانی وقت)',
      notesLabel: 'شیڈول نوٹ (اختیاری، غیر طبی)',
      notesPlaceholder: 'مثلاً اردو زبان میں مشاورت ترجیح',
      slots: [
        'صبح (10:00 بجے تا 1:00 بجے)',
        'دوپہر (2:00 بجے تا 5:00 بجے)',
        'شام (6:00 بجے تا 9:00 بجے)',
      ],
      noMedicalDataNote: 'براہِ کرم اس پیش نظارہ میں ذاتی طبی علامات یا ریکارڈ درج نہ کریں۔',
      videoConsultationNotice:
        'ایڈمن سے تصدیق شدہ PMDC ڈاکٹر کے ساتھ بکنگ کی تصدیق پر ایک نجی ویڈیو مشاورت روم خودکار طور پر بن جاتا ہے جو طے شدہ وقت سے 15 منٹ پہلے کھلتا ہے۔',
      demoProfileBookingNote:
        'وضاحت: یہ صرف فرضی نمائشی پروفائل ہے۔ لائیو ویڈیو مشاورت کے لیے ایڈمن سے تصدیق شدہ ڈاکٹر اکاؤنٹ کا انتخاب کریں۔',
      submitBtn: 'نمائشی درخواست بھیجیں',
      submitDashboardBtn: 'اپائنٹمنٹ کی تصدیق اور محفوظ کریں',
      cancelBtn: 'منسوخ کریں',
      successTitle: 'اپائنٹمنٹ کی تصدیق ہو گئی',
      successBody:
        'آپ کی نمائشی درخواست مقامی طور پر تصدیق ہو گئی ہے۔ ڈیش بورڈ میں محفوظ کرنے کے لیے سائن ان کریں۔',
      savedSuccessBody:
        'آپ کی اپائنٹمنٹ کی تصدیق ہو چکی ہے اور مخصوص ویڈیو مشاورت روم کے ساتھ آپ کے ڈیش بورڈ میں محفوظ کر دی گئی ہے۔',
      roomAssignedLabel: 'مشاورت روم آئی ڈی',
      viewDashboardBtn: 'مریض ڈیش بورڈ کھولیں',
      doneBtn: 'مکمل',
      deactivatedNotice:
        'آپ کا اکاؤنٹ فی الحال غیر فعال ہے۔ غیر فعال اکاؤنٹس نئی اپائنٹمنٹس بک نہیں کر سکتے۔',
    },
    specialtiesPage: {
      title: 'طبی شعبہ جات',
      subtitle: 'صحت آپ کے جیب میں کے تحت کوئٹہ اور چمن کے لیے 15 بنیادی طبی شعبہ جات۔',
      searchPlaceholder: 'شعبہ تلاش کریں...',
      browseDoctors: 'متعلقہ نمائشی ڈاکٹرز دیکھیں',
      countLabel: '15 بنیادی طبی شعبہ جات',
    },
    howItWorksPage: {
      title: 'صحت آپ کے جیب میں کیسے کام کرتا ہے',
      subtitle: 'بلوچستان کے مریضوں اور ڈاکٹرز کے لیے سادہ اور بااعتماد طریقہ کار۔',
      patientHeading: 'مریضوں اور خاندانوں کے لیے',
      doctorHeading: 'ڈاکٹرز اور کلینکس کے لیے',
      patientSteps: [
        {
          num: '01',
          title: 'شہر اور شعبہ منتخب کریں',
          desc: 'کوئٹہ یا چمن منتخب کریں اور اردو یا انگریزی میں 15 طبی شعبہ جات دیکھیں۔',
        },
        {
          num: '02',
          title: 'واضح معلومات کا موازنہ کریں',
          desc: 'درخواست دینے سے پہلے زبان، نمائشی فیس اور اوقاتِ کار دیکھیں۔',
        },
        {
          num: '03',
          title: 'وقت کی درخواست دیں',
          desc: 'موبائل دوست سادہ فارم کے ذریعے اپنے مناسب وقت کا انتخاب کریں۔',
        },
        {
          num: '04',
          title: 'مشاورت کے لیے تیاری',
          desc: 'آئندہ مکمل ورژن میں تصدیق شدہ شیڈول اور محفوظ آن لائن مشاورت کی سہولت دستیاب ہو گی۔',
        },
      ],
      doctorSteps: [
        {
          num: '01',
          title: 'شمولیت کی درخواست جمع کریں',
          desc: 'بطور ڈاکٹر شامل ہوں کے صفحے پر اپنا شعبہ، شہر اور رابطہ نمبر درج کریں۔',
        },
        {
          num: '02',
          title: 'اسناد کی تصدیق (آئندہ مرحلہ)',
          desc: 'پروفائل شائع کرنے سے پہلے پی ایم ڈی سی/پی ایم سی رجسٹریشن کی مکمل تصدیق کی جائے گی۔',
        },
        {
          num: '03',
          title: 'فیس اور اوقات مقرر کریں',
          desc: 'اپنی سہولت کے مطابق مشاورتی فیس اور ہفتہ وار اوقاتِ کار ترتیب دیں۔',
        },
        {
          num: '04',
          title: 'علاقائی مریضوں کی خدمت کریں',
          desc: 'کوئٹہ، چمن اور گردونواح کے ان مریضوں تک پہنچیں جن کے لیے سفر مشکل ہے۔',
        },
      ],
      roadmapTitle: 'پہلے مرحلے کا دائرہ کار',
      roadmapBody:
        'موجودہ مرحلہ صرف فرنٹ اینڈ ڈیزائن، اردو اور انگریزی لے آؤٹ اور بنیادی نیویگیشن پر مشتمل ہے۔ بیک اینڈ اور سیکیورٹی کی تکمیل تک لائیو ویڈیو کال، ادائیگی اور مریضوں کا ریکارڈ شامل نہیں کیا گیا۔',
    },
    joinDoctorPage: {
      title: 'بطور ڈاکٹر شامل ہوں',
      subtitle: 'کوئٹہ اور چمن کے مریضوں تک رسائی کے لیے اسناد کی تصدیق کے ساتھ صحت آپ کے جیب میں کا حصہ بنیں۔',
      benefitsTitle: 'ڈاکٹرز کے لیے فوائد',
      benefits: [
        {
          title: 'علاقائی رسائی میں اضافہ',
          desc: 'اضافی اخراجات کے بغیر کوئٹہ، چمن اور قریبی علاقوں کے مریضوں تک پہنچیں۔',
        },
        {
          title: 'دو لسانی تعارف',
          desc: 'آپ کی پروفائل اردو اور انگریزی دونوں زبانوں میں صاف اور واضح انداز میں دکھائی جاتی ہے۔',
        },
        {
          title: 'اسناد کی مستند جانچ',
          desc: 'پروفائل شائع کرنے سے پہلے مجاز ایڈمنسٹریٹر کی جانب سے PMDC اور ڈگری کی تصدیق لازمی ہے۔',
        },
      ],
      formTitle: 'ڈاکٹر تصدیق اور آن بورڈنگ درخواست فارم',
      formSubtitle: 'تمام طبی اسناد اور دستاویزات درج کریں۔ ہر نئی درخواست ایڈمن کے جائزے تک زیرِ التواء (PENDING) رہے گی۔',
      signInGateTitle: 'درخواست جمع کرانے کے لیے سائن ان کریں',
      signInGateBody: 'اپنی درخواست کی صورتحال دیکھنے اور دستاویزات محفوظ رکھنے کے لیے گوگل اکاؤنٹ سے سائن ان کریں۔',
      signInBtn: 'درخواست کے لیے گوگل سے سائن ان کریں',
      fullName: 'مکمل نام',
      fullNamePlaceholder: 'مثلاً ڈاکٹر طارق محمود',
      phoneLabel: 'فون نمبر',
      phonePlaceholder: 'مثلاً 03180004417',
      emailLabel: 'ای میل ایڈریس',
      emailPlaceholder: 'مثلاً doctor@example.com',
      specialty: 'بنیادی طبی شعبہ',
      selectSpecialty: 'شعبہ منتخب کریں',
      city: 'پریکٹس کا شہر',
      qualificationsLabel: 'طبی تعلیمی قابلیت',
      qualificationsPlaceholder: 'مثلاً MBBS, FCPS Cardiology',
      universityLabel: 'طبی یونیورسٹی / کالج',
      universityPlaceholder: 'مثلاً بولان میڈیکل کالج کوئٹہ',
      graduationYearLabel: 'فراغت کا سال',
      graduationYearPlaceholder: 'مثلاً 2016',
      licenseLabel: 'پی ایم ڈی سی / پی ایم سی رجسٹریشن نمبر',
      licensePlaceholder: 'مثلاً PMDC-54321-B',
      experienceLabel: 'پیشہ ورانہ تجربہ',
      experiencePlaceholder: 'مثلاً 7 سال کا کلینیکل تجربہ',
      documentsLabel: 'تصدیقی دستاویزات (شناختی کارڈ، ڈگری، PMDC)',
      documentsHelp: 'اپنا شناختی کارڈ، ڈگری اور پی ایم ڈی سی سرٹیفکیٹ منسلک یا درج کریں۔ یہ دستاویزات صرف آپ اور ایڈمن کے لیے محفوظ ہیں۔',
      addDocBtn: 'دستاویز شامل کریں',
      docTypes: {
        cnic: 'شناختی کارڈ کی نقل',
        degree: 'طبی ڈگری سرٹیفکیٹ',
        pmdc: 'پی ایم ڈی سی / پی ایم سی رجسٹریشن',
        other: 'معاون دستاویز',
      },
      docNotePlaceholder: 'دستاویز کا حوالہ یا فائل نام (اختیاری)',
      removeDoc: 'ہٹائیں',
      submitBtn: 'جائزے کے لیے درخواست جمع کرائیں',
      submittingBtn: 'درخواست جمع ہو رہی ہے...',
      successTitle: 'درخواست موصول ہو گئی (حیثیت: زیرِ التواء)',
      successBody:
        'آپ کی اسناد فائر اسٹور میں محفوظ ہو گئی ہیں۔ پروفائل شائع کرنے سے پہلے ایڈمن آپ کے PMDC اور ڈگری کا جائزہ لیں گے۔',
      submitAnother: 'نئی درخواست جمع کرائیں',
      myAppsTitle: 'آپ کی جمع کردہ درخواستیں',
      statusLabels: {
        PENDING: 'ایڈمن کے جائزے کی منتظر',
        APPROVED: 'منظور شدہ اور شائع شدہ',
        REJECTED: 'مسترد شدہ',
      },
      rejectionReasonLabel: 'مسترد کرنے کی وجہ',
      deactivatedTitle: 'اکاؤنٹ غیر فعال ہے',
      deactivatedBody:
        'ایڈمنسٹریٹر کی جانب سے آپ کا اکاؤنٹ غیر فعال کر دیا گیا ہے، اس لیے آپ ڈاکٹر آن بورڈنگ درخواست جمع نہیں کرا سکتے۔',
    },
    aboutPage: {
      title: 'صحت آپ کے جیب میں کے بارے میں',
      subtitle: 'کوئٹہ اور چمن کے خاندانوں کے لیے قابلِ اعتماد طبی رہنمائی کو آسان بنانا۔',
      missionTitle: 'ہمارا مشن',
      missionBody1:
        'صحت آپ کے جیب میں کا مقصد بلوچستان، بالخصوص کوئٹہ اور چمن میں مریضوں اور ماہر ڈاکٹروں کے درمیان فاصلے کو کم کرنا ہے۔',
      missionBody2:
        'بہت سے خاندان صرف ڈاکٹر کے اوقات معلوم کرنے یا درست شعبے کا انتخاب کرنے کے لیے طویل سفر کرتے ہیں۔ ہم ایک صاف، باوقار اور دو لسانی پلیٹ فارم فراہم کرنا چاہتے ہیں جہاں ہر شہری اردو اور انگریزی میں آسانی سے معلومات حاصل کر سکے۔',
      citiesTitle: 'ابتدائی علاقائی مراکز',
      quettaTitle: 'کوئٹہ مرکز',
      quettaDesc: 'شہر اور مضافات کے رہائشیوں کے لیے 15 طبی شعبہ جات اور فیس کی واضح معلومات۔',
      chamanTitle: 'چمن مرکز',
      chamanDesc: 'چمن اور گردونواح کے لیے اردو اور مقامی زبانوں میں ماہر ڈاکٹروں تک آسان رسائی۔',
      teamTitle: 'رابطہ و انتظام',
      teamSubtitle: 'پہلے مرحلے کی رائے اور علاقائی تعاون کے لیے رابطہ کاروں سے بات کریں۔',
      stageNoticeTitle: 'ترقیاتی مرحلے کی وضاحت',
      stageNoticeBody:
        'یہ پہلا مرحلہ (فرنٹ اینڈ اور یوزر ایکسپیرینس) ہے۔ تمام ڈاکٹر کارڈز نمائشی نمونے ہیں اور کوئی حقیقی طبی ڈیٹا محفوظ نہیں کیا جاتا۔',
    },
    contactPage: {
      title: 'رابطہ کریں',
      subtitle: 'کوئٹہ اور چمن سے متعلق استفسارات کے لیے ہماری ٹیم سے رابطہ کریں۔',
      directTitle: 'براہِ راست رابطہ نمبرز',
      directSubtitle: 'شراکت داری، ڈاکٹرز کی شمولیت اور پروٹوٹائپ سے متعلق رہنمائی کے لیے دستیاب۔',
      rehanRole: 'پروجیکٹ کوآرڈینیٹر · کوئٹہ اور چمن آپریشنز',
      haiderRole: 'پروجیکٹ کوآرڈینیٹر · ڈاکٹرز اور کمیونٹی رابطہ',
      regionalTitle: 'خدمت کا دائرہ',
      regionalBody: 'ابتدائی مرحلہ کوئٹہ اور چمن، بلوچستان، پاکستان کے لیے مختص ہے۔',
      formTitle: 'پیغام بھیجیں',
      nameLabel: 'مکمل نام',
      namePlaceholder: 'آپ کا نام',
      contactLabel: 'فون نمبر یا ای میل',
      contactPlaceholder: 'مثلاً 0318-0004417',
      cityLabel: 'شہر',
      messageLabel: 'پیغام (غیر طبی استفسار)',
      messagePlaceholder: 'اپنا سوال یا رائے لکھیں (ذاتی طبی معلومات درج نہ کریں)...',
      submitBtn: 'پیغام بھیجیں',
      successTitle: 'نمائشی پیغام موصول ہوا',
      successBody: 'رابطہ کرنے کا شکریہ۔ فوری بات چیت کے لیے ریحان خان یا حیدر علی کو براہِ راست کال کریں۔',
    },
    authPage: {
      title: 'مریض پورٹل اور سائن ان',
      subtitle: 'اپنے آنے والے سیشنز، اپائنٹمنٹ ہسٹری اور محفوظ کردہ ڈاکٹرز دیکھنے کے لیے ڈیش بورڈ تک رسائی حاصل کریں۔',
      prototypeNotice:
        'مریضوں کے اکاؤنٹس فائربیس آتھنٹیکیشن کے ذریعے تصدیق ہوتے ہیں اور پروفائل فائر اسٹور میں محفوظ ہوتی ہے۔ پاس ورڈ فائر اسٹور میں محفوظ نہیں کیے جاتے۔',
      googleSignInBtn: 'گوگل کے ساتھ جاری رکھیں',
      googleSubtitle: 'اپنے ذاتی مریض ڈیش بورڈ تک رسائی کے لیے گوگل اکاؤنٹ یا نیچے ای میل اور پاس ورڈ استعمال کریں۔',
      signedInHeading: 'آپ سائن ان ہو چکے ہیں',
      goToDashboard: 'مریض ڈیش بورڈ کھولیں',
      signOutBtn: 'سائن آؤٹ کریں',
      loginTab: 'لاگ ان',
      registerTab: 'رجسٹریشن',
      patientRole: 'مریض',
      doctorRole: 'ڈاکٹر',
      fullNameLabel: 'مکمل نام',
      fullNamePlaceholder: 'اپنا مکمل نام درج کریں',
      contactLabel: 'فون نمبر یا ای میل',
      contactPlaceholder: 'مثلاً 0318-0004417',
      emailLabel: 'ای میل ایڈریس',
      emailPlaceholder: 'مثلاً patient@example.com',
      phoneLabel: 'پاکستانی موبائل نمبر',
      phonePlaceholder: 'مثلاً 03180004417 یا +923180004417',
      passwordLabel: 'پاس ورڈ',
      passwordPlaceholder: 'کم از کم 6 حروف',
      submitLogin: 'لاگ ان کریں',
      submittingLogin: 'لاگ ان ہو رہا ہے...',
      submitRegister: 'مریض اکاؤنٹ بنائیں',
      submittingRegister: 'اکاؤنٹ بنایا جا رہا ہے...',
      doctorRegistrationHint:
        'ڈاکٹر صارفین پہلے یہاں اکاؤنٹ رجسٹر کریں اور پھر بطور ڈاکٹر شامل ہوں صفحے پر PMDC اور ڈگری کی تفصیلات جمع کرائیں۔',
      goToJoinDoctor: 'بطور ڈاکٹر شامل ہوں پر جائیں',
      successTitle: 'اکاؤنٹ لاگ ان ہو گیا',
      successBodyLogin: 'آپ فائربیس کے ذریعے لاگ ان ہو چکے ہیں اور آپ کا مریض ڈیش بورڈ تیار ہے۔',
      successBodyRegister: 'آپ کا مریض اکاؤنٹ اور فائر اسٹور پروفائل کامیابی سے بن چکی ہے۔',
      resetAuth: 'اکاؤنٹ تبدیل کریں',
    },
    dashboard: {
      title: 'مریض ڈیش بورڈ',
      subtitle: 'اپنے آنے والے سیشنز، گزشتہ اپائنٹمنٹ ہسٹری اور محفوظ کردہ ڈاکٹرز کی تفصیلات دیکھیں۔',
      securityNote: 'محفوظ سیشن · آپ کا ریکارڈ صرف آپ کے تصدیق شدہ اکاؤنٹ تک محدود ہے۔',
      gateTitle: 'مریض ڈیش بورڈ کے لیے سائن ان ضروری ہے',
      gateBody: 'آپ کی رازداری کے تحفظ کے لیے اپائنٹمنٹ ہسٹری، آنے والے سیشنز اور محفوظ ڈاکٹرز صرف سائن ان کے بعد قابلِ رسائی ہیں۔',
      gateSignInBtn: 'گوگل کے ذریعے سائن ان کریں',
      emailSignInLinkBtn: 'ای میل کے ساتھ سائن ان یا رجسٹر کریں',
      signingIn: 'سائن ان ہو رہا ہے...',
      welcomePrefix: 'خوش آمدید،',
      preferredCityLabel: 'پسندیدہ شہر',
      phoneLabel: 'فون نمبر',
      phonePlaceholder: 'مثلاً 03180004417',
      savePhoneBtn: 'نمبر محفوظ کریں',
      savingPhoneBtn: 'محفوظ ہو رہا ہے...',
      phoneSavedNotice: 'پاکستانی فون نمبر آپ کی فائر اسٹور پروفائل میں محفوظ ہو گیا ہے۔',
      deactivatedTitle: 'اکاؤنٹ ایڈمنسٹریٹر کی جانب سے غیر فعال ہے',
      deactivatedBody:
        'آپ کا مریض اکاؤنٹ فی الحال غیر فعال ہے۔ اس دوران آپ نئی اپائنٹمنٹ بک نہیں کر سکتے اور نہ ہی ڈاکٹر درخواست جمع کرا سکتے ہیں۔',
      signOut: 'سائن آؤٹ',
      loadingText: 'آپ کا ڈیش بورڈ لوڈ ہو رہا ہے...',
      stats: {
        upcomingLabel: 'آنے والے سیشنز',
        historyLabel: 'اپائنٹمنٹ ہسٹری',
        savedLabel: 'محفوظ شدہ ڈاکٹرز',
      },
      tabs: {
        all: 'مکمل جائزہ',
        upcoming: 'آنے والے سیشنز',
        history: 'اپائنٹمنٹ ہسٹری',
        saved: 'محفوظ ڈاکٹرز',
      },
      upcomingTitle: 'آنے والے سیشنز',
      upcomingEmptyTitle: 'ابھی کوئی آنے والا سیشن طے نہیں ہے',
      upcomingEmptyBody: 'کوئٹہ یا چمن کے کسی ماہر ڈاکٹر کے ساتھ نمائشی سیشن بک کریں یا نمونہ سیشن شامل کریں۔',
      scheduleNewBtn: 'نیا سیشن طے کریں',
      createSampleSessionBtn: 'نمونہ آنے والا سیشن شامل کریں',
      historyTitle: 'اپائنٹمنٹ ہسٹری',
      historyEmptyTitle: 'ابھی کوئی مکمل یا منسوخ سیشن موجود نہیں',
      historyEmptyBody: 'مکمل ہونے والے یا منسوخ کیے گئے سیشنز یہاں خودکار طور پر محفوظ ہوں گے۔',
      savedTitle: 'محفوظ شدہ ڈاکٹر پروفائلز',
      savedEmptyTitle: 'ابھی کوئی ڈاکٹر محفوظ نہیں کیا گیا',
      savedEmptyBody: 'فوری رسائی کے لیے ڈاکٹر تلاش کریں صفحے سے نمائشی ڈاکٹرز محفوظ کریں۔',
      browseDoctorsBtn: 'ڈاکٹرز دیکھیں',
      actions: {
        markCompleted: 'مکمل نشان زد کریں',
        cancelSession: 'سیشن منسوخ کریں',
        markMissed: 'مس شدہ نشان زد کریں',
        reschedule: 'وقت تبدیل کریں',
        saveChanges: 'تبدیلیاں محفوظ کریں',
        cancelEdit: 'منسوخ کریں',
        viewProfile: 'پروفائل دیکھیں',
        bookSession: 'سیشن بک کریں',
        removeSaved: 'ہٹائیں',
        joinConsultation: 'ویڈیو مشاورت میں شامل ہوں',
      },
      statusLabels: {
        upcoming: 'تصدیق شدہ',
        completed: 'مکمل',
        cancelled: 'منسوخ',
        missed: 'مس شدہ',
      },
      consultationLabels: {
        sectionTitle: 'ویڈیو مشاورت',
        statusTitle: 'مشاورت کی حیثیت',
        meetingStatusTitle: 'میٹنگ کی حیثیت',
        roomLabel: 'مشاورت روم',
        timeRangeLabel: 'طے شدہ وقت',
        confirmed: 'تصدیق شدہ',
        pending: 'تصدیق کے منتظر',
        lateArrival: 'تاخیر سے آمد (وقت ابھی فعال ہے)',
        tooEarly: 'شیڈول شدہ (15 منٹ پہلے کھلے گا)',
        inProgress: 'مشاورت جاری ہے',
        missed: 'مس شدہ اپائنٹمنٹ',
        cancelled: 'منسوخ شدہ',
        completed: 'مکمل',
        meetingNotStarted: 'ابھی شروع نہیں ہوئی',
        waitingForDoctor: 'مریض تیار · ڈاکٹر کا انتظار',
        waitingForPatient: 'ڈاکٹر تیار · مریض کا انتظار',
        meetingInProgress: 'لائیو ویڈیو کال جاری ہے',
        meetingEnded: 'میٹنگ ختم ہو گئی',
        windowOpensNotice: 'شامل ہونے کا بٹن طے شدہ وقت سے 15 منٹ پہلے فعال ہو گا۔',
        demoDoctorNotice: 'یہ صرف نمائشی پروفائل ہے — لائیو ویڈیو مشاورت کے لیے تصدیق شدہ ڈاکٹر اکاؤنٹ ضروری ہے۔',
        noRecordingNotice: 'نجی مشاورت · ریکارڈنگ بذریعہ ڈیفالٹ بند ہے',
      },
      dateLabel: 'تاریخ',
      slotLabel: 'وقت',
      feeLabel: 'مشاورتی فیس',
      notesLabel: 'نوٹ',
      demoTag: 'نمائشی پروفائل',
    },
    doctorDashboard: {
      title: 'ڈاکٹر مشاورت ڈیش بورڈ',
      subtitle: 'اپنی تصدیق شدہ مریض اپائنٹمنٹس دیکھیں، مجاز Jitsi ویڈیو روم میں شامل ہوں اور مشاورت مکمل نشان زد کریں۔',
      gateTitle: 'تصدیق شدہ ڈاکٹر پروفائل ضروری ہے',
      gateBody: 'یہ ڈیش بورڈ صرف ایڈمن سے تصدیق شدہ PMDC ڈاکٹرز کے لیے مختص ہے۔ بطور ڈاکٹر شامل ہوں کے ذریعے اسناد جمع کرائیں یا منظور شدہ اکاؤنٹ سے سائن ان کریں۔',
      applyBtn: 'بطور ڈاکٹر درخواست دیں',
      patientPortalBtn: 'مریض ڈیش بورڈ پر جائیں',
      verifiedBannerTitle: 'تصدیق شدہ ڈاکٹر اکاؤنٹ فعال ہے',
      stats: {
        upcomingLabel: 'فعال / طے شدہ مشاورتیں',
        completedLabel: 'مکمل مشاورتیں',
        missedCancelledLabel: 'مس شدہ / منسوخ',
      },
      upcomingTitle: 'مریضوں کی آنے والی مشاورتیں',
      historyTitle: 'گزشتہ اور بند مشاورتیں',
      emptyUpcoming: 'اس وقت آپ کے اکاؤنٹ کے لیے کوئی آنے والی مشاورت مقرر نہیں ہے۔',
      emptyHistory: 'مکمل، مس شدہ یا منسوخ مشاورتیں یہاں ظاہر ہوں گی۔',
      patientLabel: 'مریض',
      contactLabel: 'رابطہ',
      joinBtn: 'ویڈیو مشاورت میں شامل ہوں',
      endCompleteBtn: 'مشاورت ختم کر کے مکمل نشان زد کریں',
      markMissedBtn: 'مس شدہ نشان زد کریں',
      cancelBtn: 'اپائنٹمنٹ منسوخ کریں',
    },
    consultationRoom: {
      title: 'لائیو ویڈیو مشاورت روم',
      backToDashboard: 'مریض ڈیش بورڈ پر واپس جائیں',
      backToDoctorDashboard: 'ڈاکٹر ڈیش بورڈ پر واپس جائیں',
      authorizingTitle: 'مشاورت تک رسائی کی تصدیق ہو رہی ہے...',
      authorizingBody: 'فائربیس شناخت، اپائنٹمنٹ تفویض اور مقررہ وقت کی جانچ کی جا رہی ہے۔',
      accessDeniedTitle: 'مشاورت روم تک رسائی محدود ہے',
      waitingTitle: 'انتظار اسکرین · روم منسلک ہے',
      waitingForDoctorDesc: 'آپ مشاورت روم میں داخل ہو چکے ہیں۔ براہِ کرم ڈاکٹر کے شامل ہونے تک یہاں انتظار کریں۔',
      waitingForPatientDesc: 'آپ بطور معالج ڈاکٹر مشاورت روم میں داخل ہو چکے ہیں۔ مریض کے شامل ہونے کا انتظار ہے۔',
      liveJoinedNotice: 'مریض اور ڈاکٹر دونوں مشاورت روم میں منسلک ہو چکے ہیں۔',
      noRecordingBadge: 'ریکارڈنگ بذریعہ ڈیفالٹ بند ہے',
      securityHmacNotice: 'سرور سے تیار کردہ نجی HMAC روم (ریکارڈنگ بند)۔ وضاحت: عوامی meet.jit.si خفیہ روم نام پر انحصار کرتا ہے؛ مکمل JWT روم لاک کے لیے JaaS کیز شامل کی جا سکتی ہیں۔',
      securityJaasNotice: 'دستخط شدہ RS256 Jitsi JWT کے ذریعے محفوظ (ریکارڈنگ بند؛ ڈاکٹر کے پاس ماڈریٹر کردار ہے)۔',
      dateLabel: 'اپائنٹمنٹ کی تاریخ',
      timeLabel: 'طے شدہ وقت',
      doctorLabel: 'ڈاکٹر',
      patientLabel: 'مریض',
      consultationStatusLabel: 'مشاورت کی حیثیت',
      meetingStatusLabel: 'میٹنگ کی حیثیت',
      leaveCallBtn: 'روم چھوڑیں',
      endAndCompleteBtn: 'مشاورت ختم کر کے مکمل کریں',
      endingBtn: 'مشاورت مکمل کی جا رہی ہے...',
      endedSuccessTitle: 'مشاورت مکمل ہو گئی',
      endedSuccessBody: 'ویڈیو مشاورت ختم ہو چکی ہے اور اس اپائنٹمنٹ کو مکمل نشان زد کر دیا گیا ہے۔',
      scriptErrorNotice: 'اس براؤزر فریم میں Jitsi ویڈیو انٹرفیس لوڈ نہیں ہو سکا۔ نیٹ ورک چیک کریں یا نیچے دوبارہ کوشش کریں۔',
      retryLoadBtn: 'ویڈیو کنکشن دوبارہ آزمائیں',
      openInNewTabBtn: 'محفوظ لنک کے ذریعے Jitsi کھولیں',
    },
    validation: {
      requiredName: 'براہِ کرم درست مکمل نام درج کریں (کم از کم 3 حروف)۔',
      invalidContact: 'براہِ کرم درست پاکستانی موبائل نمبر (مثلاً 03180004417) یا ای میل درج کریں۔',
      invalidPhone: 'براہِ کرم درست فون نمبر درج کریں (کم از کم 7 ہندسے)۔',
      invalidPakistaniPhone: 'براہِ کرم درست پاکستانی موبائل نمبر درج کریں (مثلاً 03180004417 یا +923180004417)۔',
      invalidEmail: 'براہِ کرم درست ای میل ایڈریس درج کریں۔',
      requiredCity: 'براہِ کرم شہر منتخب کریں۔',
      requiredSlot: 'براہِ کرم پسندیدہ وقت منتخب کریں۔',
      requiredSpecialty: 'براہِ کرم طبی شعبہ منتخب کریں۔',
      requiredQualifications: 'براہِ کرم اپنی طبی قابلیت درج کریں (مثلاً MBBS, FCPS)۔',
      requiredUniversity: 'براہِ کرم طبی یونیورسٹی کا نام درج کریں۔',
      invalidGraduationYear: 'براہِ کرم فراغت کا درست سال درج کریں (1950–2035)۔',
      requiredExperience: 'براہِ کرم پیشہ ورانہ تجربہ درج کریں۔',
      requiredLicense: 'براہِ کرم کم از کم 4 حروف کا PMDC / PMC رجسٹریشن نمبر درج کریں۔',
      requiredDocuments: 'براہِ کرم کم از کم ایک تصدیقی دستاویز شامل کریں (CNIC، ڈگری یا PMDC)۔',
      requiredMessage: 'براہِ کرم کم از کم 10 حروف پر مشتمل پیغام لکھیں۔',
      shortPassword: 'پاس ورڈ کم از کم 6 حروف کا ہونا ضروری ہے۔',
    },
    adminLogin: {
      title: 'ایڈمنسٹریٹر پورٹل لاگ ان',
      subtitle: 'صرف صحت آپ کے جیب میں کے مجاز ایڈمنسٹریٹرز کے لیے محدود رسائی۔',
      securityNote:
        'شناخت کی تصدیق سرور سائیڈ فائربیس آئی ڈی ٹوکن اور فائر اسٹور سیکیورٹی رولز کے ذریعے کی جاتی ہے۔ عام صارفین خود کو ایڈمن نہیں بنا سکتے۔',
      googleBtn: 'گوگل کے ساتھ ایڈمن سائن ان',
      verifyingBtn: 'ایڈمن کردار کی تصدیق ہو رہی ہے...',
      signedInLabel: 'لاگ ان اکاؤنٹ',
      openDashboardBtn: 'ایڈمن ڈیش بورڈ کھولیں',
      signOutBtn: 'سائن آؤٹ کریں',
      accessDeniedTitle: 'ایڈمنسٹریٹر رسائی مسترد کر دی گئی',
      accessDeniedBody:
        'آپ کا اکاؤنٹ مجاز ایڈمنسٹریٹر رجسٹری میں شامل نہیں ہے۔ براہِ کرم سائن آؤٹ کر کے مجاز ایڈمن گوگل اکاؤنٹ سے لاگ ان کریں۔',
      bootstrapTitle: 'پہلا ایڈمنسٹریٹر مقرر کرنے کا طریقہ',
      bootstrapSteps: [
        'بنیادی ایڈمنسٹریٹر ای میل (rr08312008@gmail.com) یا سرور کنفیگر شدہ ADMIN_EMAILS سرور ٹوکن تصدیق اور فائر اسٹور رولز کے ذریعے پہلے سے مجاز ہے۔',
        '/admin/login پر بنیادی ایڈمن گوگل اکاؤنٹ سے سائن ان کریں تاکہ سرور تصدیق اور /admins ریکارڈ فعال ہو سکے۔',
        'ایڈمن ڈیش بورڈ → ویب سائٹ سیٹنگز → ایڈمن رجسٹری میں جا کر کسی دوسرے تصدیق شدہ صارف کا UID اور ای میل شامل کر کے اسے ایڈمن بنایا جا سکتا ہے۔',
      ],
      backHomeBtn: 'ویب سائٹ پر واپس جائیں',
    },
    adminDashboard: {
      title: 'ایڈمن مینجمنٹ سسٹم',
      subtitle: 'ڈاکٹر درخواستوں کی منظوری، ڈاکٹر پروفائلز، مریضوں، اپائنٹمنٹس، شعبہ جات، شہروں اور سیٹنگز کا مکمل انتظام۔',
      verifiedBadge: 'سرور سے تصدیق شدہ ایڈمن',
      signOut: 'سائن آؤٹ',
      backToSite: 'مرکزی ویب سائٹ',
      sections: {
        overview: 'ڈیش بورڈ جائزہ',
        patients: 'مریضوں کا انتظام',
        doctors: 'ڈاکٹرز کا انتظام',
        applications: 'ڈاکٹر درخواستیں',
        appointments: 'اپائنٹمنٹس کا انتظام',
        specialties: 'طبی شعبہ جات',
        cities: 'شہروں کا انتظام',
        settings: 'ویب سائٹ سیٹنگز',
      },
      overview: {
        pendingApps: 'زیرِ التواء درخواستیں',
        approvedDoctors: 'منظور شدہ ڈاکٹرز',
        registeredPatients: 'رجسٹرڈ مریض',
        totalAppointments: 'کل اپائنٹمنٹس',
        upcomingAppts: 'آنے والی بکنگز',
        activeSpecialties: 'فعال شعبہ جات',
        activeCities: 'فعال شہر',
        recentAppsTitle: 'تازہ ترین ڈاکٹر درخواستیں',
        noRecentApps: 'ابھی کوئی ڈاکٹر درخواست جمع نہیں کرائی گئی۔',
      },
      applications: {
        title: 'ڈاکٹر درخواستوں کا جائزہ',
        searchPlaceholder: 'نام، ای میل، فون یا PMDC نمبر سے تلاش کریں...',
        allStatuses: 'تمام حیثیتیں',
        viewApplication: 'درخواست دیکھیں',
        approveBtn: 'منظور کر کے شائع کریں',
        rejectBtn: 'درخواست مسترد کریں',
        credentialCheckLabel:
          'میں تصدیق کرتا/کرتی ہوں کہ میں نے درخواست گزار کا PMDC نمبر، ڈگری، یونیورسٹی اور شناختی کارڈ کی دستاویزات خود چیک کر لی ہیں۔',
        defaultFeeLabel: 'ابتدائی مشاورتی فیس (روپے)',
        rejectionReasonLabel: 'مسترد کرنے کی وجہ (لازمی)',
        rejectionPlaceholder: 'نامکمل یا غیر تصدیق شدہ اسناد کی تفصیل لکھیں...',
        confirmApprove: 'منظوری کی تصدیق کر کے پروفائل شائع کریں',
        confirmReject: 'مسترد کرنے کی تصدیق کریں',
        emptyText: 'موجودہ فلٹر کے مطابق کوئی درخواست موجود نہیں۔',
        fields: {
          fullName: 'مکمل نام',
          phone: 'فون نمبر',
          email: 'ای میل',
          city: 'شہر',
          specialty: 'شعبہ',
          qualifications: 'طبی تعلیمی قابلیت',
          university: 'یونیورسٹی',
          graduationYear: 'فراغت کا سال',
          experience: 'تجربہ',
          pmdcNumber: 'PMDC رجسٹریشن نمبر',
          documents: 'جمع شدہ دستاویزات (محفوظ)',
          appliedOn: 'درخواست کی تاریخ',
          status: 'حیثیت',
        },
      },
      doctors: {
        title: 'منظور شدہ ڈاکٹرز کا انتظام',
        searchPlaceholder: 'منظور شدہ ڈاکٹرز تلاش کریں...',
        allCities: 'تمام شہر',
        allSpecialties: 'تمام شعبہ جات',
        editDoctor: 'پروفائل میں ترمیم',
        activate: 'فعال کریں',
        deactivate: 'غیر فعال کریں',
        activeStatus: 'فعال',
        inactiveStatus: 'غیر فعال',
        saveChanges: 'ڈاکٹر پروفائل محفوظ کریں',
        emptyText: 'ابھی کوئی منظور شدہ ڈاکٹر شائع نہیں ہوا۔ ڈاکٹر درخواستوں سے کسی درخواست کو منظور کریں۔',
      },
      patients: {
        title: 'رجسٹرڈ مریضوں کا انتظام',
        searchPlaceholder: 'مریض کے نام یا فون نمبر سے تلاش کریں...',
        allStatuses: 'تمام اکاؤنٹس',
        active: 'فعال',
        deactivated: 'غیر فعال',
        activateBtn: 'اکاؤنٹ فعال کریں',
        deactivateBtn: 'اکاؤنٹ غیر فعال کریں',
        inspectAppointments: 'بکنگز دیکھیں',
        privacyNote: 'صرف انتظامی جائزہ: مریضوں کی رازداری کے لیے ذاتی طبی ریکارڈ یہاں ظاہر نہیں کیا جاتا۔',
        noPhone: 'فون درج نہیں',
        emptyText: 'آپ کی تلاش کے مطابق کوئی مریض نہیں ملا۔',
      },
      appointments: {
        title: 'اپائنٹمنٹس کا انتظام',
        searchPlaceholder: 'اپائنٹمنٹ آئی ڈی، مریض یا ڈاکٹر سے تلاش کریں...',
        allStatuses: 'تمام حیثیتیں',
        idLabel: 'اپائنٹمنٹ آئی ڈی',
        patientLabel: 'مریض',
        doctorLabel: 'ڈاکٹر',
        dateTimeLabel: 'تاریخ اور وقت',
        feeLabel: 'فیس',
        statusLabel: 'حیثیت',
        manageBtn: 'حل / ترمیم',
        resolutionNoteLabel: 'ایڈمن نوٹ / حل',
        saveResolution: 'تفصیل محفوظ کریں',
        emptyText: 'کوئی اپائنٹمنٹ موجود نہیں۔',
      },
      specialties: {
        title: 'طبی شعبہ جات کا انتظام',
        seedBtn: '15 بنیادی شعبہ جات شامل کریں',
        addBtn: 'شعبہ محفوظ کریں',
        nameEn: 'نام (انگریزی)',
        nameUr: 'نام (اردو)',
        focusEn: 'طبی تفصیل (انگریزی)',
        focusUr: 'طبی تفصیل (اردو)',
        category: 'زمرہ',
        saveBtn: 'شعبہ محفوظ کریں',
      },
      cities: {
        title: 'شہروں کا انتظام',
        seedBtn: 'بنیادی شہر شامل کریں (کوئٹہ اور چمن)',
        addBtn: 'شہر شامل / اپ ڈیٹ کریں',
        nameEn: 'شہر کا نام (انگریزی)',
        nameUr: 'شہر کا نام (اردو)',
        province: 'صوبہ',
        saveBtn: 'شہر محفوظ کریں',
      },
      settings: {
        title: 'ویب سائٹ سیٹنگز',
        siteNameEn: 'ویب سائٹ کا نام (انگریزی)',
        siteNameUr: 'ویب سائٹ کا نام (اردو)',
        taglineEn: 'سلوگن (انگریزی)',
        taglineUr: 'سلوگن (اردو)',
        bannerEnabled: 'اعلان / مرمت بینر دکھائیں',
        bannerEn: 'بینر پیغام (انگریزی)',
        bannerUr: 'بینر پیغام (اردو)',
        rehanPhone: 'ریحان خان رابطہ نمبر',
        haiderPhone: 'حیدر علی رابطہ نمبر',
        saveSettingsBtn: 'ویب سائٹ سیٹنگز محفوظ کریں',
        savedNotice: 'ویب سائٹ سیٹنگز فائر اسٹور میں محفوظ ہو گئیں۔',
        adminRegistryTitle: 'ایڈمنسٹریٹر رول رجسٹری',
        adminRegistrySubtitle: 'صرف مجاز ایڈمنسٹریٹرز کسی تصدیق شدہ صارف کے UID کو ایڈمن رسائی دے یا واپس لے سکتے ہیں۔',
        grantUidLabel: 'صارف کا UID',
        grantEmailLabel: 'تصدیق شدہ گوگل ای میل',
        grantNameLabel: 'ایڈمن کا نام',
        grantBtn: 'ایڈمن رسائی دیں',
      },
    },
    footer: {
      description:
        'صحت آپ کے جیب میں — صحت کی سہولیات آپ کی دسترس میں۔ کوئٹہ اور چمن کے لیے دو لسانی ٹیلی میڈیسن پلیٹ فارم۔',
      pagesTitle: 'صفحات',
      citiesTitle: 'شامل شہر',
      contactTitle: 'براہِ راست رابطہ',
      adminPortal: 'ایڈمن پورٹل',
      stageNote: 'صحت آپ کے جیب میں · دو لسانی ٹیلی میڈیسن ڈائریکٹری اور ایڈمن مینجمنٹ سسٹم۔',
      copyright: '© 2026 صحت آپ کے جیب میں۔ جملہ حقوق محفوظ ہیں۔',
    },
  },
};
