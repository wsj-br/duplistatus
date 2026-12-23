/**
 * Restored from domhandler / domutils 3.x. Node `type` strings are stable
 * across domelementtype 2 and 3, so these checks work on old and new trees.
 */

export function isTag(node) {
  return (
    node != null &&
    (node.type === 'tag' || node.type === 'script' || node.type === 'style')
  );
}

export function isCDATA(node) {
  return node != null && node.type === 'cdata';
}

export function isText(node) {
  return node != null && node.type === 'text';
}

export function isComment(node) {
  return node != null && node.type === 'comment';
}

export function isDocument(node) {
  return node != null && node.type === 'root';
}

export function hasChildren(node) {
  return node != null && Object.prototype.hasOwnProperty.call(node, 'children');
}

export function findOneChild(test, nodes) {
  return nodes.find(test);
}
