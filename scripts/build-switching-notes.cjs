#!/usr/bin/env node
'use strict';

// Generate the readable, no-JavaScript notes and source list from the quiz data.
// Run: node scripts/build-switching-notes.cjs
// Check for stale generated HTML without writing: add --check.
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const dataPath = path.join(projectRoot, 'assets', 'switching', 'data.js');
const htmlPath = path.join(projectRoot, 'ccna-switching.html');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

// Notes may use paired backticks for inline commands. All content is escaped
// before adding the only supported markup: a <code> wrapper.
function noteText(value) {
  return String(value).split(/`([^`]+)`/g).map((part, index) =>
    index % 2 ? '<code>' + escapeHtml(part) + '</code>' : escapeHtml(part)
  ).join('');
}

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(label + ' must be a nonempty string.');
}

function validate(data) {
  if (!data || typeof data !== 'object') throw new Error('data.js must export the switching data object.');
  if (!Array.isArray(data.topics) || data.topics.length !== 8) throw new Error('Expected exactly eight study topics.');
  if (!Array.isArray(data.sources)) throw new Error('sources must be an array.');

  const sourceById = new Map();
  const topicIds = new Set();
  for (const [index, source] of data.sources.entries()) {
    if (!source || typeof source !== 'object') throw new Error('Invalid source at index ' + index + '.');
    requireText(source.id, 'Source ID');
    requireText(source.title, 'Source title');
    requireText(source.url, 'Source URL');
    if (sourceById.has(source.id)) throw new Error('Duplicate source ID: ' + source.id);
    let url;
    try { url = new URL(source.url); } catch (_) { throw new Error('Invalid source URL for ' + source.id + '.'); }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) {
      throw new Error('Source ' + source.id + ' must use an HTTP(S) URL without credentials.');
    }
    sourceById.set(source.id, source);
  }

  for (const [index, topic] of data.topics.entries()) {
    if (!topic || typeof topic !== 'object') throw new Error('Invalid topic at index ' + index + '.');
    requireText(topic.id, 'Topic ID');
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(topic.id)) throw new Error('Topic ID must be a simple HTML identifier: ' + topic.id);
    if (topicIds.has(topic.id)) throw new Error('Duplicate topic ID: ' + topic.id);
    topicIds.add(topic.id);
    requireText(topic.title, 'Topic title for ' + topic.id);
    requireText(topic.cue, 'Topic cue for ' + topic.id);
    if (!Array.isArray(topic.notes) || !topic.notes.length) throw new Error('Topic ' + topic.id + ' needs at least one note.');
    for (const note of topic.notes) {
      if (!note || typeof note !== 'object') throw new Error('Invalid note in ' + topic.id + '.');
      requireText(note.title, 'Note title in ' + topic.id);
      requireText(note.rule, 'Note rule in ' + topic.id);
    }
    if (!Array.isArray(topic.sourceIds)) throw new Error('Topic ' + topic.id + ' needs a sourceIds array.');
    const references = new Set();
    for (const sourceId of topic.sourceIds) {
      requireText(sourceId, 'Source reference in ' + topic.id);
      if (!sourceById.has(sourceId)) throw new Error('Unknown source reference ' + sourceId + ' in ' + topic.id + '.');
      if (references.has(sourceId)) throw new Error('Duplicate source reference ' + sourceId + ' in ' + topic.id + '.');
      references.add(sourceId);
    }
  }
  return sourceById;
}

function renderNotes(topics, sourceById) {
  return topics.map((topic, index) => {
    const source = topic.sourceIds.map(id => sourceById.get(id)).find(Boolean);
    const lines = [
      '        <article class="note-card" id="topic-' + escapeHtml(topic.id) + '">',
      '          <div class="note-heading"><span class="note-number">' + String(index + 1).padStart(2, '0') + '</span><h3>' + escapeHtml(topic.title) + '</h3></div>',
      '          <p class="topic-cue">' + noteText(topic.cue) + '</p>',
      '          <dl>'
    ];
    for (const note of topic.notes) {
      lines.push('            <div><dt>' + noteText(note.title) + '</dt><dd>' + noteText(note.rule) + '</dd></div>');
    }
    lines.push('          </dl>', '          <div class="note-footer">',
      '            <button class="topic-practice" type="button" data-topic="' + escapeHtml(topic.id) + '" aria-label="Practise this topic: ' + escapeHtml(topic.title) + '">Practise this topic →</button>');
    if (source) lines.push('            <a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Source: ' + escapeHtml(source.title) + '">Source ↗</a>');
    lines.push('          </div>', '        </article>');
    return lines.join('\n');
  }).join('\n');
}

function renderSources(sources) {
  return sources.map(source => '      <li><a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.title) + '</a></li>').join('\n');
}

function replaceRegion(html, name, generated) {
  const startMarker = '<!-- ' + name + '_START -->';
  const endMarker = '<!-- ' + name + '_END -->';
  if (html.split(startMarker).length !== 2 || html.split(endMarker).length !== 2) {
    throw new Error('Expected exactly one pair of ' + name + ' markers.');
  }
  const start = html.indexOf(startMarker) + startMarker.length;
  const end = html.indexOf(endMarker);
  if (end < start) throw new Error(name + ' markers are in the wrong order.');
  const lineStart = html.lastIndexOf('\n', end) + 1;
  const indentation = html.slice(lineStart, end);
  if (!/^[ \t]*$/.test(indentation)) throw new Error(name + '_END must be on its own line.');
  return html.slice(0, start) + '\n' + generated + '\n' + indentation + html.slice(end);
}

function build(data, html) {
  const sourceById = validate(data);
  const withNotes = replaceRegion(html, 'STUDY_NOTES', renderNotes(data.topics, sourceById));
  return replaceRegion(withNotes, 'STUDY_SOURCES', renderSources(data.sources));
}

function main() {
  const arguments_ = process.argv.slice(2);
  if (arguments_.some(argument => argument !== '--check')) throw new Error('Usage: node scripts/build-switching-notes.cjs [--check]');
  if (!fs.existsSync(dataPath)) throw new Error('assets/switching/data.js is not available yet. Run this generator after the data file is ready.');
  const data = require(dataPath);
  const before = fs.readFileSync(htmlPath, 'utf8');
  const after = build(data, before);
  if (arguments_.includes('--check')) {
    if (before !== after) throw new Error('Generated switching notes are stale. Run node scripts/build-switching-notes.cjs.');
    console.log('Switching notes are current: ' + data.topics.length + ' topics and ' + data.sources.length + ' sources.');
  } else {
    if (before !== after) fs.writeFileSync(htmlPath, after, 'utf8');
    console.log((before === after ? 'Already current: ' : 'Generated: ') + data.topics.length + ' switching note cards and ' + data.sources.length + ' sources.');
  }
}

if (require.main === module) {
  try { main(); } catch (error) { console.error('Switching notes: ' + error.message); process.exitCode = 1; }
}
module.exports = { build, validate, escapeHtml, noteText };
