import { useState } from "react";
import { Link } from "react-router-dom";
import { Droplets, ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import InputPanel from "@/components/calculator/InputPanel";
import ResultsPanel from "@/components/calculator/ResultsPanel";
import { 
  calculatePipeFullFlow, 
  calculatePartialFlow, 
  performDesignChecks,
  PipeResults, 
  DesignChecks 
} from "@/lib/hydraulics";
import { toast } from "sonner";

const Calculator = () => {
  // Input state
  const [diameter, setDiameter] = useState<number>(300);
  const [length, setLength] = useState<number>(100);
  const [slope, setSlope] = useState<number>(0.01);
  const [material, setMaterial] = useState<string>("concrete");
  const [manningN, setManningN] = useState<number>(0.013);
  const [designFlow, setDesignFlow] = useState<string>("");

  // Results state
  const [results, setResults] = useState<PipeResults | null>(null);
  const [checks, setChecks] = useState<DesignChecks | null>(null);

  const handleCalculate = () => {
    // Convert diameter from mm to m
    const diameterM = diameter / 1000;
    
    // Calculate full flow
    const fullFlowResults = calculatePipeFullFlow({
      diameter: diameterM,
      length,
      slope,
      manningN
    });

    let finalResults = fullFlowResults;
    const flowValue = designFlow ? parseFloat(designFlow) / 1000 : 0; // Convert L/s to m³/s

    // If design flow provided, calculate partial flow
    if (flowValue > 0) {
      finalResults = calculatePartialFlow(fullFlowResults, flowValue, diameterM, manningN, slope);
    }

    // Perform design checks
    const designChecks = performDesignChecks(finalResults, flowValue > 0 ? flowValue : undefined);

    setResults(finalResults);
    setChecks(designChecks);

    // Show summary toast
    const passedAll = designChecks.velocityCheck.passed && 
                      designChecks.capacityCheck.passed && 
                      designChecks.selfCleansingCheck.passed;
    
    if (passedAll) {
      toast.success("All design checks passed!");
    } else {
      toast.warning("Some design checks require attention.");
    }
  };

  const handleReset = () => {
    setDiameter(300);
    setLength(100);
    setSlope(0.01);
    setMaterial("concrete");
    setManningN(0.013);
    setDesignFlow("");
    setResults(null);
    setChecks(null);
    toast.info("Inputs reset to defaults.");
  };

  const handleExport = () => {
    toast.info("PDF export will be available with user authentication.");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary flex items-center justify-center">
                <Droplets className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg text-foreground">FlowMaster</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-2 text-sm">
              <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4 inline mr-1" />
                Home
              </Link>
              <span className="text-border">/</span>
              <span className="text-foreground">Pipe Calculator</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleExport}
              disabled={!results}
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
            <Link to="/auth">
              <Button size="sm">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-1">Pipe Flow Calculator</h1>
          <p className="text-muted-foreground">
            Calculate hydraulic capacity using Manning's equation for circular pipes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-220px)]">
          {/* Input Panel */}
          <InputPanel
            diameter={diameter}
            setDiameter={setDiameter}
            length={length}
            setLength={setLength}
            slope={slope}
            setSlope={setSlope}
            material={material}
            setMaterial={setMaterial}
            manningN={manningN}
            setManningN={setManningN}
            designFlow={designFlow}
            setDesignFlow={setDesignFlow}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />

          {/* Results Panel */}
          <ResultsPanel
            results={results}
            checks={checks}
            hasDesignFlow={!!designFlow}
          />
        </div>
      </main>
    </div>
  );
};

export default Calculator;
