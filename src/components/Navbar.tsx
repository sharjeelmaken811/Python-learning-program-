interface NavbarProps {
  isLoggedIn: boolean;
  onLogout: () => void;
  onAuthClick: () => void;
}

export default function Navbar({ isLoggedIn, onLogout, onAuthClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-blue-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-bold tracking-tight text-[#0b1f4d]"
        >
          <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            className="h-8 w-8 shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#1d4ed8" />
            <text
              x="16"
              y="21"
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fontFamily="JetBrains Mono, monospace"
              fill="#ffffff"
            >
              &lt;/&gt;
            </text>
          </svg>
          <span>Python learning</span>
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm font-medium text-[#3f568a] md:flex"
        >
          <a
            href="#courses"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1d4ed8] hover:underline hover:underline-offset-4"
          >
            Courses
          </a>
          <a
            href="#videos"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1d4ed8] hover:underline hover:underline-offset-4"
          >
            Videos
          </a>
          <a
            href="#programs"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1d4ed8] hover:underline hover:underline-offset-4"
          >
            Programs
          </a>
          <a
            href="#quiz"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1d4ed8] hover:underline hover:underline-offset-4"
          >
            Quiz
          </a>
          <a
            href="#why"
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#1d4ed8] hover:underline hover:underline-offset-4"
          >
            Why us
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex shrink-0 items-center">
          {isLoggedIn ? (
            <button
              type="button"
              onClick={onLogout}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-[#0b1f4d] transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              Log out
            </button>
          ) : (
            <button
              type="button"
              onClick={onAuthClick}
              className="shrink-0 cursor-pointer whitespace-nowrap rounded-lg bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
            >
              Sign up
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
