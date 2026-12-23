import { emitKeypressEvents } from 'node:readline';
import { stdin, stdout } from 'node:process';
import { style, symbol } from './ansi.js';

export class PromptCanceledError extends Error {
  constructor() {
    super('已取消');
    this.name = 'PromptCanceledError';
  }
}

export interface Choice<T> {
  value: T;
  label: string;
  hint?: string;
}

interface Keypress {
  name?: string;
  ctrl?: boolean;
  meta?: boolean;
  sequence?: string;
}

type KeyResult<T> = { type: 'redraw' } | { type: 'ignore' } | { type: 'finish'; value: T; finalLine?: string };

function assertInteractive(action: string): void {
  if (!stdin.isTTY || !stdout.isTTY) {
    throw new Error(
      `${action}需要交互式终端，当前环境不可用。请改用命令行参数，例如：\n  fes add vue3 echarts -t claude,cursor -p -y`
    );
  }
}

function createSession(action: string): {
  render: (lines: string[]) => void;
  close: () => void;
} {
  assertInteractive(action);
  emitKeypressEvents(stdin);
  const wasRaw = Boolean(stdin.isRaw);
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  let rendered = 0;
  return {
    render(lines: string[]): void {
      if (rendered > 0) stdout.write(`\u001B[${rendered}A\u001B[0J`);
      stdout.write(`${lines.join('\n')}\n`);
      rendered = lines.length;
    },
    close(): void {
      if (stdin.isTTY) stdin.setRawMode(wasRaw);
      stdin.pause();
    },
  };
}

/** 统一的按键循环：负责渲染、重绘、取消与清理。 */
function loop<T>(
  action: string,
  draw: () => string[],
  onKey: (key: Keypress) => KeyResult<T>
): Promise<T> {
  const session = createSession(action);
  session.render(draw());

  return new Promise<T>((resolve, reject) => {
    const cleanup = (): void => {
      stdin.off('keypress', handler);
      session.close();
    };

    const handler = (_input: string, key: Keypress = {}): void => {
      if (key.ctrl && key.name === 'c') {
        cleanup();
        stdout.write('\n');
        process.exit(130);
      }
      if (key.name === 'escape') {
        cleanup();
        stdout.write('\n');
        reject(new PromptCanceledError());
        return;
      }
      const result = onKey(key);
      if (result.type === 'redraw') {
        session.render(draw());
        return;
      }
      if (result.type === 'finish') {
        cleanup();
        if (result.finalLine !== undefined) stdout.write(`${result.finalLine}\n`);
        else stdout.write('\n');
        resolve(result.value);
      }
    };

    stdin.on('keypress', handler);
  });
}

export async function multiselect<T extends string>(options: {
  message: string;
  choices: readonly Choice<T>[];
  initial?: readonly T[];
  required?: boolean;
}): Promise<T[]> {
  if (options.choices.length === 0) throw new Error('没有可选项');
  const selected = new Set<T>(options.initial ?? []);
  let cursor = 0;
  let hint = '';

  const draw = (): string[] => {
    const lines = [style.bold(`? ${options.message}`)];
    options.choices.forEach((choice, index) => {
      const active = index === cursor;
      const on = selected.has(choice.value);
      const mark = on ? style.green(symbol.selected) : style.dim(symbol.unselected);
      const label = active ? style.cyan(choice.label) : choice.label;
      const suffix = choice.hint ? ` ${style.dim(choice.hint)}` : '';
      lines.push(`  ${mark} ${active ? style.green(symbol.arrow) : ' '} ${label}${suffix}`);
    });
    const help = '空格 选择 · ↑↓ 移动 · a 全选/清空 · 回车 确认';
    lines.push(style.dim(`  ${hint ? style.yellow(hint) : help}`));
    return lines;
  };

  const values = options.choices.map((choice) => choice.value);

  return loop<T[]>(options.message, draw, (key) => {
    if (key.name === 'up' || key.name === 'k') {
      cursor = (cursor - 1 + values.length) % values.length;
      hint = '';
      return { type: 'redraw' };
    }
    if (key.name === 'down' || key.name === 'j') {
      cursor = (cursor + 1) % values.length;
      hint = '';
      return { type: 'redraw' };
    }
    if (key.name === 'space') {
      const value = values[cursor];
      if (value !== undefined) {
        if (selected.has(value)) selected.delete(value);
        else selected.add(value);
      }
      hint = '';
      return { type: 'redraw' };
    }
    if (key.name === 'a') {
      if (selected.size === values.length) selected.clear();
      else values.forEach((value) => selected.add(value));
      hint = '';
      return { type: 'redraw' };
    }
    if (key.name === 'return' || key.name === 'enter') {
      if (options.required && selected.size === 0) {
        hint = '请至少选择一个';
        return { type: 'redraw' };
      }
      const picked = values.filter((value) => selected.has(value));
      return {
        type: 'finish',
        value: picked,
        finalLine: `${style.green(symbol.success)} ${style.bold(options.message)} ${style.dim(
          `已选 ${picked.length} 项`
        )}`,
      };
    }
    return { type: 'ignore' };
  });
}

export async function select<T extends string>(options: {
  message: string;
  choices: readonly Choice<T>[];
  initial?: T;
}): Promise<T> {
  if (options.choices.length === 0) throw new Error('没有可选项');
  const values = options.choices.map((choice) => choice.value);
  const initialIndex = options.initial === undefined ? 0 : values.indexOf(options.initial);
  let cursor = initialIndex >= 0 ? initialIndex : 0;

  const draw = (): string[] => {
    const lines = [style.bold(`? ${options.message}`)];
    options.choices.forEach((choice, index) => {
      const active = index === cursor;
      const mark = active ? style.green(symbol.selected) : style.dim(symbol.unselected);
      const label = active ? style.cyan(choice.label) : choice.label;
      const suffix = choice.hint ? ` ${style.dim(choice.hint)}` : '';
      lines.push(`  ${mark} ${label}${suffix}`);
    });
    lines.push(style.dim('  ↑↓ 移动 · 回车 确认'));
    return lines;
  };

  return loop<T>(options.message, draw, (key) => {
    if (key.name === 'up' || key.name === 'k') {
      cursor = (cursor - 1 + values.length) % values.length;
      return { type: 'redraw' };
    }
    if (key.name === 'down' || key.name === 'j') {
      cursor = (cursor + 1) % values.length;
      return { type: 'redraw' };
    }
    if (key.name === 'return' || key.name === 'enter') {
      const value = values[cursor];
      if (value === undefined) return { type: 'ignore' };
      const choice = options.choices[cursor];
      return {
        type: 'finish',
        value,
        finalLine: `${style.green(symbol.success)} ${style.bold(options.message)} ${style.cyan(
          choice?.label ?? String(value)
        )}`,
      };
    }
    return { type: 'ignore' };
  });
}

export async function confirm(options: {
  message: string;
  initial?: boolean;
}): Promise<boolean> {
  const initial = options.initial ?? true;
  const draw = (): string[] => [
    style.bold(`? ${options.message}`) + style.dim(initial ? ' (Y/n)' : ' (y/N)'),
  ];

  return loop<boolean>(options.message, draw, (key) => {
    const name = key.name;
    if (name === 'y') {
      return {
        type: 'finish',
        value: true,
        finalLine: `${style.green(symbol.success)} ${style.bold(options.message)} ${style.cyan('是')}`,
      };
    }
    if (name === 'n') {
      return {
        type: 'finish',
        value: false,
        finalLine: `${style.yellow(symbol.info)} ${style.bold(options.message)} ${style.gray('否')}`,
      };
    }
    if (name === 'return' || name === 'enter') {
      return {
        type: 'finish',
        value: initial,
        finalLine: `${style.green(symbol.success)} ${style.bold(options.message)} ${style.cyan(
          initial ? '是' : '否'
        )}`,
      };
    }
    return { type: 'ignore' };
  });
}
