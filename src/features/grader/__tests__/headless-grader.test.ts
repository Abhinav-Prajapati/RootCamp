import { beforeEach,describe, expect, it, vi } from 'vitest';

import { type GraderResult, HeadlessGrader } from '../headless-grader';

describe('HeadlessGrader', () => {
  let grader: HeadlessGrader;
  let results: GraderResult[];

  beforeEach(() => {
    grader = new HeadlessGrader();
    results = [];
    grader.onResult = (r) => results.push(r);
  });

  it('parses a clean passed result', () => {
    grader.handleSerialOutput('@@GRADER@@{"id":"task-1","status":"passed"}\n');
    expect(results).toEqual([{ id: 'task-1', status: 'passed' }]);
  });

  it('parses a clean failed result', () => {
    grader.handleSerialOutput('@@GRADER@@{"id":"task-2","status":"failed"}\n');
    expect(results).toEqual([{ id: 'task-2', status: 'failed' }]);
  });

  it('strips ANSI escape codes before parsing', () => {
    grader.handleSerialOutput(
      '\x1b[32m@@GRADER@@{"id":"ansi-task","status":"passed"}\x1b[0m\n'
    );
    expect(results).toEqual([{ id: 'ansi-task', status: 'passed' }]);
  });

  it('buffers partial lines across multiple chunks', () => {
    grader.handleSerialOutput('@@GRADER@@{"id":');
    expect(results).toHaveLength(0);

    grader.handleSerialOutput('"chunked","status":"passed"}\n');
    expect(results).toEqual([{ id: 'chunked', status: 'passed' }]);
  });

  it('handles multiple results in a single chunk', () => {
    grader.handleSerialOutput(
      '@@GRADER@@{"id":"a","status":"passed"}\n' +
      '@@GRADER@@{"id":"b","status":"failed"}\n'
    );
    expect(results).toEqual([
      { id: 'a', status: 'passed' },
      { id: 'b', status: 'failed' },
    ]);
  });

  it('ignores lines without @@GRADER@@ marker', () => {
    grader.handleSerialOutput('just some regular terminal output\n');
    grader.handleSerialOutput('login: root\n');
    expect(results).toHaveLength(0);
  });

  it('does not crash on malformed JSON', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    grader.handleSerialOutput('@@GRADER@@{broken json\n');
    expect(results).toHaveLength(0);
    consoleSpy.mockRestore();
  });

  it('does not fire when onResult is null', () => {
    grader.onResult = null;
    grader.handleSerialOutput('@@GRADER@@{"id":"x","status":"passed"}\n');
    // No crash, no result — just silently ignored
    expect(results).toHaveLength(0);
  });

  it('ignores grader JSON missing required fields', () => {
    grader.handleSerialOutput('@@GRADER@@{"id":"no-status"}\n');
    expect(results).toHaveLength(0);

    grader.handleSerialOutput('@@GRADER@@{"status":"passed"}\n');
    expect(results).toHaveLength(0);
  });

  it('handles data arriving one byte at a time', () => {
    const line = '@@GRADER@@{"id":"byte","status":"passed"}\n';
    for (const char of line) {
      grader.handleSerialOutput(char);
    }
    expect(results).toEqual([{ id: 'byte', status: 'passed' }]);
  });

  it('preserves incomplete trailing data for next chunk', () => {
    grader.handleSerialOutput('@@GRADER@@{"id":"first","status":"passed"}\npartial');
    expect(results).toHaveLength(1);

    // The "partial" is still in the buffer — complete it
    grader.handleSerialOutput(' line that is not grader\n');
    // Should not produce a new result since it's not a grader line
    expect(results).toHaveLength(1);
  });
});
