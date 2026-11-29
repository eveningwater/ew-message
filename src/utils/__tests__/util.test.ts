import {
  createByTemplate,
  isNode,
  isValidNumber,
  removeElement
} from '@ew-color-picker/utils';
import {
  createElement,
  isDev,
  isNodeContent,
  isNumber,
  isObject,
  removeNode
} from '../util';

// 具体实现由 @ew-color-picker/utils 自带测试覆盖，这里只验证兼容层
describe('utils', () => {
  test('别名与包内实现保持一致', () => {
    expect(createElement).toBe(createByTemplate);
    expect(removeNode).toBe(removeElement);
    expect(isNumber).toBe(isValidNumber);
    expect(isNodeContent).toBe(isNode);
  });

  test('isNumber 排除 NaN', () => {
    expect(isNumber(1)).toBe(true);
    expect(isNumber(NaN)).toBe(false);
    expect(isNumber('123')).toBe(false);
  });

  test('isObject 包含数组并排除 null', () => {
    expect(isObject({ a: 1 })).toBe(true);
    expect(isObject([])).toBe(true);
    expect(isObject(null)).toBe(false);
    expect(isObject(1)).toBe(false);
  });

  test('isDev 跟随运行时 __DEV__', () => {
    // @ts-ignore
    global.__DEV__ = true;
    expect(isDev()).toBe(true);
    // @ts-ignore
    global.__DEV__ = false;
    expect(isDev()).toBe(false);
  });
});
