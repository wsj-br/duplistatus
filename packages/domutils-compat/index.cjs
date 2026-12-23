'use strict';

const upstream = require('domutils-upstream');

function isTag(node) {
  return (
    node != null &&
    (node.type === 'tag' || node.type === 'script' || node.type === 'style')
  );
}

function isCDATA(node) {
  return node != null && node.type === 'cdata';
}

function isText(node) {
  return node != null && node.type === 'text';
}

function isComment(node) {
  return node != null && node.type === 'comment';
}

function isDocument(node) {
  return node != null && node.type === 'root';
}

function hasChildren(node) {
  return node != null && Object.prototype.hasOwnProperty.call(node, 'children');
}

function findOneChild(test, nodes) {
  return nodes.find(test);
}

module.exports = {
  ...upstream,
  findOneChild,
  hasChildren,
  isCDATA,
  isComment,
  isDocument,
  isTag,
  isText,
};
