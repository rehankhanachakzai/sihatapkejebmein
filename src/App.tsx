import { useEffect, useMemo, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { BookingModal } from './components/BookingModal';
import { DoctorProfileModal } from './components/DoctorProfileModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { VideoConsultationRoom } from './components/VideoConsultationRoom';
import { FirebaseProvider, useAuth } from './context/AuthContext';
import { TRANSLATIONS } from './data/translations';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AuthPage } from './pages/AuthPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { DoctorDashboardPage } from './pages/DoctorDashboardPage';
import { FindDoctorPage } from './pages/FindDoctorPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { JoinDoctorPage } from './pages/JoinDoctorPage';
import { SpecialtiesPage } from './pages/SpecialtiesPage';
import {
  AppointmentRecord,
  DoctorProfile,
  DoctorSearchCriteria,
  Language,
  PageId,
} from './types/healthcare';
import { pageIdToPath, pathToPageId } from './utils/adminSystem';

function getInitialConsultationId(): string | null {
  if (typeof window === 'undefined') return null;
  if (pathToPageId(window.location.pathname) !== 'consultation') return null;
  return new URLSearchParams(window.location.search).get('id');
}

function AppShell({
  language,
  onToggleLanguage,
}: {
  language: Language;
  onToggleLanguage: () => void;
}) {
  const {
    user,
    authReady,
    isDoctor,
    appointments,
    doctorAppointments,
    savedDoctors,
    websiteSettings,
    toggleSaveDoctor,
  } = useAuth();

  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? pathToPageId(window.location.pathname) : 'home'
  );
  const [activeConsultationApptId, setActiveConsultationApptId] = useState<string | null>(
    getInitialConsultationId
  );
  const [searchCriteria, setSearchCriteria] = useState<DoctorSearchCriteria>({
    query: '',
    city: 'all',
    specialty: 'all',
  });
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [bookingDoctor, setBookingDoctor] = useState<DoctorProfile | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const t = TRANSLATIONS[language];

  const savedDoctorIds = useMemo(
    () => new Set(savedDoctors.map((doc) => doc.doctorId)),
    [savedDoctors]
  );

  const activeSiteName =
    language === 'ur'
      ? websiteSettings.siteNameUr || t.brandName
      : websiteSettings.siteNameEn || t.brandName;
  const activeTagline =
    language === 'ur'
      ? websiteSettings.taglineUr || t.tagline
      : websiteSettings.taglineEn || t.tagline;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
    document.title = `${activeSiteName} — ${activeTagline}`;
  }, [language, activeSiteName, activeTagline]);

  useEffect(() => {
    const handlePopState = () => {
      const nextPage = pathToPageId(window.location.pathname);
      setCurrentPage(nextPage);
      if (nextPage === 'consultation') {
        setActiveConsultationApptId(new URLSearchParams(window.location.search).get('id'));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncBrowserRoute = (page: PageId, queryString = '') => {
    const targetPath = `${pageIdToPath(page)}${queryString}`;
    if (`${window.location.pathname}${window.location.search}` !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
  };

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    syncBrowserRoute(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJoinConsultation = (appointment: AppointmentRecord) => {
    setActiveConsultationApptId(appointment.id);
    setCurrentPage('consultation');
    syncBrowserRoute('consultation', `?id=${encodeURIComponent(appointment.id)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchDoctors = (criteria: DoctorSearchCriteria) => {
    setSearchCriteria(criteria);
    setCurrentPage('find-doctor');
    syncBrowserRoute('find-doctor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookFromProfile = (doctor: DoctorProfile) => {
    setSelectedDoctor(null);
    setBookingDoctor(doctor);
    setBookingModalOpen(true);
  };

  const handleOpenBooking = (doctor: DoctorProfile | null = null) => {
    setBookingDoctor(doctor);
    setBookingModalOpen(true);
  };

  const handleToggleSaveDoctor = async (doctor: DoctorProfile) => {
    if (!user) {
      setSelectedDoctor(null);
      handleNavigate('dashboard');
      return;
    }
    await toggleSaveDoctor(doctor);
  };

  const activeConsultationAppointment = useMemo(() => {
    if (!activeConsultationApptId) return null;
    return (
      appointments.find((a) => a.id === activeConsultationApptId) ??
      doctorAppointments.find((a) => a.id === activeConsultationApptId) ??
      null
    );
  }, [activeConsultationApptId, appointments, doctorAppointments]);

  const bannerMessage =
    language === 'ur'
      ? websiteSettings.maintenanceBannerUr.trim()
      : websiteSettings.maintenanceBannerEn.trim();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0B2545]">
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        language={language}
        onToggleLanguage={onToggleLanguage}
        t={t}
        isSignedIn={Boolean(user)}
        isDoctor={isDoctor}
      />

      {websiteSettings.maintenanceBannerEnabled && bannerMessage && (
        <div
          role="status"
          className="bg-[#0B2545] text-white text-xs sm:text-sm py-2 px-4 text-center border-b border-[#0D9488]/40"
        >
          <div className="max-w-7xl mx-auto">{bannerMessage}</div>
        </div>
      )}

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            language={language}
            t={t}
            onNavigate={handleNavigate}
            onSearchDoctors={handleSearchDoctors}
            onViewProfile={(doc) => setSelectedDoctor(doc)}
            onOpenBooking={() => handleOpenBooking(null)}
            savedDoctorIds={savedDoctorIds}
            onToggleSave={(doc) => void handleToggleSaveDoctor(doc)}
          />
        )}

        {currentPage === 'find-doctor' && (
          <FindDoctorPage
            language={language}
            t={t}
            criteria={searchCriteria}
            onChangeCriteria={setSearchCriteria}
            onViewProfile={(doc) => setSelectedDoctor(doc)}
            savedDoctorIds={savedDoctorIds}
            onToggleSave={(doc) => void handleToggleSaveDoctor(doc)}
          />
        )}

        {currentPage === 'specialties' && (
          <SpecialtiesPage
            language={language}
            t={t}
            onSelectSpecialty={handleSearchDoctors}
          />
        )}

        {currentPage === 'how-it-works' && (
          <HowItWorksPage t={t} onNavigate={handleNavigate} />
        )}

        {currentPage === 'join-doctor' && (
          <JoinDoctorPage language={language} t={t} onNavigate={handleNavigate} />
        )}

        {currentPage === 'about' && (
          <AboutPage language={language} t={t} onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && <ContactPage language={language} t={t} />}

        {currentPage === 'auth' && <AuthPage t={t} onNavigate={handleNavigate} />}

        {currentPage === 'dashboard' && (
          <DashboardPage
            language={language}
            t={t}
            onNavigate={handleNavigate}
            onViewProfile={(doc) => setSelectedDoctor(doc)}
            onOpenBooking={(doc) => handleOpenBooking(doc)}
            onJoinConsultation={handleJoinConsultation}
          />
        )}

        {currentPage === 'doctor-dashboard' && (
          <DoctorDashboardPage
            language={language}
            t={t}
            onNavigate={handleNavigate}
            onJoinConsultation={handleJoinConsultation}
          />
        )}

        {currentPage === 'consultation' && (
          <>
            {!authReady ? (
              <div className="bg-slate-50 min-h-[75vh] py-16 px-4">
                <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                  {t.consultationRoom.authorizingTitle}
                </div>
              </div>
            ) : !user || !activeConsultationAppointment ? (
              <div className="bg-slate-50 min-h-[75vh] py-16 px-4">
                <div
                  role="alert"
                  className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
                    <LockKeyhole className="w-6 h-6 text-red-700" aria-hidden="true" />
                  </div>
                  <h1 className="text-xl font-bold text-[#0B2545]">
                    {t.consultationRoom.accessDeniedTitle}
                  </h1>
                  <p className="text-sm text-slate-600">
                    {!user ? t.dashboard.gateBody : t.consultationRoom.authorizingBody}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleNavigate(user ? 'dashboard' : 'auth')}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B2545] hover:bg-[#13315C] rounded-lg cursor-pointer"
                    >
                      {user ? t.consultationRoom.backToDashboard : t.nav.login}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <VideoConsultationRoom
                appointment={activeConsultationAppointment}
                language={language}
                t={t}
                onExit={(role) =>
                  handleNavigate(role === 'doctor' ? 'doctor-dashboard' : 'dashboard')
                }
              />
            )}
          </>
        )}

        {currentPage === 'admin-login' && (
          <AdminLoginPage language={language} t={t} onNavigate={handleNavigate} />
        )}

        {currentPage === 'admin-dashboard' && (
          <AdminDashboardPage language={language} t={t} onNavigate={handleNavigate} />
        )}
      </main>

      <Footer onNavigate={handleNavigate} language={language} t={t} />

      <DoctorProfileModal
        doctor={selectedDoctor}
        language={language}
        t={t}
        onClose={() => setSelectedDoctor(null)}
        onBookRequest={handleBookFromProfile}
        isSaved={selectedDoctor ? savedDoctorIds.has(selectedDoctor.id) : false}
        onToggleSave={(doc) => void handleToggleSaveDoctor(doc)}
      />

      <BookingModal
        isOpen={bookingModalOpen}
        doctor={bookingDoctor}
        language={language}
        t={t}
        onClose={() => setBookingModalOpen(false)}
        onOpenDashboard={() => handleNavigate('dashboard')}
      />
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  return (
    <ErrorBoundary>
      <FirebaseProvider language={language}>
        <AppShell language={language} onToggleLanguage={handleToggleLanguage} />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
