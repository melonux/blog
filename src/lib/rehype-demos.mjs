const demoTitles = {
  'fourier-partial-sums': '傅里叶级数的部分和',
};

export function rehypeDemos({ base }) {
  const root = base.replace(/\/$/, '');

  return (tree) => {
    // Only a standalone marker in the prose becomes an embed.
    tree.children = tree.children.map((node) => {
      if (node.type !== 'element' || node.tagName !== 'p' || node.children.length !== 1) {
        return node;
      }

      const child = node.children[0];
      const marker = child.type === 'text' && child.value.trim().match(/^\[\[demo:([a-z0-9-]+)\]\]$/);
      if (!marker) return node;

      const [, id] = marker;
      if (!Object.hasOwn(demoTitles, id)) {
        return {
          type: 'element',
          tagName: 'p',
          properties: { className: ['demo-pending'] },
          children: [{ type: 'text', value: `演示待补（${id}）` }],
        };
      }

      const title = demoTitles[id];
      const href = `${root}/demos/${id}/`;
      return {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['demo-figure'] },
        children: [
          {
            type: 'element',
            tagName: 'iframe',
            properties: { src: href, title, loading: 'lazy' },
            children: [],
          },
          {
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{
              type: 'element',
              tagName: 'a',
              properties: { href },
              children: [{ type: 'text', value: '单独打开演示' }],
            }],
          },
        ],
      };
    });
  };
}
