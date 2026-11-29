import { warn, setLogHandler } from '../logger';

describe('logger', () => {
  afterEach(() => {
    setLogHandler(undefined);
    jest.restoreAllMocks();
    // @ts-ignore
    delete global.__DEV__;
  });

  test('开发环境下使用包内样式日志输出，且不带品牌前缀', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
    // @ts-ignore
    global.__DEV__ = true;

    warn('[Message Warning]: test');

    expect(warnSpy).toHaveBeenCalledTimes(1);
    const [head, css, message] = warnSpy.mock.calls[0] as unknown as string[];
    expect(head).toContain('⚠️');
    expect(head).not.toContain('ewColorPicker');
    expect(css).toContain('color: #FF9800');
    expect(message).toBe('[Message Warning]: test');
  });

  test('生产环境下不输出日志', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
    // @ts-ignore
    global.__DEV__ = false;

    warn('[Message Warning]: test');

    expect(warnSpy).not.toHaveBeenCalled();
  });

  test('支持替换自定义日志处理器', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
    const handler = jest.fn();
    // @ts-ignore
    global.__DEV__ = true;

    setLogHandler(handler);
    warn('custom');

    expect(handler).toHaveBeenCalledWith('custom', 'warn');
    expect(warnSpy).not.toHaveBeenCalled();
  });
});
