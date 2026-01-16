export const COLOR_PALETTES = [
    { id: 'jet', name: 'Jet', colors: ['#00008F', '#0000FF', '#00FFFF', '#FFFF00', '#FF0000', '#800000'] },
    { id: 'hsv', name: 'HSV', colors: ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF'] },
    { id: 'hot', name: 'Hot', colors: ['#000000', '#FF0000', '#FFFF00', '#FFFFFF'] },
    { id: 'cool', name: 'Cool', colors: ['#00FFFF', '#FF00FF'] },
    { id: 'gray', name: 'Grayscale', colors: ['#000000', '#FFFFFF'] },
];

export const SINGLE_COLORS = [
    '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF', '#000000', '#FFFFFF', '#808080'
];

export const INTERVAL_OPTIONS = [
    { value: 0.5, label: '0.5' },
    { value: 1, label: '1' },
    { value: 2, label: '2' },
    { value: 5, label: '5' },
    { value: 10, label: '10' },
    { value: 20, label: '20' },
    { value: 50, label: '50' },
    { value: 100, label: '100' },
];

export const BOLD_INTERVAL_OPTIONS = [
    { value: 1, label: 'All Lines' },
    { value: 2, label: '2 Lines' },
    { value: 5, label: '5 Lines' },
    { value: 10, label: '10 Lines' },
    { value: 20, label: '20 Lines' },
    { value: -1, label: 'None' },
];