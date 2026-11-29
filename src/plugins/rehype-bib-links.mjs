// Turns plain-text URLs inside rehype-citation bibliography entries
// (.csl-entry) into links. Run after rehype-citation.
const URL_RE = /https?:\/\/[^\s<>"]+[^\s<>".,;:)\]]/g;

function hasClass(node, name) {
  const cls = node.properties?.className;
  return Array.isArray(cls) ? cls.includes(name) : cls === name;
}

function linkify(node) {
  if (!node.children) return;
  node.children = node.children.flatMap((child) => {
    if (child.type === 'element') {
      if (child.tagName !== 'a') linkify(child);
      return [child];
    }
    if (child.type !== 'text') return [child];
    const out = [];
    let last = 0;
    for (const m of child.value.matchAll(URL_RE)) {
      if (m.index > last) out.push({ type: 'text', value: child.value.slice(last, m.index) });
      out.push({
        type: 'element',
        tagName: 'a',
        properties: { href: m[0] },
        children: [{ type: 'text', value: m[0] }],
      });
      last = m.index + m[0].length;
    }
    if (last === 0) return [child];
    if (last < child.value.length) out.push({ type: 'text', value: child.value.slice(last) });
    return out;
  });
}

function walk(node) {
  if (node.type === 'element' && hasClass(node, 'csl-entry')) return linkify(node);
  node.children?.forEach(walk);
}

function moveFootnotesBeforeBackmatter(node) {
  if (!node.children) return;
  const footnotesIndex = node.children.findIndex(
    (child) => child.type === 'element' && hasClass(child, 'footnotes'),
  );
  const backmatterIndex = node.children.findIndex(
    (child) =>
      (child.type === 'element' && hasClass(child, 'pn-backmatter')) ||
      (child.type === 'raw' && child.value?.includes('pn-backmatter')),
  );
  if (footnotesIndex !== -1 && backmatterIndex !== -1 && footnotesIndex > backmatterIndex) {
    const [footnotes] = node.children.splice(footnotesIndex, 1);
    node.children.splice(backmatterIndex, 0, footnotes);
  }
  node.children.forEach(moveFootnotesBeforeBackmatter);
}

function collectBibliography(node, entries = {}) {
  if (node.type === 'element' && hasClass(node, 'csl-entry') && node.properties?.id) {
    entries[node.properties.id.replace(/^bib-/, '')] = node;
  }
  node.children?.forEach((child) => collectBibliography(child, entries));
  return entries;
}

function cloneNode(node) {
  if (node.type === 'text') return { type: 'text', value: node.value };
  const properties = node.properties ? { ...node.properties } : undefined;
  if (properties) delete properties.id;
  return {
    ...node,
    ...(properties ? { properties } : {}),
    ...(node.children ? { children: node.children.map(cloneNode) } : {}),
  };
}

function extractCitationKeys(node, fallbackKey) {
  const keys = [];
  function scan(n) {
    if (n.type === 'element' && n.tagName === 'a') {
      const href = n.properties?.href;
      if (typeof href === 'string' && href.startsWith('#bib-')) {
        const key = href.slice('#bib-'.length);
        if (key && !keys.includes(key)) keys.push(key);
      }
    }
    n.children?.forEach(scan);
  }
  scan(node);
  return keys.length > 0 ? keys : [fallbackKey];
}

function attachCitationPopups(node, entries) {
  if (node.type === 'element' && typeof node.properties?.id === 'string') {
    const match = node.properties.id.match(/^citation--(.+?)--\d+$/);
    if (match) {
      const keys = extractCitationKeys(node, match[1]);
      const matchedEntries = keys.map((key) => entries[key]).filter(Boolean);
      if (matchedEntries.length > 0) {
        const existing = Array.isArray(node.properties.className)
          ? node.properties.className
          : node.properties.className
            ? [node.properties.className]
            : [];
        if (!existing.includes('pn-citation')) {
          node.properties.className = [...existing, 'pn-citation'];
        }
        delete node.properties.title;
        delete node.properties.dataTooltip;
        node.children = [
          ...(node.children || []),
          {
            type: 'element',
            tagName: 'span',
            properties: {
              className: ['pn-citation-popup'],
              role: 'dialog',
              ariaLabel: 'Reference details',
            },
            children: matchedEntries.map((entry) => ({
              type: 'element',
              tagName: 'span',
              properties: { className: ['pn-citation-popup-entry'] },
              children: (entry.children || []).map(cloneNode),
            })),
          },
        ];
      }
      return;
    }
  }
  node.children?.forEach((child) => attachCitationPopups(child, entries));
}

export default function rehypeBibLinks() {
  return (tree) => {
    walk(tree);
    moveFootnotesBeforeBackmatter(tree);
    attachCitationPopups(tree, collectBibliography(tree));
  };
}
