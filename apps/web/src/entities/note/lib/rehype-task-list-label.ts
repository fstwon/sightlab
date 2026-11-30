import type { Element, ElementContent, Root } from 'hast';

// 체크리스트(remark-gfm)는 <li><input type="checkbox" disabled> 글자</li>로 만들어져
// 체크박스에 이름이 없다 (스크린 리더가 무엇을 체크한 상자인지 읽지 못함, axe label 규칙).
// 체크박스와 뒤따르는 글자를 <label>로 묶어 글자가 체크박스의 이름이 되게 한다.
// 하위 목록(ul·ol)은 label 밖에 둔다. 느슨한 목록(<li><p><input> 글자</p>)도 같은 방식으로 처리한다.

const isCheckbox = (node: ElementContent): node is Element =>
  node.type === 'element' && node.tagName === 'input' && node.properties.type === 'checkbox';

const isNestedList = (node: ElementContent) =>
  node.type === 'element' && (node.tagName === 'ul' || node.tagName === 'ol');

function wrapCheckbox(container: Element): boolean {
  const start = container.children.findIndex(isCheckbox);
  if (start === -1) return false;
  const nestedAt = container.children.findIndex(
    (child, index) => index > start && isNestedList(child),
  );
  const end = nestedAt === -1 ? container.children.length : nestedAt;
  const label: Element = {
    type: 'element',
    tagName: 'label',
    properties: {},
    children: container.children.slice(start, end),
  };
  container.children.splice(start, end - start, label);
  return true;
}

function isTaskListItem(node: Element): boolean {
  const className = node.properties.className;
  return node.tagName === 'li' && Array.isArray(className) && className.includes('task-list-item');
}

function visit(node: Root | Element): void {
  for (const child of node.children) {
    if (child.type !== 'element') continue;
    if (isTaskListItem(child) && !wrapCheckbox(child)) {
      const paragraph = child.children.find(
        (item): item is Element => item.type === 'element' && item.tagName === 'p',
      );
      if (paragraph) wrapCheckbox(paragraph);
    }
    visit(child);
  }
}

// rehype 플러그인: 체크리스트 항목의 체크박스와 글자를 <label>로 묶는다
export function rehypeTaskListLabel() {
  return (tree: Root) => {
    visit(tree);
  };
}
