import { useEffect, useState } from 'react';
import AccountPanel from './components/AccountPanel';
import CoursesSection from './components/CoursesSection';
import HeroSection from './components/HeroSection';
import Navbar from './components/Navbar';
import ProgramsSection from './components/ProgramsSection';
import PythonRunnerModal from './components/PythonRunnerModal';
import QuizSection from './components/QuizSection';
import VideosSection from './components/VideosSection';
import WhySection from './components/WhySection';
import {
  addStoredVideo,
  deleteStoredVideo,
  getCustomCourses,
  getQuizScores,
  getSession,
  getUsers,
  isAdminSession,
  loadStoredVideos,
  saveCustomCourses,
  saveQuizScore,
  setSession,
  type QuizBestScores,
  type StoredCourse,
  type UsersMap,
  type VideoRecord,
} from './utils/storage';

interface RunnerTarget {
  title: string;
  code: string;
  sampleOutput?: string;
}

export default function App() {
  const [users, setUsers] = useState<UsersMap>(() => getUsers());
  const [sessionEmail, setSessionEmail] = useState<string | null>(() => getSession());
  const [customCourses, setCustomCourses] = useState<StoredCourse[]>(() => getCustomCourses());
  const [videos, setVideos] = useState<VideoRecord[]>([]);
  const [bestScores, setBestScores] = useState<Partial<QuizBestScores>>(() =>
    getQuizScores(getSession())
  );
  const [runnerTarget, setRunnerTarget] = useState<RunnerTarget | null>(null);

  const isLoggedIn = Boolean(sessionEmail && users[sessionEmail]);
  const isAdmin = isAdminSession(sessionEmail, users);
  const userName = sessionEmail && users[sessionEmail] ? users[sessionEmail].name : undefined;

  useEffect(() => {
    loadStoredVideos().then(setVideos);
  }, []);

  const scrollToAccount = () => {
    document.getElementById('account')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStartClick = () => {
    if (isLoggedIn) {
      document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      scrollToAccount();
    }
  };

  const handleAuthChange = (newSession: string | null, newUsers: UsersMap) => {
    setSessionEmail(newSession);
    setUsers(newUsers);
    setBestScores(getQuizScores(newSession));
  };

  const handleLogout = () => {
    setSession(null);
    setSessionEmail(null);
    setBestScores({});
  };

  const handleAddCourse = (course: Omit<StoredCourse, 'id'>) => {
    const next: StoredCourse[] = [
      ...customCourses,
      { ...course, id: `custom-${Date.now()}` },
    ];
    setCustomCourses(next);
    saveCustomCourses(next);
  };

  const handleDeleteCourse = (index: number) => {
    const next = customCourses.filter((_, i) => i !== index);
    setCustomCourses(next);
    saveCustomCourses(next);
  };

  const handleUploadVideo = async (title: string, file: File) => {
    const saved = await addStoredVideo(title, file);
    if (saved) {
      setVideos((prev) => [...prev, saved]);
    }
  };

  const handleDeleteVideo = async (id: number) => {
    await deleteStoredVideo(id);
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  const handleTestCompleted = (testId: 't1' | 't2' | 't3', score: number) => {
    saveQuizScore(sessionEmail, testId, score);
    setBestScores(getQuizScores(sessionEmail));
  };

  return (
    <div className="min-h-screen">
      <Navbar
        isLoggedIn={isLoggedIn}
        onLogout={handleLogout}
        onAuthClick={scrollToAccount}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <HeroSection
          isLoggedIn={isLoggedIn}
          userName={userName}
          onStartClick={handleStartClick}
        />

        <CoursesSection
          customCourses={customCourses}
          isAdmin={isAdmin}
          onAddCourse={handleAddCourse}
          onDeleteCourse={handleDeleteCourse}
          onRunStarter={(title, code) =>
            setRunnerTarget({ title: `${title} — Starter`, code })
          }
        />

        <WhySection />

        <VideosSection
          isLoggedIn={isLoggedIn}
          isAdmin={isAdmin}
          videos={videos}
          onUploadVideo={handleUploadVideo}
          onDeleteVideo={handleDeleteVideo}
          onUnlockClick={scrollToAccount}
        />

        <ProgramsSection
          isLoggedIn={isLoggedIn}
          onRunProgram={(title, code, sampleOutput) =>
            setRunnerTarget({ title, code, sampleOutput })
          }
          onUnlockClick={scrollToAccount}
        />

        <QuizSection
          isLoggedIn={isLoggedIn}
          bestScores={bestScores}
          onTestCompleted={handleTestCompleted}
          onUnlockClick={scrollToAccount}
        />

        <AccountPanel
          sessionEmail={sessionEmail}
          users={users}
          isAdmin={isAdmin}
          onAuthChange={handleAuthChange}
        />
      </main>

      <footer className="border-t border-blue-200/70 bg-white/80 py-7 text-center text-sm text-[#3f568a]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          © 2026 Python learning.com <span aria-hidden="true">·</span> Created by Sharjeel Maken
        </div>
      </footer>

      {runnerTarget && (
        <PythonRunnerModal
          title={runnerTarget.title}
          initialCode={runnerTarget.code}
          sampleOutput={runnerTarget.sampleOutput}
          onClose={() => setRunnerTarget(null)}
        />
      )}
    </div>
  );
}
