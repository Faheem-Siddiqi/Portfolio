/** Shared editorial changes for Shafaq's personal practice. */
export function personalizeText(text) {
  return text
    .replace(/ShafaqIqbal|ClearPath|clear[\u2014\u2013-]path/gi, 'Shafaq Iqbal')
    .replace(/Anna Keller|\bAnna\b/g, 'Shafaq Iqbal')
    .replace(/Therapist & Founder of Shafaq Iqbal/g, 'Psychologist')
    .replace(/Our team|our team/g, 'Shafaq')
    .replace(/Meet the team/g, 'Meet Shafaq')
    .replace(/We are|We’re|We're/g, 'I am')
    .replace(/we are|we’re|we're/g, 'I am')
    .replace(/We have|We’ve|We've/g, 'I have')
    .replace(/we have|we’ve|we've/g, 'I have')
    .replace(/We will|We’ll|We'll|we will|we’ll|we'll/g, 'I will')
    .replace(/We would|We’d|We'd|we would|we’d|we'd/g, 'I would')
    .replace(/\bOur\b/g, 'My')
    .replace(/\bour\b/g, 'my')
    .replace(/\bOurs\b/g, 'Mine')
    .replace(/\bours\b/g, 'mine')
    .replace(/\bWe\b|\bwe\b/g, 'I')
    .replace(/\bUs\b|\bus\b/g, 'me')
    .replace(/\s*[\u2014\u2013]\s*/g, ', ');
}
