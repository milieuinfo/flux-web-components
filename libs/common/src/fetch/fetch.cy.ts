import { FluxFetch } from './fetch';

const url = '/api/aanvragen';

// een relatieve URL valt op de testpagina onder `/__cypress/`, en die requests onderschept cy.intercept niet
const resolveRelativeUrlsFromRoot = () => {
    const base = document.createElement('base');
    base.href = '/';
    document.head.append(base);
};

describe('cypress-component - common - fetch', () => {
    beforeEach(() => {
        cy.stub(console, 'error').as('consoleError');
    });

    afterEach(() => {
        FluxFetch.global.clear();
        document.querySelector('base')?.remove();
    });

    it('should pass the url, query parameters, method, headers and JSON body to fetch', () => {
        resolveRelativeUrlsFromRoot();
        cy.intercept('PATCH', /\/api\/x\?/, { statusCode: 204 }).as('request');

        cy.then(() =>
            FluxFetch.patch('api/x')
                .query({ a: 1, b: 'x & y', c: undefined, d: null })
                .headers({ 'X-Test': 'test' })
                .json({ naam: 'Jan' })
                .send(),
        );

        cy.wait('@request').then(({ request }) => {
            expect(request.url).to.match(/\/api\/x\?a=1&b=x\+%26\+y$/);
            expect(request.headers).to.include({ 'x-test': 'test', 'content-type': 'application/json' });
            expect(request.body).to.deep.equal({ naam: 'Jan' });
        });
    });

    it('should pass every request to the global beforeSend handlers before sending it, until they are cleared', () => {
        const requests: string[] = [];
        FluxFetch.global.beforeSend(async (request) => {
            requests.push(`${request.method} ${new URL(request.url).pathname}`);
            request.headers.set('X-Token', await Promise.resolve('token'));
        });
        cy.intercept('POST', url, { statusCode: 204 }).as('request');

        cy.then(() => FluxFetch.post(url).headers({ 'X-Test': 'test' }).send());
        cy.wait('@request').its('request.headers').should('include', { 'x-test': 'test', 'x-token': 'token' });
        cy.then(() => {
            expect(requests).to.deep.equal([`POST ${url}`]);
            FluxFetch.global.clear();
            return FluxFetch.post(url).send();
        });
        cy.wait('@request').its('request.headers').should('not.have.property', 'x-token');
    });

    it('should return the JSON of a successful response', () => {
        cy.intercept('GET', url, { body: [{ id: 1 }] });

        cy.then(() => FluxFetch.get(url).send<{ id: number }[]>()).should('deep.equal', {
            ok: true,
            status: 200,
            data: [{ id: 1 }],
        });
    });

    it('should return a successful result without data for a response without a body', () => {
        cy.intercept('DELETE', url, { statusCode: 204 });

        cy.then(async () => {
            expect(await FluxFetch.delete(url).send()).to.deep.equal({ ok: true, status: 204, data: undefined });
        });
        cy.get('@consoleError').should('not.have.been.called');
    });

    ([401, 403, 404, 409, 422] as const).forEach((status) => {
        it(`should handle a ${status} on the request, and globally without a handler on the request`, () => {
            const requestHandler = cy.stub();
            const globalHandler = cy.stub();
            FluxFetch.global[`on${status}`](globalHandler);
            cy.intercept('GET', url, { statusCode: status });

            cy.then(async () => {
                expect(await FluxFetch.get(url)[`on${status}`](requestHandler).send()).to.deep.equal({
                    ok: false,
                    status,
                });
                expect(requestHandler).to.have.callCount(1);
                expect(globalHandler).to.have.callCount(0);

                expect(await FluxFetch.get(url).send()).to.deep.equal({ ok: false, status });
                expect(globalHandler).to.have.callCount(1);
            });
            cy.get('@consoleError').should('not.have.been.called');
        });
    });

    it('should ignore a 404 with ignore404', () => {
        const globalHandler = cy.stub();
        FluxFetch.global.on404(globalHandler);
        cy.intercept('GET', url, { statusCode: 404 });

        cy.then(async () => {
            expect(await FluxFetch.get(url).ignore404().send()).to.deep.equal({ ok: false, status: 404 });
            expect(globalHandler).to.have.callCount(0);
        });
        cy.get('@consoleError').should('not.have.been.called');
    });

    it('should pass a readable response to the global handlers when the request handler returns false', () => {
        const bodies: unknown[] = [];
        const isServerError = (response: Response) => response.status >= 500;
        FluxFetch.global.on(isServerError, async (response) => bodies.push(await response.json()));
        cy.intercept('GET', url, { statusCode: 503, body: { code: 'onderhoud' } });

        cy.then(async () => {
            await FluxFetch.get(url)
                .on(isServerError, async (response) => {
                    bodies.push(await response.json());
                    return false;
                })
                .send();
            expect(bodies).to.deep.equal([{ code: 'onderhoud' }, { code: 'onderhoud' }]);
        });
        cy.get('@consoleError').should('not.have.been.called');
    });

    it('should only log an HTTP error that no handler handles, also after clearing the global handlers', () => {
        const globalHandler = cy.stub();
        FluxFetch.global.on401(globalHandler).clear();
        cy.intercept('POST', url, { statusCode: 401 });

        cy.then(async () => {
            expect(await FluxFetch.post(url).send()).to.deep.equal({ ok: false, status: 401 });
            expect(globalHandler).to.have.callCount(0);
        });
        cy.get('@consoleError').should('have.been.calledOnceWith', `POST ${url} - HTTP-fout met status 401`);
    });

    it('should pass a successful response without valid JSON to the handlers, or else to the console', () => {
        const bodies: string[] = [];
        FluxFetch.global.on(
            (response) => response.ok,
            async (response) => bodies.push(await response.text()),
        );
        cy.intercept('GET', url, { body: '<html>aanmelden</html>', headers: { 'content-type': 'text/html' } });

        cy.then(async () => {
            expect(await FluxFetch.get(url).send()).to.deep.equal({ ok: false, status: 200 });
            expect(bodies).to.deep.equal(['<html>aanmelden</html>']);
            expect(console.error).to.have.callCount(0);

            FluxFetch.global.clear();
            expect(await FluxFetch.get(url).send()).to.deep.equal({ ok: false, status: 200 });
            expect(console.error).to.have.been.calledOnceWith(
                `GET ${url} - geen geldige JSON in de response met status 200`,
                Cypress.sinon.match.instanceOf(SyntaxError),
            );
        });
    });

    it('should pass a network error to the global handlers, or else to the console, and return status 0', () => {
        const globalHandler = cy.stub();
        const isTypeError = Cypress.sinon.match.instanceOf(TypeError);
        cy.intercept('GET', url, { forceNetworkError: true });

        cy.then(async () => {
            FluxFetch.global.onNetworkError(globalHandler);
            expect(await FluxFetch.get(url).send()).to.deep.equal({ ok: false, status: 0 });
            expect(globalHandler).to.have.been.calledOnceWith(isTypeError);
            expect(console.error).to.have.callCount(0);

            FluxFetch.global.clear();
            expect(await FluxFetch.get(url).send()).to.deep.equal({ ok: false, status: 0 });
            expect(console.error).to.have.been.calledOnceWith(`GET ${url} - netwerkfout`, isTypeError);
        });
    });

    it('should pass a time-out to the global handlers, or else to the console, and return status 0', () => {
        const globalHandler = cy.stub();
        const isTimeout = Cypress.sinon.match.has('name', 'TimeoutError');
        const sendWithTimeout = () => FluxFetch.get(url).signal(AbortSignal.timeout(10)).send();
        cy.intercept('GET', url, { delay: 1000, body: [] });

        cy.then(async () => {
            FluxFetch.global.onNetworkError(globalHandler);
            expect(await sendWithTimeout()).to.deep.equal({ ok: false, status: 0 });
            expect(globalHandler).to.have.been.calledOnceWith(isTimeout);
            expect(console.error).to.have.callCount(0);

            FluxFetch.global.clear();
            expect(await sendWithTimeout()).to.deep.equal({ ok: false, status: 0 });
            expect(console.error).to.have.been.calledOnceWith(`GET ${url} - netwerkfout`, isTimeout);
        });
    });

    it('should only throw to the caller when the request is aborted', () => {
        const globalHandler = cy.stub();
        const controller = new AbortController();
        FluxFetch.global.onNetworkError(globalHandler);
        cy.intercept('GET', url, { delay: 1000, body: [] });

        cy.then(async () => {
            const result = FluxFetch.get(url).signal(controller.signal).send();
            controller.abort('nieuwe zoekopdracht');
            const isRejected = await result.then(
                () => false,
                () => true,
            );
            expect(isRejected).to.equal(true);
            expect(globalHandler).to.have.callCount(0);
        });
        cy.get('@consoleError').should('not.have.been.called');
    });
});
