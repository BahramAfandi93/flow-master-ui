// Hydraulic calculation utilities

export interface PipeInputs {
  diameter: number; // meters
  length: number; // meters
  slope: number; // m/m
  manningN: number; // roughness coefficient
  designFlow?: number; // m³/s (optional, for verification)
}

export interface PipeResults {
  fullFlowCapacity: number; // m³/s
  fullFlowVelocity: number; // m/s
  wettedArea: number; // m²
  wettedPerimeter: number; // m
  hydraulicRadius: number; // m
  frictionHeadloss: number; // m
  fillingRatio?: number; // %
  actualVelocity?: number; // m/s
  actualDepth?: number; // m
}

export interface ValidationResult {
  passed: boolean;
  message: string;
  type: 'success' | 'warning' | 'error';
}

export interface DesignChecks {
  velocityCheck: ValidationResult;
  capacityCheck: ValidationResult;
  selfCleansingCheck: ValidationResult;
}

// Manning equation for full pipe flow
export function calculatePipeFullFlow(inputs: PipeInputs): PipeResults {
  const { diameter, length, slope, manningN } = inputs;
  
  // Full pipe calculations
  const area = Math.PI * Math.pow(diameter / 2, 2);
  const wettedPerimeter = Math.PI * diameter;
  const hydraulicRadius = area / wettedPerimeter;
  
  // Manning equation: V = (1/n) * R^(2/3) * S^(1/2)
  const velocity = (1 / manningN) * Math.pow(hydraulicRadius, 2/3) * Math.pow(slope, 0.5);
  const flow = velocity * area;
  
  // Friction headloss using Manning (simplified)
  const frictionHeadloss = slope * length;
  
  return {
    fullFlowCapacity: flow,
    fullFlowVelocity: velocity,
    wettedArea: area,
    wettedPerimeter,
    hydraulicRadius,
    frictionHeadloss
  };
}

// Calculate partial flow conditions
export function calculatePartialFlow(
  fullFlowResults: PipeResults, 
  designFlow: number, 
  diameter: number,
  manningN: number,
  slope: number
): PipeResults {
  const fillingRatio = (designFlow / fullFlowResults.fullFlowCapacity) * 100;
  
  // Approximate depth ratio using iterative method (simplified)
  // For demonstration, using a simplified relationship
  const depthRatio = Math.min(Math.pow(fillingRatio / 100, 0.5) * 0.9, 1);
  const actualDepth = depthRatio * diameter;
  
  // Actual velocity estimation
  const actualVelocity = designFlow > 0 
    ? fullFlowResults.fullFlowVelocity * (fillingRatio / 100) / depthRatio 
    : 0;
  
  return {
    ...fullFlowResults,
    fillingRatio,
    actualVelocity: Math.max(actualVelocity, 0),
    actualDepth
  };
}

// Design checks
export function performDesignChecks(
  results: PipeResults,
  designFlow?: number,
  maxVelocity = 6.0,
  minVelocity = 0.6,
  maxFillingRatio = 80
): DesignChecks {
  const velocity = results.actualVelocity ?? results.fullFlowVelocity;
  const fillingRatio = results.fillingRatio ?? 100;
  
  // Velocity check
  let velocityCheck: ValidationResult;
  if (velocity < minVelocity) {
    velocityCheck = {
      passed: false,
      message: `Velocity ${velocity.toFixed(2)} m/s is below minimum ${minVelocity} m/s`,
      type: 'error'
    };
  } else if (velocity > maxVelocity) {
    velocityCheck = {
      passed: false,
      message: `Velocity ${velocity.toFixed(2)} m/s exceeds maximum ${maxVelocity} m/s`,
      type: 'error'
    };
  } else {
    velocityCheck = {
      passed: true,
      message: `Velocity ${velocity.toFixed(2)} m/s is within limits (${minVelocity}-${maxVelocity} m/s)`,
      type: 'success'
    };
  }
  
  // Capacity check
  let capacityCheck: ValidationResult;
  if (fillingRatio > 100) {
    capacityCheck = {
      passed: false,
      message: `Pipe is surcharged (${fillingRatio.toFixed(0)}% full)`,
      type: 'error'
    };
  } else if (fillingRatio > maxFillingRatio) {
    capacityCheck = {
      passed: false,
      message: `Filling ratio ${fillingRatio.toFixed(0)}% exceeds maximum ${maxFillingRatio}%`,
      type: 'warning'
    };
  } else {
    capacityCheck = {
      passed: true,
      message: `Capacity OK (${fillingRatio.toFixed(0)}% full, max ${maxFillingRatio}%)`,
      type: 'success'
    };
  }
  
  // Self-cleansing check
  let selfCleansingCheck: ValidationResult;
  if (velocity >= 0.6) {
    selfCleansingCheck = {
      passed: true,
      message: `Self-cleansing velocity achieved (${velocity.toFixed(2)} m/s ≥ 0.6 m/s)`,
      type: 'success'
    };
  } else {
    selfCleansingCheck = {
      passed: false,
      message: `Sediment risk: velocity ${velocity.toFixed(2)} m/s below self-cleansing threshold`,
      type: 'warning'
    };
  }
  
  return {
    velocityCheck,
    capacityCheck,
    selfCleansingCheck
  };
}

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
