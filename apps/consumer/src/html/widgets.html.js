export const chartLineHtml = (importType, packageName) => `
    <div id="consumer-widgets">
        <vl-title type="h2">Chart Line - ${importType} - ${packageName}</vl-title>
        <vl-chart-line></vl-chart-line>
    </div>
`;

// Vaste data in plaats van een SensorThings-server: de test hangt zo niet af van het netwerk.
const day = 24 * 60 * 60 * 1000;
const start = Date.UTC(2026, 0, 1);

export const chartLineModel = {
    meta: {
        sources: [{ title: 'Testdata consumer app' }],
        x: { type: 'time' },
        y: { type: 'number', title: 'Stikstofdioxide', unit: 'µg/m³' },
    },
    series: [
        {
            name: 'Meetpunt A',
            x: Float64Array.from({ length: 7 }, (_, index) => start + index * day),
            y: Float64Array.from([21, 25, 19, 30, 27, 23, 26]),
        },
    ],
};
