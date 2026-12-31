import test from 'node:test';
import assert from 'node:assert/strict';
import { filterCourses, emptyState, countLabel, matchesTerm, shortTerm, TERM_IN_TITLE } from '../src/utils/filterCourses.mjs';

const course = (over = {}) => ({
  courseCode: 'MATH 162', courseName: 'Calculus II', aliases: ['MATH 162', 'MATH162'],
  recent: true, AVAILABLE_SPRING_2027: true, ...over,
});

test('an empty term keeps every recent course', () => {
  const rows = filterCourses([course(), course({ courseCode: 'PHYS 161', aliases: ['PHYS 161'] })]);
  assert.equal(rows.length, 2);
});

test('a course that is not recent never appears', () => {
  assert.equal(filterCourses([course({ recent: false })]).length, 0);
});

test('search matches an alias, the code and the name, case-insensitively', () => {
  const rows = [course()];
  for (const term of ['math162', 'MATH 162', 'calculus', 'CALC']) {
    assert.equal(filterCourses(rows, { term }).length, 1, term);
  }
  assert.equal(filterCourses(rows, { term: 'zzzzz' }).length, 0);
});

test('the spring switch hides courses taught in other terms', () => {
  const rows = [course(), course({ courseCode: 'HIST 100', aliases: ['HIST 100'], AVAILABLE_SPRING_2027: false })];
  assert.equal(filterCourses(rows).length, 2);
  assert.equal(filterCourses(rows, { springOnly: true }).length, 1);
});

test('suggestion mode ignores the search term and follows the set', () => {
  const rows = [course(), course({ courseCode: 'PHYS 161', aliases: ['PHYS 161'] })];
  const only = filterCourses(rows, { term: 'zzz', suggestedCodes: new Set(['PHYS 161']) });
  assert.deepEqual(only.map((c) => c.courseCode), ['PHYS 161']);
});

test('whitespace is not a search term', () => {
  assert.equal(matchesTerm(course(), '   '), true);
});

test('the empty state names the term that matched nothing', () => {
  const state = emptyState({ term: 'zzzzz' });
  assert.match(state.title, /zzzzz/);
  assert.equal(state.action, 'Clear search');
});

test('the empty state blames the spring switch when it is on', () => {
  const state = emptyState({ term: 'zzzzz', springOnly: true });
  assert.match(state.hint, /Spring 2027 switch/);
});

test('suggestions with none yet say how suggestions work', () => {
  const state = emptyState({ suggestions: true });
  assert.equal(state.title, 'No suggestions yet');
  assert.match(state.hint, /prerequisites/);
  assert.equal(state.action, null);
});

test('the count label follows the mode', () => {
  assert.equal(countLabel(1032), '1,032 courses');
  assert.equal(countLabel(1), '1 course');
  assert.equal(countLabel(12, { term: 'math' }), '12 matches');
  assert.equal(countLabel(3, { suggestions: true }), '3 suggested courses');
});

test('a very long term is cut before it can break the layout', () => {
  const long = 'quantum'.repeat(12);
  const state = emptyState({ term: long });
  const shown = state.title.slice(state.title.indexOf('“') + 1, state.title.lastIndexOf('”'));
  assert.equal(shown.length, TERM_IN_TITLE + 1); // the cut plus the ellipsis
  assert.ok(shown.endsWith('…'));
  assert.ok(state.title.length < 80);
});

test('a short term is shown whole', () => {
  assert.equal(shortTerm('  zzzzz  '), 'zzzzz');
});
