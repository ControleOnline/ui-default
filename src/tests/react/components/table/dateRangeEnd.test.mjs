import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const source = fs.readFileSync(
  new URL('../../../../react/components/table/DefaultTable.dataUtils.js', import.meta.url), 'utf8');

test('the period of a list ends with the day, not at the moment the screen opened', () => {
  const start = source.indexOf('export const resolveDateRangeQuery');
  const body = source.slice(start, source.indexOf('export const resolveFilterQueryValue', start));
  assert.match(body, /useCurrentMoment: false/);
  assert.doesNotMatch(body, /useCurrentMoment: true/);
});
