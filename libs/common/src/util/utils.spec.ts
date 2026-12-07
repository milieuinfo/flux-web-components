import { awaitScript } from './utils';

const SCRIPT_ID = 'test-widget';
const SCRIPT_SRC = 'https://widgets.vlaanderen.be/api/v2/widget/test/entry';

const scriptTag = () => document.head.querySelector<HTMLScriptElement>(`script#${SCRIPT_ID}`);
const scriptTags = () => document.head.querySelectorAll('script');
const flushMicrotasks = () => new Promise(process.nextTick);

describe('jest - common - awaitScript', () => {
    beforeEach(() => {
        document.head.innerHTML = '';
    });

    it('should resolve when the script has loaded', async () => {
        const loaded = awaitScript(SCRIPT_ID, SCRIPT_SRC);

        scriptTag()!.dispatchEvent(new Event('load'));

        await expect(loaded).resolves.toBeUndefined();
    });

    it('should reject when the script fails to load', async () => {
        const loaded = awaitScript(SCRIPT_ID, SCRIPT_SRC);

        scriptTag()!.dispatchEvent(new Event('error'));

        await expect(loaded).rejects.toThrow(SCRIPT_SRC);
    });

    it('should await a script that is still loading instead of resolving immediately', async () => {
        const first = awaitScript(SCRIPT_ID, SCRIPT_SRC);
        const second = awaitScript(SCRIPT_ID, SCRIPT_SRC);
        let secondResolved = false;
        second.then(() => (secondResolved = true));

        await flushMicrotasks();

        expect(secondResolved).toBe(false);
        expect(scriptTags()).toHaveLength(1);

        scriptTag()!.dispatchEvent(new Event('load'));
        await Promise.all([first, second]);

        expect(secondResolved).toBe(true);
    });

    it('should load the script again after its tag was removed', async () => {
        const first = awaitScript(SCRIPT_ID, SCRIPT_SRC);
        scriptTag()!.dispatchEvent(new Event('load'));
        await first;
        scriptTag()!.remove();

        const second = awaitScript(SCRIPT_ID, SCRIPT_SRC);

        expect(scriptTags()).toHaveLength(1);

        scriptTag()!.dispatchEvent(new Event('load'));

        await expect(second).resolves.toBeUndefined();
    });

    it('should consider a script tag it did not create itself as loaded', async () => {
        const placeholder = document.createElement('script');
        placeholder.id = SCRIPT_ID;
        placeholder.type = 'text/plain';
        document.head.append(placeholder);

        await expect(awaitScript(SCRIPT_ID, SCRIPT_SRC)).resolves.toBeUndefined();
        expect(scriptTags()).toHaveLength(1);
    });
});
