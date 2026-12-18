import type { ChartTheme } from '../utils/chart-theme';

/** Alles wat rond de grafiek op de PNG komt: kop, eenheid, legende, bron en notities. */
export interface PngFurniture {
    title: string;
    subtitle: string;
    legend: PngLegendItem[]; // enkel bij tonen van legende ipv label.
    unit: string;
    referenceNotes: string[]; // als referentiegetal buiten grafiekwaarde valt.
    sourceLabel: string;
    sources: { title: string; owner?: string; metadataId?: string }[];
    openDataLabel: string;
    notes: string[]; // tekst onder de bron indien aanwezig.
}

export interface PngLegendItem {
    color: string;
    name: string;
    value?: string;
}

export interface PlotImage {
    url: string;
    width: number;
    height: number;
}

/** De PNG wordt 2 keer zo groot geëxporteerd als op het scherm. */
export const PNG_SCALE = 2;

// Overgenomen van de Flux-tokens voor Canvas.
const SPACING = 20; // --vl-spacing--normal
const TITLE_SIZE = 22; // Flux-h3 op een klein scherm
const TITLE_WEIGHT = 500;
const TITLE_LINE_HEIGHT = 28;
const TEXT_SIZE = 14; // --vl-font-size--small
const TEXT_LINE_HEIGHT = 20;
const SOURCE_LINE_HEIGHT = 18;
const SOURCE_GAP = 6;
const LABEL_GAP = 4; // tussen "Bron:" en de eerste bron
const METADATA_ID_LABEL = 'Metadata-ID:';
const ICON_GAP = 6;
const SWATCH_WIDTH = 12;
const SWATCH_HEIGHT = 3;
const SWATCH_GAP = 5; // --vl-spacing--xxsmall
const LEGEND_ITEM_GAP = 15; // --vl-spacing--small
const LEGEND_VALUE_WEIGHT = 700;
// Leeuw van `vl-icon icon="vlaanderen"`.
const LION_GLYPH = '';
const ICON_FONT = 'vlaanderen-icon';

/** `Plotly.toImage` maakt enkel de grafiek. Deze functie zet die op een
 *  canvas, tekent kop, legende en bron eromheen, en geeft de PNG terug. */
export async function buildPngWithFurniture(
    plot: PlotImage,
    furniture: PngFurniture,
    theme: ChartTheme,
): Promise<Blob> {
    const titleFont = `${TITLE_WEIGHT} ${TITLE_SIZE}px ${theme.fontFamily}`;
    const textFont = `${TEXT_SIZE}px ${theme.fontFamily}`;
    // Een canvas wacht niet op een font: eerst laden. Lukt dat niet, dan tekent het met een systeemfont.
    await Promise.allSettled([document.fonts.load(titleFont), document.fonts.load(`${TEXT_SIZE}px ${ICON_FONT}`)]);

    const width = plot.width + 2 * SPACING;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D wordt niet ondersteund.');

    context.font = titleFont;
    const titleLines = furniture.title ? splitTextIntoLines(context, furniture.title, plot.width) : [];
    context.font = textFont;
    const subtitleLines = furniture.subtitle ? splitTextIntoLines(context, furniture.subtitle, plot.width) : [];
    const headerLines = titleLines.length + subtitleLines.length;
    const titleHeight =
        headerLines > 0 ? titleLines.length * TITLE_LINE_HEIGHT + subtitleLines.length * TEXT_LINE_HEIGHT + SPACING : 0;
    const legendRows = placeLegendItems(context, furniture.legend, plot.width, textFont);
    const legendHeight = legendRows.length > 0 ? legendRows.length * TEXT_LINE_HEIGHT + SPACING / 2 : 0;
    const unitHeight = furniture.unit ? TEXT_LINE_HEIGHT + SPACING / 2 : 0;
    const notesHeight = furniture.referenceNotes.length * TEXT_LINE_HEIGHT;
    context.font = textFont;
    const sourceBlock = MeasureSourceBlock(context, furniture, width);
    const noteLines = furniture.notes.flatMap((note) => splitTextIntoLines(context, note, plot.width));
    const notesBelowHeight = noteLines.length > 0 ? SPACING / 2 + noteLines.length * TEXT_LINE_HEIGHT : 0;
    const height =
        SPACING +
        titleHeight +
        unitHeight +
        notesHeight +
        legendHeight +
        plot.height +
        SPACING +
        sourceBlock.height +
        notesBelowHeight +
        SPACING;

    // Eerst alles meten, dan pas de maat zetten: een nieuwe maat wist het canvas en zet ook `font` terug.
    canvas.width = width * PNG_SCALE;
    canvas.height = height * PNG_SCALE;
    context.scale(PNG_SCALE, PNG_SCALE);
    context.fillStyle = theme.backgroundColor;
    context.fillRect(0, 0, width, height);
    context.textBaseline = 'top';

    let y = SPACING;
    context.font = titleFont;
    context.fillStyle = theme.textColor;
    for (const line of titleLines) {
        context.fillText(line, SPACING, y);
        y += TITLE_LINE_HEIGHT;
    }
    context.font = textFont;
    context.fillStyle = theme.axisColor;
    for (const line of subtitleLines) {
        context.fillText(line, SPACING, y);
        y += TEXT_LINE_HEIGHT;
    }
    if (headerLines > 0) y += SPACING;

    if (furniture.unit) {
        context.fillText(furniture.unit, SPACING, y);
        y += TEXT_LINE_HEIGHT + SPACING / 2;
    }

    context.fillStyle = theme.referenceColor;
    for (const note of furniture.referenceNotes) {
        context.fillText(note, SPACING, y);
        y += TEXT_LINE_HEIGHT;
    }
    context.fillStyle = theme.axisColor;

    for (const row of legendRows) {
        for (const item of row) drawLegendItem(context, item, SPACING + item.x, y, textFont, theme.textColor);
        y += TEXT_LINE_HEIGHT;
    }
    if (legendRows.length > 0) y += SPACING / 2;
    context.font = textFont;
    context.fillStyle = theme.axisColor;

    context.drawImage(await loadImage(plot.url), SPACING, y, plot.width, plot.height);
    y += plot.height + SPACING;

    context.fillText(furniture.sourceLabel, SPACING, y);
    for (const line of sourceBlock.lines) {
        context.fillStyle = line.isSubtle ? theme.axisColor : theme.textColor;
        context.fillText(line.text, sourceBlock.x, y + line.y);
    }
    context.fillStyle = theme.axisColor;
    if (furniture.openDataLabel) drawOpenDataMark(context, furniture.openDataLabel, width - SPACING, y, textFont);

    context.font = textFont;
    context.fillStyle = theme.axisColor;
    y += sourceBlock.height + SPACING / 2;
    for (const line of noteLines) {
        context.fillText(line, SPACING, y);
        y += TEXT_LINE_HEIGHT;
    }

    return new Promise((resolve, reject) =>
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG maken mislukt.'))), 'image/png'),
    );
}

/** De bronnen naast "Bron:", met eigenaar en metadata-ID in grijs,
 * en rechts plaats voor het open-datakenmerk.*/
function MeasureSourceBlock(
    context: CanvasRenderingContext2D,
    furniture: PngFurniture,
    width: number,
): { x: number; height: number; lines: { text: string; y: number; isSubtle: boolean }[] } {
    const x = SPACING + context.measureText(furniture.sourceLabel).width + LABEL_GAP;
    const markWidth = furniture.openDataLabel
        ? context.measureText(furniture.openDataLabel).width + TEXT_SIZE + ICON_GAP + SPACING
        : 0;
    const maxWidth = width - SPACING - markWidth - x;
    const lines: { text: string; y: number; isSubtle: boolean }[] = [];
    let y = 0;
    furniture.sources.forEach((source, index) => {
        if (index > 0) y += SOURCE_GAP;
        for (const text of splitTextIntoLines(context, source.title, maxWidth)) {
            lines.push({ text, y, isSubtle: false });
            y += SOURCE_LINE_HEIGHT;
        }
        const details = [source.owner, source.metadataId && `${METADATA_ID_LABEL} ${source.metadataId}`];
        for (const text of details.filter((detail): detail is string => Boolean(detail))) {
            lines.push({ text, y, isSubtle: true });
            y += SOURCE_LINE_HEIGHT;
        }
    });
    return { x, height: Math.max(y, TEXT_LINE_HEIGHT), lines };
}

type PlacedLegendItem = PngLegendItem & { x: number; nameWidth: number };

/** Verdeelt de legende over rijen. */
function placeLegendItems(
    context: CanvasRenderingContext2D,
    items: PngLegendItem[],
    maxWidth: number,
    textFont: string,
): PlacedLegendItem[][] {
    const rows: PlacedLegendItem[][] = [];
    let row: PlacedLegendItem[] = [];
    let x = 0;
    for (const item of items) {
        context.font = textFont;
        const nameWidth = context.measureText(item.value ? `${item.name} ` : item.name).width;
        context.font = `${LEGEND_VALUE_WEIGHT} ${textFont}`;
        const valueWidth = item.value ? context.measureText(item.value).width : 0;
        const width = SWATCH_WIDTH + SWATCH_GAP + nameWidth + valueWidth;
        if (row.length > 0 && x + width > maxWidth) {
            rows.push(row);
            row = [];
            x = 0;
        }
        row.push({ ...item, x, nameWidth });
        x += width + LEGEND_ITEM_GAP;
    }
    if (row.length > 0) rows.push(row);
    context.font = textFont;
    return rows;
}

function drawLegendItem(
    context: CanvasRenderingContext2D,
    item: PlacedLegendItem,
    x: number,
    y: number,
    textFont: string,
    textColor: string,
): void {
    context.fillStyle = item.color;
    context.fillRect(x, y + (TEXT_LINE_HEIGHT - SWATCH_HEIGHT) / 2, SWATCH_WIDTH, SWATCH_HEIGHT);
    context.fillStyle = textColor;
    context.font = textFont;
    const nameX = x + SWATCH_WIDTH + SWATCH_GAP;
    context.fillText(item.value ? `${item.name} ` : item.name, nameX, y);
    if (!item.value) return;
    context.font = `${LEGEND_VALUE_WEIGHT} ${textFont}`;
    context.fillText(item.value, nameX + item.nameWidth, y);
}

function drawOpenDataMark(
    context: CanvasRenderingContext2D,
    label: string,
    right: number,
    y: number,
    textFont: string,
): void {
    context.font = textFont;
    const labelWidth = context.measureText(label).width;
    context.fillText(label, right - labelWidth, y);

    context.font = `${TEXT_SIZE}px ${ICON_FONT}`;
    const glyphWidth = context.measureText(LION_GLYPH).width;
    context.fillText(LION_GLYPH, right - labelWidth - ICON_GAP - glyphWidth, y);
}

// `fillText` tekent één regel en breekt de tekst niet.
function splitTextIntoLines(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && context.measureText(candidate).width > maxWidth) {
            lines.push(line);
            line = word;
        } else {
            line = candidate;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function loadImage(url: string): Promise<HTMLImageElement> {
    const image = new Image();
    image.src = url;
    return image.decode().then(() => image);
}
