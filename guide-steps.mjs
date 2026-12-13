// Line numbers refer to the pinned Ticket Bus revision. The builder checks every anchor.
export function step(file, title, ...pairs) {
  const points = [];
  for (let i = 0; i < pairs.length; i += 2) {
    const [label, explanation] = pairs[i+1].split('|');
    if (!explanation) throw Error(title + ' · ' + pairs[i]);
    points.push([pairs[i], label, explanation]);
  }
  return { file, title, context: points[0][2], points };
}
