import { Text } from '@mantine/core';
import { Fragment, type ReactNode } from 'react';

const INLINE_PATTERN = /(\*\*[^*]+\*\*|~~[^~]+~~|`[^`]+`|_[^_]+_|\*[^*]+\*)/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(INLINE_PATTERN);

  return parts.filter(Boolean).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('~~') && part.endsWith('~~') && part.length > 4) {
      return <s key={key}>{part.slice(2, -2)}</s>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={key}>{part.slice(1, -1)}</code>;
    }
    if (
      ((part.startsWith('_') && part.endsWith('_')) ||
        (part.startsWith('*') && part.endsWith('*'))) &&
      part.length > 2
    ) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

interface MarkdownTextProps {
  text: string;
  className?: string;
}

/** Безопасный ограниченный markdown без dangerouslySetInnerHTML. */
export function MarkdownText({ text, className }: MarkdownTextProps) {
  const lines = text.split('\n');

  return (
    <Text
      component="div"
      fz={14}
      className={className}
      style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.5 }}
    >
      {lines.map((line, lineIndex) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: строки markdown не имеют стабильных идентификаторов
        <Fragment key={`line-${lineIndex}`}>
          {lineIndex > 0 ? '\n' : null}
          {renderInline(line, `line-${lineIndex}`)}
        </Fragment>
      ))}
    </Text>
  );
}
