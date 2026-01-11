import { useState } from "react";
import { Link } from "react-router-dom";
import { Droplets, ArrowLeft, Download, ChevronLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import StructureSelector, { StructureType } from "@/components/calculator/StructureSelector";
import CircularCulvertInputs from "@/components/calculator/inputs/CircularCulvertInputs";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import BoxCulvertInputs from "@/components/calculator/inputs/BoxCulvertInputs";
import TrapezoidalChannelInputs from "@/components/calculator/inputs/TrapezoidalChannelInputs";
import RectangularChannelInputs from "@/components/calculator/inputs/RectangularChannelInputs";
import TriangularChannelInputs from "@/components/calculator/inputs/TriangularChannelInputs";
import ResultsPanel, { HydraulicApiResponse } from "@/components/calculator/ResultsPanel";
import { 
  performDesignChecks,
  DesignChecks 
} from "@/lib/hydraulics";
import {
  calculateStructure,
  mapStructureTypeToShape,
  CalculateStructureRequest
} from "@/lib/api";
import { toast } from "sonner";

const structureLabelKeys: Record<StructureType, string> = {
  circular_culvert: 'calculator.circularCulvert',
  box_culvert: 'calculator.boxCulvert',
  rectangular_channel: 'calculator.rectangularChannel',
  trapezoidal_channel: 'calculator.trapezoidalChannel',
  triangular_channel: 'calculator.triangularChannel',
  arc_channel: 'calculator.triangularChannel'
};

const Calculator = () => {
  const { t } = useTranslation();
  // Structure type selection
  const [structureType, setStructureType] = useState<StructureType | null>(null);

  // Circular pipe/culvert inputs
  const [diameter, setDiameter] = useState<number>(300);
  const [length, setLength] = useState<number>(100);
  const [slope, setSlope] = useState<number>(1);
  const [material, setMaterial] = useState<string>("concrete");
  const [manningN, setManningN] = useState<number>(0.013);
  const [designFlow, setDesignFlow] = useState<string>("");
  
  // Circular culvert specific inputs
  const [flowHeight, setFlowHeight] = useState<number>(75);
  const [rainIntensity, setRainIntensity] = useState<number>(150);
  const [calculationArea, setCalculationArea] = useState<number>(1);

  // Box culvert inputs
  const [boxWidth, setBoxWidth] = useState<number>(1200);
  const [boxHeight, setBoxHeight] = useState<number>(900);
  const [inletType, setInletType] = useState<string>("headwall");

  // Channel inputs
  const [channelWidth, setChannelWidth] = useState<number>(2);
  const [channelDepth, setChannelDepth] = useState<number>(1);
  const [bottomWidth, setBottomWidth] = useState<number>(1);
  const [sideSlope, setSideSlope] = useState<number>(2);
  const [channelLength, setChannelLength] = useState<number>(100);

  // Results state
  const [results, setResults] = useState<HydraulicApiResponse | null>(null);
  const [checks, setChecks] = useState<DesignChecks | null>(null);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);

  const handleCalculate = async () => {
    if (!structureType) return;

    setIsCalculating(true);

    try {
      // Build the request payload based on structure type
      const request: CalculateStructureRequest = {
        structureShape: mapStructureTypeToShape(structureType),
        diameter: structureType === 'circular_culvert' ? diameter : null,
        width: ['box_culvert', 'rectangular_channel'].includes(structureType)
          ? (structureType === 'box_culvert' ? boxWidth : channelWidth * 1000)
          : null,
        height: ['box_culvert', 'rectangular_channel'].includes(structureType)
          ? (structureType === 'box_culvert' ? boxHeight : channelDepth * 1000)
          : null,
        flowHeightPercent: flowHeight,
        slopePercent: slope,
        rainIntensity: rainIntensity,
        calculationArea: calculationArea,
        material: material,
        // Channel-specific fields
        bottomWidth: structureType === 'trapezoidal_channel' ? bottomWidth : null,
        sideSlope: ['trapezoidal_channel', 'triangular_channel'].includes(structureType) ? sideSlope : null,
        depth: ['rectangular_channel', 'trapezoidal_channel', 'triangular_channel'].includes(structureType) ? channelDepth : null,
        channelLength: ['rectangular_channel', 'trapezoidal_channel', 'triangular_channel'].includes(structureType) ? channelLength : null,
        manningN: manningN,
      };

      // Call the API
      const apiResponse = await calculateStructure(request);

      setResults(apiResponse);

      // Perform design checks based on API response
      const mockResultsForChecks = {
        fullFlowCapacity: apiResponse.currentFlowRate / 1000, // Convert L/s to m³/s
        fullFlowVelocity: apiResponse.waterSpeed,
        wettedArea: apiResponse.crossSectionalArea,
        wettedPerimeter: apiResponse.wettedPerimeter,
        hydraulicRadius: apiResponse.hydraulicRadius,
        frictionHeadloss: 0, // Not provided by API
      };

      const flowValue = designFlow ? parseFloat(designFlow) / 1000 : 0;
      const designChecks = performDesignChecks(mockResultsForChecks, flowValue > 0 ? flowValue : undefined);

      setChecks(designChecks);

      const passedAll = designChecks.velocityCheck.passed &&
                        designChecks.capacityCheck.passed &&
                        designChecks.selfCleansingCheck.passed;

      if (passedAll) {
        toast.success("All design checks passed!");
      } else {
        toast.warning("Some design checks require attention.");
      }
    } catch (error) {
      console.error('Calculation error:', error);
      toast.error(error instanceof Error ? error.message : "Failed to calculate. Please try again.");
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    setDiameter(300);
    setLength(100);
    setSlope(1);
    setMaterial("concrete");
    setManningN(0.013);
    setDesignFlow("");
    setFlowHeight(75);
    setRainIntensity(150);
    setCalculationArea(1);
    setBoxWidth(1200);
    setBoxHeight(900);
    setInletType("headwall");
    setChannelWidth(2);
    setChannelDepth(1);
    setBottomWidth(1);
    setSideSlope(2);
    setChannelLength(100);
    setResults(null);
    setChecks(null);
    toast.info("Inputs reset to defaults.");
  };

  const handleBackToSelection = () => {
    setStructureType(null);
    setResults(null);
    setChecks(null);
  };

  const handleExport = () => {
    toast.info("PDF export will be available with user authentication.");
  };

  const renderInputPanel = () => {
    if (!structureType) return null;

    switch (structureType) {
      case 'circular_culvert':
        return (
          <CircularCulvertInputs
            diameter={diameter}
            setDiameter={setDiameter}
            flowHeight={flowHeight}
            setFlowHeight={setFlowHeight}
            slope={slope}
            setSlope={setSlope}
            rainIntensity={rainIntensity}
            setRainIntensity={setRainIntensity}
            calculationArea={calculationArea}
            setCalculationArea={setCalculationArea}
            material={material}
            setMaterial={setMaterial}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />
        );
      case 'box_culvert':
        return (
          <BoxCulvertInputs
            width={boxWidth}
            setWidth={setBoxWidth}
            height={boxHeight}
            setHeight={setBoxHeight}
            flowHeight={flowHeight}
            setFlowHeight={setFlowHeight}
            slope={slope}
            setSlope={setSlope}
            rainIntensity={rainIntensity}
            setRainIntensity={setRainIntensity}
            calculationArea={calculationArea}
            setCalculationArea={setCalculationArea}
            material={material}
            setMaterial={setMaterial}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />
        );
      case 'rectangular_channel':
        return (
          <RectangularChannelInputs
            width={channelWidth}
            setWidth={setChannelWidth}
            depth={channelDepth}
            setDepth={setChannelDepth}
            channelLength={channelLength}
            setChannelLength={setChannelLength}
            slope={slope}
            setSlope={setSlope}
            manningN={manningN}
            setManningN={setManningN}
            designFlow={designFlow}
            setDesignFlow={setDesignFlow}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />
        );
      case 'trapezoidal_channel':
        return (
          <TrapezoidalChannelInputs
            bottomWidth={bottomWidth}
            setBottomWidth={setBottomWidth}
            sideSlope={sideSlope}
            setSideSlope={setSideSlope}
            depth={channelDepth}
            setDepth={setChannelDepth}
            channelLength={channelLength}
            setChannelLength={setChannelLength}
            slope={slope}
            setSlope={setSlope}
            manningN={manningN}
            setManningN={setManningN}
            designFlow={designFlow}
            setDesignFlow={setDesignFlow}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />
        );
      case 'triangular_channel':
        return (
          <TriangularChannelInputs
            sideSlope={sideSlope}
            setSideSlope={setSideSlope}
            depth={channelDepth}
            setDepth={setChannelDepth}
            channelLength={channelLength}
            setChannelLength={setChannelLength}
            slope={slope}
            setSlope={setSlope}
            manningN={manningN}
            setManningN={setManningN}
            designFlow={designFlow}
            setDesignFlow={setDesignFlow}
            onCalculate={handleCalculate}
            onReset={handleReset}
          />
        );
      default:
        return (
          <div className="p-6 text-center text-muted-foreground">
            {t('calculator.comingSoonMessage')}
          </div>
        );
    }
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
                {t('nav.home')}
              </Link>
              <span className="text-border">/</span>
              <span className="text-foreground">{t('nav.calculator')}</span>
              {structureType && (
                <>
                  <span className="text-border">/</span>
                  <span className="text-foreground">{t(structureLabelKeys[structureType])}</span>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleExport}
              disabled={!results}
            >
              <Download className="w-4 h-4 mr-2" />
              {t('calculator.exportPdf')}
            </Button>
            <Link to="/auth">
              <Button size="sm">
                {t('nav.signIn')}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-1">{t('calculator.title')}</h1>
          <p className="text-muted-foreground">
            {t('calculator.subtitle')}
          </p>
        </div>

        {/* Step 1: Structure Selection */}
        {!structureType && (
          <StructureSelector 
            selectedType={structureType} 
            onSelect={setStructureType} 
          />
        )}

        {/* Step 2: Input Form + Results */}
        {structureType && (
          <>
            {/* Back button */}
            <div className="mb-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleBackToSelection}
                className="text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                {t('calculator.changeStructure')}
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[calc(100vh-280px)]">
              {/* Input Panel */}
              <div className="bg-card border border-border p-6 h-full">
                <h2 className="text-lg font-semibold text-foreground mb-6">
                  {t(structureLabelKeys[structureType])} {t('calculator.parameters')}
                </h2>
                {renderInputPanel()}
              </div>

              {/* Results Panel */}
              <ResultsPanel
                results={results}
                checks={checks}
              />
            </div>
          </>
        )}

        {/* Save prompt for guests */}
        {structureType && results && (
          <div className="mt-6 p-4 bg-muted/50 border border-border">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <p className="text-sm text-muted-foreground">
                {t('calculator.signInPrompt')}
              </p>
              <Link to="/auth">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {t('calculator.signInToSaveProjects')}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Calculator;
