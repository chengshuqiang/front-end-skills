import { stdout } from 'node:process';
import { style, symbol } from './ansi.ts';
import { BAR_WIDTH, MIN_PAINT_INTERVAL } from './constant.ts';

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

/**
 * 单行原地刷新的安装进度条。
 * 非 TTY（CI / 管道）时自动降级为静默，只输出最终结果。
 */
export class ProgressBar {
  private done = 0;
  private lastPaintAt = 0;
  private readonly startedAt = Date.now();
  private readonly enabled: boolean;

  constructor(
    private readonly total: number,
    private readonly title: string
  ) {
    this.enabled = Boolean(stdout.isTTY) && !process.env.CI;
  }

  advance(label: string, step = 1): void {
    this.done = Math.min(this.done + step, this.total);
    this.paint(label);
  }

  finish(message?: string): void {
    if (!this.enabled) {
      if (message) stdout.write(`${message}\n`);
      return;
    }
    this.paint(message ?? this.title, true);
    stdout.write('\n');
  }

  private paint(label: string, force = false): void {
    if (!this.enabled || this.total <= 0) return;
    const now = Date.now();
    if (!force && now - this.lastPaintAt < MIN_PAINT_INTERVAL) return;
    this.lastPaintAt = now;

    const ratio = Math.min(this.done / this.total, 1);
    const filled = Math.round(ratio * BAR_WIDTH);
    const bar = `${style.green(symbol.barFilled.repeat(filled))}${style.dim(
      symbol.barEmpty.repeat(BAR_WIDTH - filled)
    )}`;
    const percent = String(Math.round(ratio * 100)).padStart(3, ' ');
    const counter = style.dim(`${this.done}/${this.total}`);
    const elapsed = style.dim(formatDuration(now - this.startedAt));
    const line = `  ${bar} ${percent}% ${counter} ${style.dim('·')} ${label} ${elapsed}`;

    stdout.write(`\r\u001B[K${line}`);
  }
}
