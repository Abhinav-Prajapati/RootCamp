/**
 * @file headless-grader.ts
 * @description Parses serial output from the emulator to detect grading results.
 * Looks for lines containing @@GRADER@@ markers and extracts JSON payloads
 * with task id and pass/fail status.
 */

export type GraderResult = { id: string; status: 'passed' | 'failed' };

export class HeadlessGrader {
  private buffer: string = '';
  private onResultCallback: (result: GraderResult) => void;

  constructor(onResult: (result: GraderResult) => void) {
    this.onResultCallback = onResult;
  }

  public handleSerialOutput(char: string) {
    this.buffer += char;
    if (this.buffer.includes('\n')) {
      this.processBuffer();
    }
  }

  private processBuffer() {
    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.includes('@@GRADER@@')) {
        try {
          const match = line.match(/@@GRADER@@({.*})/);
          if (!match || !match[1]) continue;

          let jsonString = match[1].trim();
          jsonString = jsonString.replace(/\x1b\[[0-9;]*m/g, '').replace(/\[.*?[a-zA-Z]/g, '');
          jsonString = jsonString.replace(/\\"/g, '"');

          const result = JSON.parse(jsonString);

          if (result && result.id && result.status) {
            this.onResultCallback(result);
          }
        } catch (e) {
          console.error("Failed to parse grader JSON from line:", line, e);
        }
      }
    }
  }
}
