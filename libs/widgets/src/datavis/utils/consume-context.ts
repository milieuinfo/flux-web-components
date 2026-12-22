import { ContextConsumer, type Context } from '@lit/context';
import type { ReactiveController, ReactiveControllerHost } from 'lit';

type Host = ReactiveControllerHost & HTMLElement;

/**
 * Maakt een reactieve `ContextConsumer` aan die opnieuw opvraagt zodra
 * een nog niet geregistreerd parentelement gedefinieerd wordt.
 *
 * @example
 * #source = consumeContext(this, sourceContext);
 * this.#source.value?.period;
 */
export function consumeContext<C extends Context<unknown, unknown>, H extends Host>(
    host: H,
    context: C,
): ContextConsumer<C, H> {
    const consumer = new ContextConsumer(host, { context, subscribe: true });
    host.addController(new LateProviderController(host, consumer));
    return consumer;
}

class LateProviderController implements ReactiveController {
    readonly #host: Host;
    readonly #consumer: ContextConsumer<Context<unknown, unknown>, Host>;

    constructor(host: Host, consumer: ContextConsumer<Context<unknown, unknown>, Host>) {
        this.#host = host;
        this.#consumer = consumer;
    }

    hostConnected(): void {
        if (this.#consumer.value !== undefined) return;
        for (const name of findUndefinedAncestors(this.#host)) {
            customElements.whenDefined(name).then(() => this.#askAgain());
        }
    }

    #askAgain(): void {
        if (this.#consumer.value !== undefined || !this.#host.isConnected) return;
        // De publieke weg om de vraag opnieuw te stellen.
        this.#consumer.hostDisconnected();
        this.#consumer.hostConnected();
    }
}

function findUndefinedAncestors(element: Element): string[] {
    const names = new Set<string>();
    for (let parent = parentOf(element); parent; parent = parentOf(parent)) {
        if (parent.localName.includes('-') && !customElements.get(parent.localName)) names.add(parent.localName);
    }
    return [...names];
}

function parentOf(element: Element): Element | null {
    if (element.parentElement) return element.parentElement;
    const root = element.getRootNode();
    return root instanceof ShadowRoot ? root.host : null;
}
