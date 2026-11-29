/**
 * @jest-environment node
 */
describe('SSR environment', () => {
    it('should be importable without document', () => {
        expect(() => {
            jest.isolateModules(() => {
                require('../index');
            });
        }).not.toThrow();
    });

    it('should throw a clear error when constructing a message', () => {
        jest.isolateModules(() => {
            const lib = require('../index').default;
            expect(() => lib('hello')).toThrow(/document is not available/);
        });
    });

    it('should not touch document when only reading options', () => {
        jest.isolateModules(() => {
            const { normalizeOptions } = require('../core/method');
            expect(normalizeOptions('hello').content).toBe('hello');
        });
    });
});
