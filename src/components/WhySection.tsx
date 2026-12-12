export default function WhySection() {
  const pillars = [
    {
      num: '01',
      title: 'Easy lessons',
      desc: 'Short, clear explanations with no confusing jargon so every concept clicks right away.',
    },
    {
      num: '02',
      title: 'Practice first',
      desc: 'Write and execute code immediately after every concept with 50+ guided Python examples.',
    },
    {
      num: '03',
      title: 'Learn at your pace',
      desc: 'Open anytime on desktop or phone, revisit code folders, and verify mastery with 3 quizzes.',
    },
  ];

  return (
    <section id="why" className="border-t border-blue-200/70 py-14">
      <div className="mb-7">
        <h2 className="text-2xl font-bold tracking-tight text-[#0b1f4d] sm:text-3xl">
          Why Python learning?
        </h2>
        <p className="mt-1 text-sm text-[#3f568a]">
          Designed for beginners and students who prefer clarity over fluff.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {pillars.map((item) => (
          <div
            key={item.num}
            className="rounded-xl border border-[#bcd0f5] bg-white p-6"
          >
            <div className="font-mono text-xs font-semibold text-[#1d4ed8] tabular-nums">
              {item.num}
            </div>
            <h3 className="mt-2 text-lg font-bold text-[#0b1f4d]">{item.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#3f568a]">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
