import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Play, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_COURSES, type CourseItem } from '../data/courses';
import type { StoredCourse } from '../utils/storage';

interface CoursesSectionProps {
  customCourses: StoredCourse[];
  isAdmin: boolean;
  onAddCourse: (course: Omit<StoredCourse, 'id'>) => void;
  onDeleteCourse: (index: number) => void;
  onRunStarter: (title: string, code: string) => void;
}

export default function CoursesSection({
  customCourses,
  isAdmin,
  onAddCourse,
  onDeleteCourse,
  onRunStarter,
}: CoursesSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [level, setLevel] = useState('Beginner');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const allCourses: Array<CourseItem & { customIndex?: number }> = [
    ...DEFAULT_COURSES,
    ...customCourses.map((c, idx) => ({
      id: c.id || `custom-${idx}`,
      level: c.level,
      title: c.title,
      desc: c.desc,
      lessons: [
        '01. Concept overview & syntax walkthrough',
        '02. Guided practice example',
      ],
      starterCode: `print("Studying ${c.title.replace(/"/g, '')}")`,
      isCustom: true,
      customIndex: idx,
    })),
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    onAddCourse({
      level: level.trim() || 'Beginner',
      title: title.trim(),
      desc: desc.trim(),
    });
    setTitle('');
    setDesc('');
    setShowForm(false);
  };

  return (
    <section id="courses" className="border-t border-blue-200/70 py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d] sm:text-3xl">
            Courses
          </h2>
          <p className="mt-1 text-sm text-[#3f568a]">
            Structured tracks from first print statement to full Python applications.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#bcd0f5] bg-white px-4 py-2 text-sm font-semibold text-[#1d4ed8] transition-colors hover:bg-blue-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showForm ? 'Close form' : 'Add course'}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-[#bcd0f5] bg-white p-5"
        >
          <h3 className="mb-4 text-base font-bold text-[#0b1f4d]">Add a new course</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="c-level" className="mb-1 block text-xs font-semibold text-[#3f568a]">
                Level
              </label>
              <select
                id="c-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3 py-2 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Projects">Projects</option>
              </select>
            </div>
            <div>
              <label htmlFor="c-title" className="mb-1 block text-xs font-semibold text-[#3f568a]">
                Course title
              </label>
              <input
                id="c-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Python Automation"
                required
                className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3 py-2 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-desc" className="mb-1 block text-xs font-semibold text-[#3f568a]">
                Short description
              </label>
              <input
                id="c-desc"
                type="text"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Scripts, folders and CSV tasks"
                required
                className="w-full rounded-lg border border-[#bcd0f5] bg-white px-3 py-2 text-sm text-[#0b1f4d] focus:border-[#1d4ed8] focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#1d4ed8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e40af]"
            >
              Save course
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {allCourses.map((course) => {
          const isOpen = expandedId === course.id;
          return (
            <article
              key={course.id}
              className="flex flex-col justify-between rounded-xl border border-[#bcd0f5] bg-white p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-[#3f568a]">
                  <span>
                    {course.level} <span aria-hidden="true">·</span> {course.lessons.length} lessons
                  </span>
                  {course.isCustom && isAdmin && course.customIndex !== undefined && (
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.customIndex!)}
                      aria-label={`Delete ${course.title}`}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  )}
                </div>

                <h3 className="text-lg font-bold text-[#0b1f4d]">{course.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3f568a]">{course.desc}</p>

                {isOpen && (
                  <div className="mt-4 border-t border-blue-100 pt-4">
                    <div className="mb-2 text-xs font-semibold text-[#0b1f4d]">
                      Lesson outline
                    </div>
                    <ul className="space-y-1.5 text-xs text-[#3f568a]">
                      {course.lessons.map((lesson) => (
                        <li key={lesson}>{lesson}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-blue-100 pt-3.5">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : course.id)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#3f568a] hover:text-[#0b1f4d]"
                >
                  {isOpen ? (
                    <>
                      Hide syllabus <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      View syllabus <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onRunStarter(course.title, course.starterCode)}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1d4ed8] transition-colors hover:bg-blue-100"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  Try code
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
