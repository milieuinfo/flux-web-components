import colors from './vl-chart.palette.tokens.json';

/** Categorisch palet binnen dezelfde kleurfamilie. */
export type PaletteColor = {
    line: string; // Lijnen en markers, ≥ 3:1 op wit.
    label: string; // Tekst, bv. het directe label, ≥ 4,5:1 op wit.
};

/** Familie → graad → kleur. */
const ladders: Record<string, Record<string, { $value: string }>> = colors.color;

/** Vanaf deze graad haalt elke familie 4,5:1 (WCAG) op wit. */
const TEXT_GRADE = 600;

/** Een graad als kleur voor lijn en tekst. */
function buildGradeColor(family: string, grade: string): PaletteColor {
    const labelGrade = String(Math.max(Number(grade), TEXT_GRADE));
    return { line: ladders[family][grade].$value, label: ladders[family][labelGrade].$value };
}

/** Zet een verwijzing uit `vl-chart.palette.tokens.json`, bv. `{color.schelde.500}`, om naar lijn- en tekstkleur. */
function buildPaletteColor(reference: string): PaletteColor {
    const [, family, grade] = reference.slice(1, -1).split('.');
    return buildGradeColor(family, grade);
}

/** De slots uit `vl-chart.palette.tokens.json` in volgorde. */
export const categoricalPalette: readonly PaletteColor[] = Object.entries(colors.data)
    .filter(([name]) => name.startsWith('slot-'))
    .map(([, token]) => buildPaletteColor(token.$value));

export const CATEGORICAL_PALETTE = 'categorical';

/** Kleurfamilie van licht naar donker. */
export const LADDER_PALETTES: readonly string[] = Object.keys(ladders);

export const PALETTE_NAMES: readonly string[] = [CATEGORICAL_PALETTE, ...LADDER_PALETTES];

export const MAX_LADDER_SERIES = 4;

/** Per aantal reeksen de graden, zo ver mogelijk uit elkaar. Allemaal ≥ 3:1 op wit. */
const LADDER_GRADES: Record<number, readonly string[]> = {
    1: ['700'],
    2: ['500', '800'],
    3: ['500', '700', '900'],
    4: ['500', '600', '800', '1000'],
};

export function buildLadder(family: string, seriesCount: number): readonly PaletteColor[] {
    return LADDER_GRADES[seriesCount].map((grade) => buildGradeColor(family, grade));
}

export type PaletteChoice = { colors: readonly PaletteColor[]; warning?: string };

export function choosePalette(name: string, seriesCount: number): PaletteChoice {
    if (!name || name === CATEGORICAL_PALETTE) return { colors: categoricalPalette };
    if (!LADDER_PALETTES.includes(name)) {
        return {
            colors: categoricalPalette,
            warning: `het palet "${name}" bestaat niet. Kies uit: ${PALETTE_NAMES.join(', ')}.`,
        };
    }
    if (seriesCount > MAX_LADDER_SERIES) {
        return {
            colors: categoricalPalette,
            warning: `het palet "${name}" kleurt hoogstens ${MAX_LADDER_SERIES} reeksen; met ${seriesCount} reeksen is het categorisch.`,
        };
    }
    return { colors: buildLadder(name, Math.max(1, seriesCount)) };
}
