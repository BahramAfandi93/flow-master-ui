import { CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { DesignChecks, ValidationResult } from "@/lib/hydraulics";

// Backend API response structure
export interface HydraulicApiResponse {
  crossSectionalArea: number;      // m²
  currentFlowRate: number;         // L/s
  requiredMinFlowRate: number;     // L/s
  minRequiredSlope: number;        // %
  waterSpeed: number;              // m/s
  hydraulicRadius: number;         // m
  wettedPerimeter: number;         // m
}

interface ResultsPanelProps {
  results: HydraulicApiResponse | null;
  checks: DesignChecks | null;
}

const StatusIcon = ({ result }: { result: ValidationResult }) => {
  if (result.type === 'success') {
    return <CheckCircle className="w-4 h-4 text-success" />;
  } else if (result.type === 'error') {
    return <XCircle className="w-4 h-4 text-destructive" />;
  } else {
    return <AlertTriangle className="w-4 h-4 text-warning" />;
  }
};

const StatusBadge = ({ result }: { result: ValidationResult }) => {
  const baseClasses = "flex items-center gap-2 p-3 border";
  const typeClasses = {
    success: "bg-success/10 border-success/30",
    warning: "bg-warning/10 border-warning/30",
    error: "bg-destructive/10 border-destructive/30"
  };

  return (
    <div className={`${baseClasses} ${typeClasses[result.type]}`}>
      <StatusIcon result={result} />
      <span className="text-sm text-foreground">{result.message}</span>
    </div>
  );
};

const ResultRow = ({ label, value, unit }: { label: string; value: string | number; unit?: string }) => (
  <div className="flex justify-between items-center py-2 border-b border-border last:border-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-mono font-medium text-foreground">
      {typeof value === 'number' ? value.toFixed(4) : value}
      {unit && <span className="text-muted-foreground ml-1">{unit}</span>}
    </span>
  </div>
);

const ResultsPanel = ({ results, checks }: ResultsPanelProps) => {
  if (!results) {
    return (
      <div className="bg-card border border-border p-6 h-full flex flex-col items-center justify-center text-center">
        <Info className="w-12 h-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No Results Yet</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Enter pipe parameters and click "Calculate" to see hydraulic results and design checks.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border p-6 h-full overflow-auto">
      <h2 className="text-lg font-semibold text-foreground mb-6">Calculation Results</h2>
      
      {/* Hydraulic Parameters */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Hydraulic Parameters
        </h3>
        <div className="bg-muted/30 border border-border p-4">
          <ResultRow 
            label="Cross-Sectional Area" 
            value={results.crossSectionalArea.toFixed(4)} 
            unit="m²" 
          />
          <ResultRow 
            label="Min Required Structure Slope" 
            value={results.minRequiredSlope.toFixed(2)} 
            unit="%" 
          />
          <ResultRow 
            label="Water Speed" 
            value={results.waterSpeed.toFixed(2)} 
            unit="m/s" 
          />
          <ResultRow 
            label="Hydraulic Radius" 
            value={results.hydraulicRadius.toFixed(4)} 
            unit="m" 
          />
          <ResultRow 
            label="Wetted Perimeter" 
            value={results.wettedPerimeter.toFixed(4)} 
            unit="m" 
          />
        </div>
      </div>

      {/* Flow Rate Results */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Flow Rate Results
        </h3>
        <div className="bg-muted/30 border border-border p-4">
          <ResultRow 
            label="Current Flow Rate" 
            value={results.currentFlowRate.toFixed(2)} 
            unit="L/s" 
          />
          <ResultRow 
            label="Required Min Flow Rate" 
            value={results.requiredMinFlowRate.toFixed(2)} 
            unit="L/s" 
          />
        </div>
        <div className={`mt-3 p-3 border text-center font-semibold ${
          results.currentFlowRate > results.requiredMinFlowRate 
            ? 'bg-success/10 border-success/30 text-success' 
            : 'bg-destructive/10 border-destructive/30 text-destructive'
        }`}>
          {results.currentFlowRate > results.requiredMinFlowRate 
            ? 'FLOW IS SATISFIED' 
            : 'FLOW FAILED'}
        </div>
      </div>

      {/* Design Checks */}
      {checks && (
        <div className="mb-8">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
            Design Verification
          </h3>
          <div className="space-y-2">
            <StatusBadge result={checks.velocityCheck} />
            <StatusBadge result={checks.capacityCheck} />
            <StatusBadge result={checks.selfCleansingCheck} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPanel;
