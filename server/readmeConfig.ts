/**
 * Editable README content. Everything that is NOT pulled live from GitHub lives here,
 * so changing your pitch never requires touching a generator.
 */
export const README_CONFIG = {
  displayName: 'Tridip Das',
  headline: 'Software engineering student · Full-stack web developer',
  /** Shown as a status line under the intro. */
  status: 'Open to software engineering internships',
  intro:
    'Information Technology undergraduate building full-stack web applications with React and Node, ' +
    'working through data structures and algorithms daily, and shipping projects to learn how real systems fit together.',
  focus: [
    ['Building', 'Full-stack apps — React on the front, Node/Express and Spring Boot on the back'],
    ['Practising', 'Data structures & algorithms, two problems a day, with spaced revision'],
    ['Learning', 'SQL, REST API design and backend architecture'],
    ['Looking for', 'A software engineering internship and open-source projects to contribute to'],
  ] as Array<[string, string]>,
  /** Optional hand-written one-liners; GitHub's own repo description wins when it is set. */
  repoNotes: {
    medivault: 'Medical records manager — React front end, Spring Boot backend in progress',
  } as Record<string, string>,
  links: {
    github: 'https://github.com/tridipdas357-design',
    email: 'mailto:tridipdas357@gmail.com',
    // TODO: replace with your real profile URL, e.g. https://www.linkedin.com/in/<your-handle>
    linkedin: '',
  },
};
