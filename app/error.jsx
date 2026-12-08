'use client';

export default function ErrorPage({reset}) {
  return <main className="site-error-page">
    <p>Shafaq Iqbal · Psychologist</p>
    <h1>A little pause.</h1>
    <p>This page could not load just now. You can try again when you are ready.</p>
    <button onClick={reset}>Try again</button>
  </main>;
}
