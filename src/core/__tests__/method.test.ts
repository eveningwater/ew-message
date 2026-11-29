import { baseTopUnit, defaultMessageOption } from '../../const/config';
import { hasClass } from '../../utils/util';
import { checkContainer, getOffsetTop, handleAnimationNode, normalizeOptions } from '../method';

describe('normalizeOptions', () => {
    it('should handle string option', () => {
        const option = 'test message';
        const result = normalizeOptions(option);
        expect(result.content).toEqual(option);
    });

    it('should handle object option', () => {
        const option = { content: 'test message' };
        const result = normalizeOptions(option);
        expect(result).toEqual({ ...defaultMessageOption, ...option });
    });

    it('should handle invalid option', () => {
        const option = 123;
        // @ts-ignore 此处为验证传入的参数类型，所以需要忽略类型检查
        const result = normalizeOptions(option);
        expect(result).toEqual(defaultMessageOption);
    });

    it('should fallback to info for unknown type', () => {
        // @ts-ignore 验证未知类型
        const result = normalizeOptions({ content: 'x', type: 'unknown' });
        expect(result.type).toBe('info');
    });

    it('should allow duration 0 without forcing close button', () => {
        const result = normalizeOptions({
            content: 'loading',
            type: 'loading',
            duration: 0,
            showClose: false,
        });
        expect(result.duration).toBe(0);
        expect(result.showClose).toBe(false);
    });

    it('should keep showClose false when duration is not provided', () => {
        const result = normalizeOptions({ content: 'x', showClose: false });
        expect(result.duration).toBe(2000);
        expect(result.showClose).toBe(false);
    });

    it('should fallback to top for unknown position', () => {
        // @ts-ignore 验证未知位置
        const result = normalizeOptions({ content: 'x', position: 'unknown' });
        expect(result.position).toBe('top');
    });

    it('should normalize prefix with trailing dash', () => {
        const result = normalizeOptions({ content: 'x', prefix: 'abc' });
        expect(result.prefix).toBe('abc-');
    });

    it('should keep disabled defaults for SSR safety', () => {
        expect(defaultMessageOption.container).toBeUndefined();
    });
});

describe('getOffsetTop', () => {
    it('should return the correct value for a number input', () => {
        expect(getOffsetTop(10)).toEqual('10px');
    });

    it('should return the correct value for a valid string input with a unit', () => {
        expect(getOffsetTop('20px')).toEqual('20px');
    });

    it('should return the correct value for a valid string input without a unit', () => {
        expect(getOffsetTop('30')).toEqual('30px');
    });

    it('should return the baseTopUnit for an invalid string input', () => {
        expect(getOffsetTop('invalidTop')).toEqual(`${baseTopUnit}px`);
    });

    it('should reject incomplete css units', () => {
        expect(getOffsetTop('10e')).toEqual(`${baseTopUnit}px`);
        expect(getOffsetTop('10pxx')).toEqual(`${baseTopUnit}px`);
    });
});

describe('checkContainer', () => {
    test('When el is undefined, should return document.body', () => {
        expect(checkContainer(undefined)).toEqual(document.body);
    });

    test('When el is a valid DOM element, should return the element', () => {
        const el = document.createElement('div');
        expect(checkContainer(el)).toEqual(el);
    });

    test('When el is a string and container is found, should return the container', () => {
        const container = document.createElement('div');
        container.id = 'container';
        document.body.appendChild(container);
        expect(checkContainer('#container')).toEqual(container);
    });

    test('When el is a string and container is not found, should return document.body and log warning in dev mode', () => {
        // @ts-ignore
        global.__DEV__ = true;
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => { });
        expect(checkContainer('#nonExistingContainer')).toEqual(document.body);
        expect(warnSpy).toHaveBeenCalledTimes(1);
        warnSpy.mockRestore();
        // @ts-ignore
        global.__DEV__ = undefined;
    });
});

describe('handleAnimationNode', () => {
    let mockElement: HTMLElement;
    let callback: (v: string[]) => void;

    beforeEach(() => {
        mockElement = document.createElement('div');
        callback = jest.fn();
        document.body.appendChild(mockElement);
    });

    afterEach(() => {
        document.body.removeChild(mockElement);
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    test('adds prefixed classes for built-in animation names', () => {
        handleAnimationNode(mockElement, ['fade', 'slide'], 'custom-', ['fade', 'other'], callback);

        expect(hasClass('custom-message-fade', mockElement)).toBe(true);
        expect(hasClass('custom-message-slide', mockElement)).toBe(false);
        expect(hasClass('slide', mockElement)).toBe(true);
    });

    test('calls callback on animationend', () => {
        handleAnimationNode(mockElement, ['fade'], 'custom-', ['fade'], callback);
        mockElement.dispatchEvent(new Event('animationend'));
        expect(callback).toHaveBeenCalledWith(['custom-message-fade']);
    });

    test('calls callback when animationend never fires', () => {
        jest.useFakeTimers();
        handleAnimationNode(mockElement, ['fade'], 'custom-', ['fade'], callback);
        jest.advanceTimersByTime(400);
        expect(callback).toHaveBeenCalledWith(['custom-message-fade']);
    });
});
