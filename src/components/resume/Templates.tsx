import { ResumeData } from "@/types/builders";

export const ClassicTemplate = ({ data }: { data: ResumeData }) => (
  <div className="print-page mx-auto w-full max-w-[8.5in] bg-white p-12 text-[10.5pt] leading-snug text-zinc-900 shadow-paper">
    {/* Header */}
    <header className="border-b border-zinc-300 pb-4">
      <h1 className="font-display text-[28pt] font-semibold leading-none tracking-tight">
        {data.personal.fullName || "Your Name"}
      </h1>
      {data.personal.title && <p className="mt-1.5 text-[12pt] text-zinc-700">{data.personal.title}</p>}
      <p className="mt-2 text-[9pt] text-zinc-600">
        {[data.personal.email, data.personal.phone, data.personal.location, data.personal.website].filter(Boolean).join("  ·  ")}
      </p>
    </header>

    {data.personal.summary && (
      <section className="mt-5">
        <h2 className="mb-1.5 text-[10pt] font-semibold uppercase tracking-[0.15em] text-zinc-700">Summary</h2>
        <p className="text-zinc-800">{data.personal.summary}</p>
      </section>
    )}

    {data.experience.length > 0 && (
      <section className="mt-5">
        <h2 className="mb-2 text-[10pt] font-semibold uppercase tracking-[0.15em] text-zinc-700">Experience</h2>
        <div className="space-y-4">
          {data.experience.map((e) => (
            <div key={e.id}>
              <div className="flex justify-between gap-4">
                <div>
                  <p className="font-semibold">{e.role}</p>
                  <p className="text-zinc-700">{e.company}{e.location && ` · ${e.location}`}</p>
                </div>
                <p className="whitespace-nowrap text-[9pt] text-zinc-600">{e.startDate} — {e.endDate || "Present"}</p>
              </div>
              {e.bullets.length > 0 && (
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-zinc-800">
                  {e.bullets.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    )}

    {data.education.length > 0 && (
      <section className="mt-5">
        <h2 className="mb-2 text-[10pt] font-semibold uppercase tracking-[0.15em] text-zinc-700">Education</h2>
        <div className="space-y-2">
          {data.education.map((e) => (
            <div key={e.id} className="flex justify-between gap-4">
              <div>
                <p className="font-semibold">{e.school}</p>
                <p className="text-zinc-700">{e.degree}{e.field && `, ${e.field}`}</p>
              </div>
              <p className="whitespace-nowrap text-[9pt] text-zinc-600">{e.startDate} — {e.endDate}</p>
            </div>
          ))}
        </div>
      </section>
    )}

    {data.skills.length > 0 && (
      <section className="mt-5">
        <h2 className="mb-1.5 text-[10pt] font-semibold uppercase tracking-[0.15em] text-zinc-700">Skills</h2>
        <p className="text-zinc-800">{data.skills.join(" · ")}</p>
      </section>
    )}

    {data.projects.length > 0 && (
      <section className="mt-5">
        <h2 className="mb-2 text-[10pt] font-semibold uppercase tracking-[0.15em] text-zinc-700">Projects</h2>
        <div className="space-y-2">
          {data.projects.map((p) => (
            <div key={p.id}>
              <p className="font-semibold">{p.name} {p.link && <span className="font-normal text-zinc-600">— {p.link}</span>}</p>
              {p.description && <p className="text-zinc-800">{p.description}</p>}
            </div>
          ))}
        </div>
      </section>
    )}
  </div>
);

export const ModernTemplate = ({ data }: { data: ResumeData }) => (
  <div className="print-page mx-auto w-full max-w-[8.5in] bg-white p-12 text-[10.5pt] leading-snug text-zinc-900 shadow-paper">
    <header>
      <h1 className="font-display text-[32pt] font-semibold leading-none tracking-tight">{data.personal.fullName || "Your Name"}</h1>
      {data.personal.title && <p className="mt-2 text-[13pt] italic text-orange-700">{data.personal.title}</p>}
    </header>

    <div className="mt-6 grid grid-cols-3 gap-8">
      {/* Left rail */}
      <aside className="col-span-1 space-y-5 border-r border-zinc-200 pr-6 text-[9.5pt]">
        <div>
          <h3 className="mb-1.5 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Contact</h3>
          <div className="space-y-1 text-zinc-700">
            {data.personal.email && <p>{data.personal.email}</p>}
            {data.personal.phone && <p>{data.personal.phone}</p>}
            {data.personal.location && <p>{data.personal.location}</p>}
            {data.personal.website && <p className="break-all">{data.personal.website}</p>}
          </div>
        </div>
        {data.skills.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {data.skills.map((s) => <span key={s} className="rounded bg-zinc-100 px-2 py-0.5">{s}</span>)}
            </div>
          </div>
        )}
        {data.education.length > 0 && (
          <div>
            <h3 className="mb-1.5 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Education</h3>
            <div className="space-y-2">
              {data.education.map((e) => (
                <div key={e.id}>
                  <p className="font-semibold">{e.school}</p>
                  <p className="text-zinc-700">{e.degree}{e.field && `, ${e.field}`}</p>
                  <p className="text-[8.5pt] text-zinc-500">{e.startDate} — {e.endDate}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Right main */}
      <div className="col-span-2 space-y-5">
        {data.personal.summary && (
          <section>
            <h2 className="mb-1.5 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Profile</h2>
            <p>{data.personal.summary}</p>
          </section>
        )}
        {data.experience.length > 0 && (
          <section>
            <h2 className="mb-2 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Experience</h2>
            <div className="space-y-4">
              {data.experience.map((e) => (
                <div key={e.id}>
                  <p className="font-semibold">{e.role} <span className="font-normal text-zinc-600">@ {e.company}</span></p>
                  <p className="text-[9pt] text-zinc-500">{e.startDate} — {e.endDate || "Present"} · {e.location}</p>
                  {e.bullets.length > 0 && (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {e.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
        {data.projects.length > 0 && (
          <section>
            <h2 className="mb-2 text-[9pt] font-semibold uppercase tracking-[0.18em] text-orange-700">Projects</h2>
            {data.projects.map((p) => (
              <div key={p.id} className="mb-2">
                <p className="font-semibold">{p.name}</p>
                {p.description && <p>{p.description}</p>}
                {p.link && <p className="text-[9pt] text-zinc-500">{p.link}</p>}
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  </div>
);
