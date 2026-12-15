import React, { useEffect, useRef } from 'react';
import { Canvas } from '@storybook/addon-docs/blocks';

type Props = React.ComponentProps<typeof Canvas> & {
    desktopWidth?: number;
};

// Een story met `docs.story.inline: false` rendert in een iframe die hoogstens zo breed is als de docs-inhoud (1000px),
// dus smaller dan het breakpoint van 1024px: een component met een aparte desktoplayout, zoals vl-dashboard, toont daar
// altijd zijn mobiele layout. Dit component rendert de iframe van de Canvas zo breed als een desktop, met de hoogte van
// `iframeHeight`, en schaalt hem tot de beschikbare breedte. De Canvas zelf, met zijn code, blijft ongewijzigd.
export const FluxDesktopCanvas = ({ desktopWidth = 1280, ...canvasProps }: Props) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const wrapper = ref.current;
        if (!wrapper) return;

        const scaleIframe = () => {
            const iframe = wrapper.querySelector('iframe');
            const frame = iframe?.parentElement;
            if (!iframe || !frame) return;
            // de hoogte die Storybook uit iframeHeight zette, voor we ze schalen
            frame.dataset.fluxDesktopHeight ??= String(frame.getBoundingClientRect().height);
            const height = Number(frame.dataset.fluxDesktopHeight);
            const width = Math.max(desktopWidth, frame.clientWidth);
            const scale = frame.clientWidth / width;
            Object.assign(iframe.style, {
                width: `${width}px`,
                height: `${height}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
            });
            Object.assign(frame.style, { height: `${height * scale}px`, overflow: 'hidden' });
        };

        // de iframe verschijnt pas nadat de Canvas zijn story geladen heeft
        const mutationObserver = new MutationObserver(scaleIframe);
        mutationObserver.observe(wrapper, { childList: true, subtree: true });
        const resizeObserver = new ResizeObserver(scaleIframe);
        resizeObserver.observe(wrapper);
        scaleIframe();

        return () => {
            mutationObserver.disconnect();
            resizeObserver.disconnect();
        };
    }, [desktopWidth]);

    return (
        <div ref={ref}>
            <Canvas {...canvasProps} />
        </div>
    );
};
