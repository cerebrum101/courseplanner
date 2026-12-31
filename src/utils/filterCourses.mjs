/**
 * Which courses the dashboard lists, and what to say when it lists none.
 *
 * The list is filtered three ways: the catalogue's "recent" flag, the Spring
 * 2027 switch, and either the search term or the suggestion set. An empty
 * result is a normal state (a typo, a term with no match, no prerequisites met
 * yet), so the copy for it lives here too and is unit-tested rather than
 * improvised in the component.
 */

export const matchesTerm = (course, term) => {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  const aliases = course.aliases || [];
  return aliases.some((a) => a.toLowerCase().includes(q)) ||
    (course.courseName || '').toLowerCase().includes(q) ||
    (course.courseCode || '').toLowerCase().includes(q);
};

export const filterCourses = (courses, { term = '', springOnly = false, suggestedCodes = null } = {}) => {
  return courses.filter((course) => {
    if (!course.recent) return false;
    if (springOnly && !course.AVAILABLE_SPRING_2027) return false;
    if (suggestedCodes) return suggestedCodes.has(course.courseCode);
    return matchesTerm(course, term);
  });
};

/**
 * The empty state for the current filter, or null when there is something to
 * show. `springOnly` and `term` are named in the copy when they are the reason
 * the list is empty, so the user knows which switch to flip.
 */
export const TERM_IN_TITLE = 40;

/** The term as it can appear in a sentence: trimmed, and cut before it wrecks the layout. */
export const shortTerm = (term, limit = TERM_IN_TITLE) => {
  const q = term.trim();
  return q.length > limit ? `${q.slice(0, limit)}…` : q;
};

export const emptyState = ({ term = '', springOnly = false, suggestions = false } = {}) => {
  if (suggestions) {
    return {
      title: 'No suggestions yet',
      hint: springOnly
        ? 'Suggestions are courses whose prerequisites your plan already meets. Try turning the Spring 2027 switch off, or add a course first.'
        : 'Suggestions are courses whose prerequisites your plan already meets. Add a course to the canvas and the next ones open up.',
      action: null,
    };
  }
  const q = shortTerm(term);
  if (q) {
    return {
      title: `No course matches “${q}”`,
      hint: springOnly
        ? 'The Spring 2027 switch is on, so courses taught in other terms are hidden. Try turning it off, or search for another code or name.'
        : 'Search by course code (MATH 162), an alias, or part of the course name.',
      action: 'Clear search',
    };
  }
  return {
    title: 'Nothing to show for this filter',
    hint: springOnly
      ? 'No courses in the catalogue are scheduled for Spring 2027. Turn the switch off to see everything.'
      : 'Change the filter to see courses.',
    action: null,
  };
};

/** "1,032 courses" / "12 matches" / "12 suggested" — the list's size, in words. */
export const countLabel = (count, { term = '', suggestions = false } = {}) => {
  const n = count.toLocaleString('en-US');
  if (suggestions) return count === 1 ? '1 suggested course' : `${n} suggested courses`;
  if (term.trim()) return count === 1 ? '1 match' : `${n} matches`;
  return count === 1 ? '1 course' : `${n} courses`;
};
