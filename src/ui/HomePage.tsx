import { DemoCubeCanvas } from '../scene/DemoCubeCanvas';

export function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-6 py-12 text-ink">
      <div className="flex max-w-xl flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          The Journey of a URL
        </h1>
        <p className="text-base text-ink/75">
          Interactive 3D web engineering &amp; networking simulator — Phase 1 Foundation
        </p>
        <DemoCubeCanvas />
      </div>
    </main>
  );
}
