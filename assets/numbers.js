export function groupWideNumbers(scope) {
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT),
    nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (
      n.parentElement &&
      !n.parentElement.closest('input,textarea,option,script,style,.digit-run') &&
      (/[\u00a0\u202f]\d{3}[\u00a0\u202f]\d{3}/.test(n.nodeValue) ||
        (n.parentElement.closest('.equation strong') && /[\u00a0\u202f]\d{3}/.test(n.nodeValue)))
    )
      nodes.push(n);
  }
  for (const node of nodes) {
    const str = node.nodeValue,
      rx = /[−-]?\d{1,3}(?:[\u00a0\u202f]\d{3})+(?:,\d{2})?(?:[\u00a0\u202f]₽|%)/g;
    let cursor = 0,
      found = false,
      frag = document.createDocumentFragment(),
      m;
    while ((m = rx.exec(str))) {
      found = true;
      frag.append(str.slice(cursor, m.index));
      const grouped = m[0].replace(/[\u00a0\u202f]₽$/, '_₽').split(/[\u00a0\u202f]/),
        run = document.createElement('span');
      run.className = 'digit-run';
      grouped.forEach((g, i) => {
        if (i) run.append(' ');
        const part = document.createElement('span');
        part.className = 'digit-group';
        part.textContent = g.replace('_₽', ' ₽');
        run.append(part);
      });
      frag.append(run);
      cursor = m.index + m[0].length;
    }
    if (found) {
      frag.append(str.slice(cursor));
      node.replaceWith(frag);
    }
  }
}
