import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Lock, Trash2, Upload } from 'lucide-react';
import type { VideoRecord } from '../utils/storage';

interface VideosSectionProps {
  isLoggedIn: boolean;
  isAdmin: boolean;
  videos: VideoRecord[];
  onUploadVideo: (title: string, file: File) => Promise<void>;
  onDeleteVideo: (id: number) => Promise<void>;
  onUnlockClick: () => void;
}

export default function VideosSection({
  isLoggedIn,
  isAdmin,
  videos,
  onUploadVideo,
  onDeleteVideo,
  onUnlockClick,
}: VideosSectionProps) {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Create stable object URLs for uploaded IndexedDB video blobs
  const videoUrls = useMemo(() => {
    return videos.map((v) => ({
      id: v.id,
      title: v.title,
      url: URL.createObjectURL(v.blob),
    }));
  }, [videos]);

  useEffect(() => {
    return () => {
      videoUrls.forEach((v) => URL.revokeObjectURL(v.url));
    };
  }, [videoUrls]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !file) return;
    setUploading(true);
    try {
      await onUploadVideo(title.trim(), file);
      setTitle('');
      setFile(null);
      setShowUpload(false);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section id="videos" className="border-t border-blue-200/70 py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d] sm:text-3xl">
            Videos
          </h2>
          <p className="mt-1 text-sm text-[#3f568a]">
            Short video walkthroughs and uploaded lesson recordings.
          </p>
        </div>

        {isLoggedIn && isAdmin && (
          <button
            type="button"
            onClick={() => setShowUpload((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bcd0f5] bg-white px-4 py-2 text-sm font-semibold text-[#1d4ed8] transition-colors hover:bg-blue-50"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            {showUpload ? 'Close upload' : 'Upload video'}
          </button>
        )}
      </div>

      {!isLoggedIn ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#bcd0f5] bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1d4ed8]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-[#0b1f4d]">
                Video lessons are gated for members
              </h3>
              <p className="mt-0.5 text-sm text-[#3f568a]">
                Sign up or log in to watch the featured TikTok lesson and local video library.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onUnlockClick}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
          >
            Sign up to unlock
          </button>
        </div>
      ) : (
        <>
          {isAdmin && showUpload && (
            <form
              onSubmit={handleUpload}
              className="mb-8 rounded-xl border border-[#bcd0f5] bg-white p-5"
            >
              <h3 className="mb-4 text-base font-bold text-[#0b1f4d]">
                Add a video lesson (saved in browser)
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="v-title" className="mb-1 block text-xs font-semibold text-[#3f568a]">
                    Lesson title
                  </label>
                  <input
                    id="v-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Loops explained in 5 minutes"
                    required
                    className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3 py-2 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="v-file" className="mb-1 block text-xs font-semibold text-[#3f568a]">
                    Video file (MP4 / WebM)
                  </label>
                  <input
                    id="v-file"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    required
                    className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3 py-1.5 text-sm text-[#0b1f4d] file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#1d4ed8]"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={uploading}
                  className="cursor-pointer rounded-lg bg-[#1d4ed8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af] disabled:opacity-60"
                >
                  {uploading ? 'Saving...' : 'Save video'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Featured TikTok Lesson Card */}
            <article className="flex flex-col justify-between rounded-xl border border-[#bcd0f5] bg-white p-5">
              <div>
                <div className="mb-2 text-xs font-medium text-[#3f568a]">
                  15 min <span aria-hidden="true">·</span> External lesson
                </div>
                <h3 className="text-lg font-bold text-[#0b1f4d]">Python lesson</h3>
                <p className="mt-1.5 text-sm text-[#3f568a]">
                  Watch this lesson on TikTok.
                </p>
              </div>
              <div className="mt-5">
                <a
                  href="https://vm.tiktok.com/ZS956Un3fKN3K-x9iRR/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
                >
                  Watch video
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* IndexedDB Uploaded Videos */}
            {videoUrls.map((vid) => (
              <article
                key={vid.id ?? vid.url}
                className="flex flex-col justify-between rounded-xl border border-[#bcd0f5] bg-white p-5"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#3f568a]">
                    <span>Uploaded lesson</span>
                    {isAdmin && vid.id !== undefined && (
                      <button
                        type="button"
                        onClick={() => onDeleteVideo(vid.id!)}
                        className="inline-flex cursor-pointer items-center gap-1 text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    )}
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-[#0b1f4d]">{vid.title}</h3>
                  <video
                    src={vid.url}
                    controls
                    className="w-full rounded-lg border border-blue-100 bg-slate-950"
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
