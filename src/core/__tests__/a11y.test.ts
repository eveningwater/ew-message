import { axe } from 'jest-axe';
import { Message } from '../core';

describe('Message accessibility', () => {
    let container: HTMLElement;

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(async () => {
        await Message.clearAll(container);
        container.remove();
    });

    test('should have no axe violations', async () => {
        new Message({
            container,
            duration: 0,
            content: 'Accessible message',
            type: 'info',
            showClose: true,
            showTypeIcon: true,
        });

        const results = await axe(container);
        expect(results.violations).toEqual([]);
    });

    test('should have no axe violations for error messages', async () => {
        new Message({
            container,
            duration: 0,
            content: 'Accessible error',
            type: 'error',
            showClose: true,
        });

        const results = await axe(container);
        expect(results.violations).toEqual([]);
    });
});
