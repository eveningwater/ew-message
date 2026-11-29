import { Message } from '../core';
import { closeIcon } from '../../const/icon';
import type { ewMessageOption } from '../../const/options';

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('Message', () => {
    let mockContainer: HTMLElement;

    beforeEach(() => {
        mockContainer = document.createElement('div');
        mockContainer.setAttribute('id', 'message-container');
        document.body.appendChild(mockContainer);
    });

    afterEach(async () => {
        await Message.clearAll(mockContainer);
        mockContainer.remove();
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    const createMessage = (options: Partial<ewMessageOption> = {}) =>
        new Message({
            container: mockContainer,
            duration: 0,
            type: 'info',
            content: 'Test message',
            showClose: true,
            showTypeIcon: true,
            closeIcon: closeIcon('ew-'),
            ...options,
        });

    test('should initialize with default options', () => {
        const message = createMessage({ duration: 2000, type: 'info' });
        expect(message.options.type).toBe('info');
        expect(message.options.duration).toBe(2000);
    });

    test('should create message element', () => {
        const message = createMessage();
        expect(message.el).not.toBeNull();
        expect(message.el!.className).toContain('ew-message-info');
        expect(message.el!.querySelector('p')!.textContent).toBe('Test message');
    });

    test('should render an accessible close button', () => {
        const message = createMessage();
        const closeBtn = message.el!.querySelector('.ew-message-close') as HTMLElement;
        expect(closeBtn).not.toBeNull();
        expect(closeBtn.getAttribute('role')).toBe('button');
        expect(closeBtn.getAttribute('tabindex')).toBe('0');
        expect(closeBtn.getAttribute('aria-label')).toBe('Close');
        expect(closeBtn.innerHTML).toContain('close');
    });

    test('should add message a11y attributes', () => {
        const infoMessage = createMessage();
        expect(infoMessage.el!.getAttribute('role')).toBe('status');
        expect(infoMessage.el!.getAttribute('aria-live')).toBe('polite');

        const errorMessage = createMessage({ type: 'error' });
        expect(errorMessage.el!.getAttribute('role')).toBe('alert');
        expect(errorMessage.el!.getAttribute('aria-live')).toBe('assertive');
    });

    test('should close message on close button click', async () => {
        const message = createMessage();
        const el = message.el;
        const closeBtn = message.el!.querySelector('.ew-message-close') as HTMLElement;
        closeBtn.click();
        await flush();
        expect(message.el).toBeNull();
        expect(el!.isConnected).toBe(false);
    });

    test('should close message on Enter keydown', async () => {
        const message = createMessage();
        const closeBtn = message.el!.querySelector('.ew-message-close') as HTMLElement;
        closeBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        await flush();
        expect(message.el).toBeNull();
    });

    test('should call onShow and onClose with reason', async () => {
        const onShow = jest.fn();
        const onClose = jest.fn();
        const message = createMessage({ onShow, onClose });
        expect(onShow).toHaveBeenCalledWith({
            type: 'info',
            content: 'Test message',
        });

        await message.destroy();
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onClose).toHaveBeenCalledWith({
            type: 'info',
            content: 'Test message',
            reason: 'destroy',
        });
    });

    test('should auto close with timeout reason', () => {
        jest.useFakeTimers();
        const onClose = jest.fn();
        createMessage({ duration: 100, onClose });
        jest.runAllTimers();
        expect(onClose).toHaveBeenCalledWith({
            type: 'info',
            content: 'Test message',
            reason: 'timeout',
        });
    });

    test('should clear pending timer on destroy', async () => {
        jest.useFakeTimers();
        const onClose = jest.fn();
        const message = createMessage({ duration: 1000, onClose });
        await message.destroy();
        jest.advanceTimersByTime(2000);
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onClose.mock.calls[0][0].reason).toBe('destroy');
    });

    test('should pause timer on hover and resume on leave', () => {
        jest.useFakeTimers();
        const onClose = jest.fn();
        const message = createMessage({ duration: 100, pauseOnHover: true, onClose });

        jest.advanceTimersByTime(40);
        message.el!.dispatchEvent(new Event('mouseenter'));
        jest.advanceTimersByTime(1000);
        expect(onClose).not.toHaveBeenCalled();

        message.el!.dispatchEvent(new Event('mouseleave'));
        jest.runAllTimers();
        expect(onClose).toHaveBeenCalledWith({
            type: 'info',
            content: 'Test message',
            reason: 'timeout',
        });
    });

    test('should close on click when clickToClose is enabled', async () => {
        const message = createMessage({ clickToClose: true });
        message.el!.click();
        await flush();
        expect(message.el).toBeNull();
    });

    test('should set css variable offset for stacked messages', () => {
        createMessage({ content: 'first' });
        createMessage({ content: 'second', type: 'success' });
        const nodes = mockContainer.querySelectorAll<HTMLElement>('.ew-message');

        expect(nodes[0].style.getPropertyValue('--ew-message-offset')).toMatch(/px/);
        expect(nodes[1].style.getPropertyValue('--ew-message-offset')).toContain('calc(');
    });

    test('should use custom top as base offset instead of overlapping', () => {
        createMessage({ content: 'first', top: 100 });
        createMessage({ content: 'second', top: 100, type: 'success' });
        const nodes = mockContainer.querySelectorAll<HTMLElement>('.ew-message');

        expect(nodes[0].style.getPropertyValue('--ew-message-offset')).toBe('100px');
        expect(nodes[1].style.getPropertyValue('--ew-message-offset')).toContain('calc(100px +');
    });

    test('should escape html content by default', () => {
        const message = createMessage({ content: '<b>unsafe</b>' });
        const p = message.el!.querySelector('p')!;
        expect(p.textContent).toBe('<b>unsafe</b>');
        expect(p.querySelector('b')).toBeNull();
    });

    test('should render html content when html is enabled', () => {
        const message = createMessage({ content: '<b>safe</b>', html: true });
        expect(message.el!.querySelector('p b')!.textContent).toBe('safe');
    });

    test('should accept node content', () => {
        const span = document.createElement('span');
        span.textContent = 'node content';
        const message = createMessage({ content: span });
        expect(message.el!.querySelector('p span')).toBe(span);
    });

    test('should fallback to info icon for unknown type', () => {
        // @ts-ignore 验证未知类型
        const message = createMessage({ type: 'unknown' });
        expect(message.options.type).toBe('info');
        expect(message.el!.className).toContain('ew-message-info');
    });

    test('should support custom prefix', () => {
        const message = createMessage({ prefix: 'abc-' });
        expect(message.el!.className).toContain('abc-message');
        expect(message.el!.querySelector('.abc-message-close')).not.toBeNull();
    });

    test('should support position class', () => {
        const message = createMessage({ position: 'top-right' });
        expect(message.el!.className).toContain('ew-message-top-right');
    });

    test('should respect maxCount', () => {
        const onClose = jest.fn();
        const first = createMessage({ content: 'first', maxCount: 2, onClose });
        createMessage({ content: 'second', maxCount: 2 });
        createMessage({ content: 'third', maxCount: 2 });

        expect(first.el).toBeNull();
        expect(onClose).toHaveBeenCalledWith({
            type: 'info',
            content: 'first',
            reason: 'maxCount',
        });
        expect(mockContainer.querySelectorAll('.ew-message').length).toBe(2);
    });

    test('should update content in place', () => {
        const message = createMessage();
        const el = message.el;
        message.update({ content: 'updated', type: 'success' });
        expect(message.el).toBe(el);
        expect(el!.querySelector('p')!.textContent).toBe('updated');
        expect(el!.className).toContain('ew-message-success');
        expect(mockContainer.querySelectorAll('.ew-message').length).toBe(1);
    });

    test('should clear all messages', async () => {
        createMessage({ content: 'first' });
        createMessage({ content: 'second' });
        await Message.clearAll(mockContainer);
        expect(mockContainer.querySelectorAll('.ew-message').length).toBe(0);
    });

    test('should animate removal when destroy with animate', async () => {
        jest.useFakeTimers();
        const message = createMessage({ removeClassName: ['fadeOut'] });
        const promise = message.destroy({ animate: true });
        expect(message.el).not.toBeNull();
        jest.advanceTimersByTime(400);
        await promise;
        expect(message.el).toBeNull();
    });

    test('should keep element when removing without animation', async () => {
        const message = createMessage();
        const el = message.el;
        await message.destroy();
        expect(el!.isConnected).toBe(false);
        expect(message.el).toBeNull();
    });
});
