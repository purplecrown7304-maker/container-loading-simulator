import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { uiText, useUiLanguage, type UiLanguage } from './uiLanguage';
import { USER_MANUAL, type ManualText } from './userManualContent';
import './user-manual.css';

const column: Record<UiLanguage, 0 | 1 | 2> = { ko: 0, en: 1, vi: 2 };

/** Shows `[[라벨]]` as the label the app itself displays in the current language. */
function renderManualText(text: ManualText, language: UiLanguage): ReactNode[] {
  return text[column[language]].split(/(\[\[.+?\]\])/g).filter(Boolean).map((part, index) => {
    const label = /^\[\[(.+)\]\]$/.exec(part);
    return label ? <b key={index} className="user-manual-label">{uiText(label[1])}</b> : part;
  });
}

type Props = { open: boolean; onClose: () => void };

export default function UserManual({ open, onClose }: Props) {
  const language = useUiLanguage();
  const id = useId();
  const dialog = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [sectionId, setSectionId] = useState(USER_MANUAL[0].id);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [sectionId]);

  if (!open) return null;
  const index = Math.max(0, USER_MANUAL.findIndex(item => item.id === sectionId));
  const section = USER_MANUAL[index];
  const previous = USER_MANUAL[index - 1];
  const next = USER_MANUAL[index + 1];

  return createPortal(<div className="user-manual-backdrop" onPointerDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={dialog} className="user-manual-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} tabIndex={-1}>
      <header className="user-manual-header">
        <div><h2 id={`${id}-title`}>{uiText('사용 매뉴얼')}</h2><p>{uiText('처음 쓰는 분을 위한 기능별 사용 방법입니다.')}</p></div>
        <button type="button" className="user-manual-close" onClick={onClose} aria-label={uiText('사용 매뉴얼 닫기')}>×</button>
      </header>
      <div className="user-manual-layout">
        <nav className="user-manual-toc" aria-label={uiText('매뉴얼 목차')}>
          {USER_MANUAL.map((item, order) => <button key={item.id} type="button" className={item.id === section.id ? 'active' : ''}
            aria-current={item.id === section.id ? 'true' : undefined} onClick={() => setSectionId(item.id)}>
            <span aria-hidden="true">{order + 1}</span>{item.title[column[language]]}
          </button>)}
        </nav>
        <div ref={body} className="user-manual-body" tabIndex={0}>
          <h3>{section.title[column[language]]}</h3>
          {section.intro && <p className="user-manual-intro">{renderManualText(section.intro, language)}</p>}
          {section.topics.map(topic => <section key={topic.title[0]}>
            <h4>{topic.title[column[language]]}</h4>
            <ul>{topic.lines.map(line => <li key={line[0]}>{renderManualText(line, language)}</li>)}</ul>
          </section>)}
          <footer className="user-manual-pager">
            {previous ? <button type="button" onClick={() => setSectionId(previous.id)}>← {previous.title[column[language]]}</button> : <span />}
            {next ? <button type="button" className="primary" onClick={() => setSectionId(next.id)}>{next.title[column[language]]} →</button> : <button type="button" className="primary" onClick={onClose}>{uiText('닫기')}</button>}
          </footer>
        </div>
      </div>
    </div>
  </div>, document.body);
}
