import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { describe, expect, it } from 'vitest';

import { rehypeTaskListLabel } from './rehype-task-list-label';

// 노트 본문과 같은 체크리스트 변환(remark-gfm)을 거친 뒤 HTML로 확인한다
function render(markdown: string): string {
  return renderToStaticMarkup(
    <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeTaskListLabel]}>
      {markdown}
    </Markdown>,
  );
}

describe('rehypeTaskListLabel', () => {
  it('체크박스와 글자를 label로 묶는다 (체크 여부 유지)', () => {
    const html = render('- [ ] 할일목록1\n- [x] 할일목록2');
    expect(html).toContain('<label><input type="checkbox" disabled=""/> 할일목록1</label>');
    expect(html).toContain(
      '<label><input type="checkbox" disabled="" checked=""/> 할일목록2</label>',
    );
  });

  it('하위 목록은 label 밖에 둔다', () => {
    const html = render('- [ ] 상위\n  - [x] 하위');
    expect(html).toMatch(/<label><input[^>]*\/> 상위\s*<\/label><ul/);
    expect(html).toContain('<label><input type="checkbox" disabled="" checked=""/> 하위</label>');
  });

  it('느슨한 목록(문단 안 체크박스)도 묶는다', () => {
    const html = render('- [ ] 첫째\n\n- [x] 둘째');
    expect(html).toContain('<p><label><input type="checkbox" disabled=""/> 첫째</label></p>');
  });

  it('체크리스트가 아닌 목록은 그대로 둔다', () => {
    expect(render('- 일반 항목')).not.toContain('<label>');
  });
});
