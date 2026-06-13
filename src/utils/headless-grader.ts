/**
 * Parses @@GRADER@@ JSON messages from serial1 output to determine
 * whether a task passed or failed. Buffers partial lines and strips
 * ANSI escape codes before parsing.
 */
export type GraderResult = { id: string; status: 'passed' | 'failed' };

export class HeadlessGrader {
  private buffer: string = '';
  public onResult: ((result: GraderResult) => void) | null = null;

  public handleSerialOutput(chunk: string) {
    this.buffer += chunk;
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

          const jsonString = match[1].trim()
            .replace(/\x1b\[[0-9;]*m/g, '')
            .replace(/\[.*?[a-zA-Z]/g, '')
            .replace(/\\"/g, '"');

          const result = JSON.parse(jsonString);
          if (result && result.id && result.status && this.onResult) {
            this.onResult(result);
          }
        } catch (e) {
          console.error("Failed to parse grader JSON from line:", line, e);
        }
      }
    }
  }
}