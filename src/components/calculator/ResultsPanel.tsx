import { CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";
import { PipeResults, DesignChecks, ValidationResult } from "@/lib/hydraulics";

interface ResultsPanelProps {
  results: PipeResults | null;
  checks: DesignChecks | null;
  hasDesignFlow: boolean;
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

const ResultsPanel = ({ results, checks, hasDesignFlow }: ResultsPanelProps) => {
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

      {/* Hydraulic Results */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Hydraulic Parameters
        </h3>
        <div className="bg-muted/30 border border-border p-4">
          <ResultRow 
            label="Full Flow Capacity" 
            value={(results.fullFlowCapacity * 1000).toFixed(2)} 
            unit="L/s" 
          />
          <ResultRow 
            label="Full Flow Velocity" 
            value={results.fullFlowVelocity.toFixed(2)} 
            unit="m/s" 
          />
          {hasDesignFlow && results.fillingRatio !== undefined && (
            <>
              <ResultRow 
                label="Filling Ratio" 
                value={results.fillingRatio.toFixed(1)} 
                unit="%" 
              />
              <ResultRow 
                label="Actual Velocity" 
                value={(results.actualVelocity ?? 0).toFixed(2)} 
                unit="m/s" 
              />
              <ResultRow 
                label="Flow Depth" 
                value={((results.actualDepth ?? 0) * 1000).toFixed(0)} 
                unit="mm" 
              />
            </>
          )}
        </div>
      </div>

      {/* Geometric Properties */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Geometric Properties
        </h3>
        <div className="bg-muted/30 border border-border p-4">
          <ResultRow 
            label="Cross-Sectional Area" 
            value={(results.wettedArea * 10000).toFixed(2)} 
            unit="cm²" 
          />
          <ResultRow 
            label="Wetted Perimeter" 
            value={(results.wettedPerimeter * 1000).toFixed(1)} 
            unit="mm" 
          />
          <ResultRow 
            label="Hydraulic Radius" 
            value={(results.hydraulicRadius * 1000).toFixed(2)} 
            unit="mm" 
          />
        </div>
      </div>

      {/* Energy */}
      <div>
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Energy & Headloss
        </h3>
        <div className="bg-muted/30 border border-border p-4">
          <ResultRow 
            label="Friction Headloss" 
            value={results.frictionHeadloss.toFixed(3)} 
            unit="m" 
          />
          <ResultRow 
            label="Friction Headloss" 
            value={(results.frictionHeadloss * 1000).toFixed(1)} 
            unit="mm" 
          />
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;
