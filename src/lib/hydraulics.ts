// Hydraulic utilities

// Get Manning's n for common pipe materials
export function getManningN(material: string): number {
    const coefficients: Record<string, number> = {
        'pvc': 0.009,
        'concrete': 0.013,
        'concrete_smooth': 0.011,
        'concrete_rough': 0.015,
        'steel': 0.012,
        'cast_iron': 0.013,
        'hdpe': 0.009,
        'clay': 0.013,
        'corrugated_metal': 0.024
    };
    return coefficients[material] || 0.013;
}

// Standard pipe diameters (mm)
export const standardDiameters = [
    100, 150, 200, 225, 250, 300, 375, 400, 450, 500,
    525, 600, 675, 750, 825, 900, 1000, 1050, 1200,
    1350, 1500, 1650, 1800, 2000, 2200, 2400
];
