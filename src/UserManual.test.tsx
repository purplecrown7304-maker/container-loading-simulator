import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import UserManual from './UserManual';
import { setUiLanguage, uiText } from './uiLanguage';
import { USER_MANUAL } from './userManualContent';

let root: Root; let host: HTMLDivElement;
const onClose = vi.fn();
beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  setUiLanguage('ko'); onClose.mockClear();
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
});
afterEach(async () => { await act(async () => root.unmount()); host.remove(); setUiLanguage('ko'); });

const dialog = () => document.querySelector<HTMLElement>('.user-manual-dialog');
const click = async (element: HTMLElement) => { await act(async () => element.click()); };
const button = (text: string) => [...document.querySelectorAll<HTMLButtonElement>('.user-manual-dialog button')].find(e => e.textContent?.includes(text))!;
async function render(open = true) { await act(async () => root.render(<UserManual open={open} onClose={onClose} />)); }

it('renders nothing while closed', async () => {
  await render(false);
  expect(dialog()).toBeNull();
});

it('opens on the first section and lists every section in the contents', async () => {
  await render();
  expect(dialog()?.getAttribute('aria-modal')).toBe('true');
  expect(dialog()?.querySelector('h3')?.textContent).toBe('시작하기');
  expect(document.querySelectorAll('.user-manual-toc button')).toHaveLength(USER_MANUAL.length);
  expect(document.querySelector('.user-manual-body')?.textContent).not.toContain('[[');
});

it('moves between sections from the contents and the pager', async () => {
  await render();
  await click(button('6단계 따라 하기'));
  expect(dialog()?.querySelector('h3')?.textContent).toBe('6단계 따라 하기');
  expect(dialog()?.querySelector('.user-manual-toc button.active')?.textContent).toContain('6단계 따라 하기');
  await click(button('결과와 3D 화면 보기'));
  expect(dialog()?.querySelector('h3')?.textContent).toBe('결과와 3D 화면 보기');
  await click(button('← 6단계 따라 하기'));
  expect(dialog()?.querySelector('h3')?.textContent).toBe('6단계 따라 하기');
});

it('names buttons with the label the app shows in the current language', async () => {
  await render();
  await click(button('6단계 따라 하기'));
  const labels = () => [...document.querySelectorAll('.user-manual-label')].map(e => e.textContent);
  expect(labels()).toContain('최종 적재 진행');
  await act(async () => setUiLanguage('en'));
  expect(dialog()?.querySelector('h3')?.textContent).toBe('The 6 steps');
  expect(labels()).toContain(uiText('최종 적재 진행'));
  expect(labels()).not.toContain('최종 적재 진행');
  expect(dialog()?.querySelector('.user-manual-body')?.textContent).not.toMatch(/[가-힣]/);
  await act(async () => setUiLanguage('vi'));
  expect(dialog()?.querySelector('h3')?.textContent).toBe('6 bước thực hiện');
});

it('closes with the close button, Escape and the last page button', async () => {
  await render();
  await click(document.querySelector<HTMLButtonElement>('.user-manual-close')!);
  await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); });
  await click(button('꼭 알아둘 점'));
  await click(document.querySelector<HTMLButtonElement>('.user-manual-pager .primary')!);
  expect(onClose).toHaveBeenCalledTimes(3);
});
