// API service for FlowMaster backend

const API_BASE_URL = 'https://flow-master.onrender.com';

// Structure shape types matching backend expectations
export type StructureShape =
  | 'CIRCULAR_CULVERT'
  | 'BOX_CULVERT'
  | 'RECTANGULAR_CHANNEL'
  | 'TRAPEZOIDAL_CHANNEL'
  | 'TRIANGULAR_CHANNEL';

// Request payload for culvert/structure calculation
export interface CalculateStructureRequest {
  structureShape: StructureShape;
  diameter: number | null;        // mm - for circular structures
  width: number | null;           // mm - for box/rectangular structures
  height: number | null;          // mm - for box/rectangular structures
  flowHeightPercent: number;      // percentage (0-100)
  slopePercent: number;           // percentage
  rainIntensity: number;          // mm/h
  calculationArea: number;        // hectares
  material: string;               // e.g., "concrete", "steel", etc.
  // Channel-specific fields
  bottomWidth?: number | null;    // m - for trapezoidal channels
  sideSlope?: number | null;      // ratio - for trapezoidal/triangular channels
  depth?: number | null;          // m - for channels
  channelLength?: number | null;  // m - for channels
  manningN?: number | null;       // Manning's roughness coefficient
}

// Response from the backend
export interface CalculateStructureResponse {
  crossSectionalArea: number;     // m²
  currentFlowRate: number;        // L/s
  requiredMinFlowRate: number;    // L/s
  minRequiredSlope: number;       // %
  waterSpeed: number;             // m/s
  hydraulicRadius: number;        // m
  wettedPerimeter: number;        // m
}

// Map frontend structure types to backend structure shapes
export function mapStructureTypeToShape(structureType: string): StructureShape {
  const mapping: Record<string, StructureShape> = {
    'circular_culvert': 'CIRCULAR_CULVERT',
    'box_culvert': 'BOX_CULVERT',
    'rectangular_channel': 'RECTANGULAR_CHANNEL',
    'trapezoidal_channel': 'TRAPEZOIDAL_CHANNEL',
    'triangular_channel': 'TRIANGULAR_CHANNEL',
  };
  return mapping[structureType] || 'CIRCULAR_CULVERT';
}

// API call to calculate structure
export async function calculateStructure(
  request: CalculateStructureRequest
): Promise<CalculateStructureResponse> {
  const response = await fetch(`${API_BASE_URL}/v1/flow-master/calculate/structure/culvert`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

