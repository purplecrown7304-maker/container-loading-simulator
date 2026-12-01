// @vitest-environment node
import { expect, it } from 'vitest';
import { manualLabels, USER_MANUAL, type ManualText } from './userManualContent';
import { uiMessages } from './uiMessages';

function texts(): ManualText[] {
  return USER_MANUAL.flatMap(section => [
    section.title, ...(section.intro ? [section.intro] : []),
    ...section.topics.flatMap(topic => [topic.title, ...topic.lines]),
  ]);
}

it('quotes only on-screen labels that the UI catalog can show in every language', () => {
  expect(manualLabels().filter(label => !uiMessages[label])).toEqual([]);
});

it('has Korean, English and Vietnamese copy for every line', () => {
  for (const text of texts()) {
    expect(text).toHaveLength(3);
    for (const value of text) expect(value.trim().length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(text[0])).toBe(true);
  }
});

it('quotes the same labels in all three languages of a line', () => {
  const labels = (value: string) => [...value.matchAll(/\[\[(.+?)\]\]/g)].map(match => match[1]).sort();
  for (const text of texts()) {
    expect(labels(text[1])).toEqual(labels(text[0]));
    expect(labels(text[2])).toEqual(labels(text[0]));
  }
});

it('keeps Korean out of the translated copy except inside quoted labels and language names', () => {
  const stray = texts().flatMap(text => [text[1], text[2]])
    .map(value => value.replace(/\[\[.+?\]\]/g, '').replace(/한국어/g, ''))
    .filter(value => /[가-힣]/.test(value));
  expect(stray).toEqual([]);
});

it('gives every section a unique id', () => {
  const ids = USER_MANUAL.map(section => section.id);
  expect(new Set(ids).size).toBe(ids.length);
});
