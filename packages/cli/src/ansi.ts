import { stderr, stdout } from 'node:process';

const enabled =
  !process.env.NO_COLOR &&
  process.env.TERM !== 'dumb' &&
  Boolean(stdout.isTTY);

function wrap(open: number, close: number) {
  return (text: string): string => (enabled ? `\u001B[${open}m${text}\u001B[${close}m` : text);
}

export const style = {
  bold: wrap(1, 22),
  dim: wrap(2, 22),
  red: wrap(31, 39),
  green: wrap(32, 39),
  yellow: wrap(33, 39),
  blue: wrap(34, 39),
  magenta: wrap(35, 39),
  cyan: wrap(36, 39),
  gray: wrap(90, 39),
  inverse: wrap(7, 27),
};

export const symbol = {
  success: enabled ? '✔' : '√',
  error: enabled ? '✖' : '×',
  info: enabled ? '›' : '>',
  arrow: enabled ? '❯' : '>',
  selected: enabled ? '◉' : '[x]',
  unselected: enabled ? '○' : '[ ]',
  barFilled: enabled ? '█' : '#',
  barEmpty: enabled ? '░' : '-',
} as const;

export const out = {
  log: (message = ''): void => {
    stdout.write(`${message}\n`);
  },
  /** 错误信息走 stderr，便于脚本区分成功输出 */
  error: (message = ''): void => {
    stderr.write(`${message}\n`);
  },
  write: (chunk: string): void => {
    stdout.write(chunk);
  },
};
