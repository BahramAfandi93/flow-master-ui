// API service for FlowMaster backend

// Use proxy in development to avoid CORS issues
// Requests to /api will be proxied to https://flow-master.onrender.com
const API_BASE_URL = '/api';

// Structure shape types matching backend expectations
export type StructureShape =
  | 'CIRCLE_CULVERT'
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
}

// Response from the backend
export interface CalculateStructureResponse {
  isSlopeValid: boolean;
  isFillingRatioValid: boolean;
  isSelfCleansingValid: boolean;
  crossSectionalArea: number;     // m²
  waterSpeed: number;             // m/s
  hydraulicRadius: number;        // m
  wettedPerimeter: number;        // m
  currentFlowRate: number;        // L/s
  requiredFlowRate: number;       // L/s
  result: 'FLOW_IS_SATISFIED' | 'FLOW_FAILED';
}

// Map frontend structure types to backend structure shapes
export function mapStructureTypeToShape(structureType: string): StructureShape {
  const mapping: Record<string, StructureShape> = {
    'circular_culvert': 'CIRCLE_CULVERT',
    'box_culvert': 'BOX_CULVERT',
    'rectangular_channel': 'RECTANGULAR_CHANNEL',
    'trapezoidal_channel': 'TRAPEZOIDAL_CHANNEL',
    'triangular_channel': 'TRIANGULAR_CHANNEL',
  };
  return mapping[structureType] || 'CIRCLE_CULVERT';
}

// API call to calculate structure
export async function calculateStructure(
  request: CalculateStructureRequest
): Promise<CalculateStructureResponse> {
  console.log('API Request:', JSON.stringify(request, null, 2));

  const response = await fetch(`${API_BASE_URL}/v1/flow-master/calculate/structure/culvert`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(request),
  });

  const responseText = await response.text();
  console.log('API Response Status:', response.status);
  console.log('API Response Body:', responseText);

  if (!response.ok && response.status !== 201) {
    throw new Error(`API Error: ${response.status} - ${responseText}`);
  }

  if (!responseText || responseText.trim() === '') {
    throw new Error(`Structure type "${request.structureShape}" is not yet supported by the API. Please try BOX_CULVERT.`);
  }

  try {
    return JSON.parse(responseText);
  } catch (e) {
    throw new Error(`Failed to parse API response: ${responseText}`);
  }
}

