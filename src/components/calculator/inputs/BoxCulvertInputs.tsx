import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";

interface BoxCulvertInputsProps {
  width: number;
  setWidth: (value: number) => void;
  height: number;
  setHeight: (value: number) => void;
  length: number;
  setLength: (value: number) => void;
  slope: number;
  setSlope: (value: number) => void;
  manningN: number;
  setManningN: (value: number) => void;
  inletType: string;
  setInletType: (value: string) => void;
  designFlow: string;
  setDesignFlow: (value: string) => void;
  onCalculate: () => void;
  onReset: () => void;
}

const inletTypes = [
  { value: 'headwall', label: 'Headwall' },
  { value: 'wingwall_30', label: 'Wingwall (30°)' },
  { value: 'wingwall_45', label: 'Wingwall (45°)' },
  { value: 'projecting', label: 'Projecting' }
];

const BoxCulvertInputs = ({
  width,
  setWidth,
  height,
  setHeight,
  length,
  setLength,
  slope,
  setSlope,
  manningN,
  setManningN,
  inletType,
  setInletType,
  designFlow,
  setDesignFlow,
  onCalculate,
  onReset
}: BoxCulvertInputsProps) => {

  return (
    <div className="space-y-5">
      {/* Width */}
      <div className="space-y-2">
        <Label htmlFor="width">Width (mm)</Label>
        <Input
          id="width"
          type="number"
          step="100"
          min="300"
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
        />
      </div>

      {/* Height */}
      <div className="space-y-2">
        <Label htmlFor="height">Height (mm)</Label>
        <Input
          id="height"
          type="number"
          step="100"
          min="300"
          value={height}
          onChange={(e) => setHeight(Number(e.target.value))}
        />
      </div>

      {/* Length */}
      <div className="space-y-2">
        <Label htmlFor="length">Culvert Length (m)</Label>
        <Input
          id="length"
          type="number"
          step="0.1"
          min="0.1"
          value={length}
          onChange={(e) => setLength(Number(e.target.value))}
        />
      </div>

      {/* Slope */}
      <div className="space-y-2">
        <Label htmlFor="slope">Slope (%)</Label>
        <Input
          id="slope"
          type="number"
          step="0.01"
          min="0.01"
          value={(slope * 100).toFixed(2)}
          onChange={(e) => setSlope(Number(e.target.value) / 100)}
        />
        <p className="text-xs text-muted-foreground">
          = {(slope * 1000).toFixed(1)} ‰ or 1:{(1/slope).toFixed(0)}
        </p>
      </div>

      {/* Inlet Type */}
      <div className="space-y-2">
        <Label>Inlet Type</Label>
        <Select value={inletType} onValueChange={setInletType}>
          <SelectTrigger>
            <SelectValue placeholder="Select inlet type" />
          </SelectTrigger>
          <SelectContent>
            {inletTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Manning's n */}
      <div className="space-y-2">
        <Label htmlFor="manningN">Manning's n</Label>
        <Input
          id="manningN"
          type="number"
          step="0.001"
          min="0.001"
          max="0.1"
          value={manningN}
          onChange={(e) => setManningN(Number(e.target.value))}
        />
        <p className="text-xs text-muted-foreground">
          Concrete: 0.012-0.015
        </p>
      </div>

      <div className="border-t border-border pt-5 mt-5">
        <h3 className="text-sm font-medium text-foreground mb-4">Design Flow (Optional)</h3>
        
        <div className="space-y-2">
          <Label htmlFor="designFlow">Flow Rate (L/s)</Label>
          <Input
            id="designFlow"
            type="number"
            step="0.1"
            min="0"
            placeholder="Leave empty for full flow"
            value={designFlow}
            onChange={(e) => setDesignFlow(e.target.value)}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button onClick={onCalculate} className="flex-1">
          <Calculator className="w-4 h-4 mr-2" />
          Calculate
        </Button>
        <Button variant="outline" onClick={onReset}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default BoxCulvertInputs;
