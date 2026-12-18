import { MAX_SERIES } from '../../utils/chart-model-validation';
import { buildLadder, categoricalPalette, choosePalette, LADDER_PALETTES, MAX_LADDER_SERIES } from './vl-chart.palette';

/** WCAG 2.1-contrastverhouding van `hex` op wit. */
function findContrastOnWhite(hex: string): number {
    const [red, green, blue] = [1, 3, 5]
        .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
        .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

describe('jest - widgets - categoricalPalette', () => {
    it('should start with De Schelde and resolve the label to the text grade of the family', () => {
        expect(categoricalPalette[0]).toEqual({ line: '#2389e2', label: '#0f6fbf' });
    });

    it('should use the data color as label when it reaches the text contrast', () => {
        expect(categoricalPalette[1]).toEqual({ line: '#521f81', label: '#521f81' });
    });

    it('should have a color for every series the model allows', () => {
        expect(categoricalPalette).toHaveLength(MAX_SERIES);
    });

    it.each(categoricalPalette.map((color) => [color.line, color.label]))(
        'should reach the contrast on white for line %s and label %s',
        (line, label) => {
            expect(findContrastOnWhite(line)).toBeGreaterThanOrEqual(3);
            expect(findContrastOnWhite(label)).toBeGreaterThanOrEqual(4.5);
        },
    );
});

describe('jest - widgets - ladder palettes', () => {
    const ladderColors = LADDER_PALETTES.flatMap((family) =>
        [1, 2, 3, 4].flatMap((count) => buildLadder(family, count).map((color) => [family, color.line, color.label])),
    );

    it('should offer one ladder per color family', () => {
        expect(LADDER_PALETTES).toEqual(['omgevingsgroen', 'schelde', 'azalea', 'geuze', 'iris', 'heide', 'noordzee']);
    });

    it('should go from light to dark', () => {
        const contrasts = buildLadder('schelde', MAX_LADDER_SERIES).map((color) => findContrastOnWhite(color.line));
        expect(contrasts).toEqual([...contrasts].sort((first, second) => first - second));
    });

    it.each(ladderColors)('should reach the contrast on white in %s for line %s and label %s', (_, line, label) => {
        expect(findContrastOnWhite(line)).toBeGreaterThanOrEqual(3);
        expect(findContrastOnWhite(label)).toBeGreaterThanOrEqual(4.5);
    });
});

describe('jest - widgets - choosePalette', () => {
    it('should be categorical by default', () => {
        expect(choosePalette('categorical', 3)).toEqual({ colors: categoricalPalette });
        expect(choosePalette('', 3)).toEqual({ colors: categoricalPalette });
    });

    it('should give a ladder as long as the series', () => {
        expect(choosePalette('omgevingsgroen', 3)).toEqual({ colors: buildLadder('omgevingsgroen', 3) });
        expect(choosePalette('omgevingsgroen', 3).colors).toHaveLength(3);
    });

    it('should fall back to categorical with a warning for an unknown palette', () => {
        const { colors, warning } = choosePalette('rood', 2);
        expect(colors).toBe(categoricalPalette);
        expect(warning).toContain('"rood" bestaat niet');
        expect(warning).toContain('omgevingsgroen');
    });

    it('should fall back to categorical with a warning for more series than the ladder has', () => {
        const { colors, warning } = choosePalette('schelde', MAX_LADDER_SERIES + 1);
        expect(colors).toBe(categoricalPalette);
        expect(warning).toContain(`hoogstens ${MAX_LADDER_SERIES} reeksen`);
    });
});
