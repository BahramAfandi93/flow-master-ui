import {CheckCircle, XCircle, Info, Download} from "lucide-react";
import {CalculateStructureResponse} from "@/lib/api";
import {Button} from "@/components/ui/button";

// Re-export for backward compatibility with other imports
export type HydraulicApiResponse = CalculateStructureResponse;

interface ResultsPanelProps {
    results: CalculateStructureResponse | null;
    onExport: () => void;
}

const StatusIcon = ({passed}: { passed: boolean }) => {
    if (passed) {
        return <CheckCircle className="w-4 h-4 text-success"/>;
    } else {
        return <XCircle className="w-4 h-4 text-destructive"/>;
    }
};

const StatusBadge = ({label, passed}: { label: string; passed: boolean }) => {
    const baseClasses = "flex items-center gap-2 p-3 border";
    const typeClasses = passed
        ? "bg-success/10 border-success/30"
        : "bg-destructive/10 border-destructive/30";

    return (
        <div className={`${baseClasses} ${typeClasses}`}>
            <StatusIcon passed={passed}/>
            <span className="text-sm text-foreground">{label}: {passed ? 'Valid' : 'Invalid'}</span>
        </div>
    );
};

const ResultRow = ({label, value, unit}: { label: string; value: string | number; unit?: string }) => (
    <div className="flex justify-between items-center py-2 border-b border-border last:border-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-sm font-mono font-medium text-foreground">
      {typeof value === 'number' ? value.toFixed(4) : value}
            {unit && <span className="text-muted-foreground ml-1">{unit}</span>}
    </span>
    </div>
);

const ResultsPanel = ({results, onExport}: ResultsPanelProps) => {
    if (!results) {
        return (
            <div
                className="bg-card border border-border p-6 h-full flex flex-col items-center justify-center text-center">
                <Info className="w-12 h-12 text-muted-foreground/50 mb-4"/>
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
                        label="Required Flow Rate"
                        value={results.requiredFlowRate.toFixed(2)}
                        unit="L/s"
                    />
                </div>
                <div className={`mt-3 p-3 border text-center font-semibold ${
                    results.result === 'FLOW_IS_SATISFIED'
                        ? 'bg-success/10 border-success/30 text-success'
                        : 'bg-destructive/10 border-destructive/30 text-destructive'
                }`}>
                    {results.result === 'FLOW_IS_SATISFIED'
                        ? 'FLOW IS SATISFIED'
                        : 'FLOW FAILED'}
                </div>
            </div>

            {/* Design Checks */}
            <div className="mb-8">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                    Design Verification
                </h3>
                <div className="space-y-2">
                    <StatusBadge label="Slope" passed={results.isSlopeValid}/>
                    <StatusBadge label="Filling Ratio" passed={results.isFillingRatioValid}/>
                    <StatusBadge label="Self-Cleansing" passed={results.isSelfCleansingValid}/>
                </div>
            </div>

            {/* Export PDF Button */}
            <Button
                variant="outline"
                className="w-full"
                onClick={onExport}
            >
                <Download className="w-4 h-4 mr-2"/>
                Export PDF
            </Button>
        </div>
    );
};

export default ResultsPanel;
