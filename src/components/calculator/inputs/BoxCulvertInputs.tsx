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
  flowHeight: number;
  setFlowHeight: (value: number) => void;
  slope: number;
  setSlope: (value: number) => void;
  rainIntensity: number;
  setRainIntensity: (value: number) => void;
  calculationArea: number;
  setCalculationArea: (value: number) => void;
  material: string;
  setMaterial: (value: string) => void;
  onCalculate: () => void;
  onReset: () => void;
}

const materials = [
  { value: 'concrete', label: 'Concrete', n: 0.013 },
  { value: 'pvc', label: 'PVC', n: 0.009 },
];

const BoxCulvertInputs = ({
  width,
  setWidth,
  height,
  setHeight,
  flowHeight,
  setFlowHeight,
  slope,
  setSlope,
  rainIntensity,
  setRainIntensity,
  calculationArea,
  setCalculationArea,
  material,
  setMaterial,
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

      {/* Flow Height */}
      <div className="space-y-2">
        <Label htmlFor="flowHeight">Flow Height (%)</Label>
        <Input
          id="flowHeight"
          type="number"
          step="1"
          min="1"
          max="100"
          value={flowHeight}
          onChange={(e) => setFlowHeight(Number(e.target.value))}
        />
        <p className="text-xs text-muted-foreground">
          Percentage of culvert height filled with water
        </p>
      </div>

      {/* Slope */}
      <div className="space-y-2">
        <Label htmlFor="slope">Slope (%)</Label>
        <Input
          id="slope"
          type="number"
          step="0.01"
          min="0.01"
          value={slope}
          onChange={(e) => setSlope(Number(e.target.value))}
        />
        <p className="text-xs text-muted-foreground">
          = {(slope * 10).toFixed(1)} ‰ or 1:{(100/slope).toFixed(0)}
        </p>
      </div>

      {/* Rain Intensity */}
      <div className="space-y-2">
        <Label htmlFor="rainIntensity">Rain Intensity (L/s/Ha)</Label>
        <Input
          id="rainIntensity"
          type="number"
          step="1"
          min="1"
          value={rainIntensity}
          onChange={(e) => setRainIntensity(Number(e.target.value))}
        />
      </div>

      {/* Calculation Area */}
      <div className="space-y-2">
        <Label htmlFor="calculationArea">Calculation Area (Ha)</Label>
        <Input
          id="calculationArea"
          type="number"
          step="0.01"
          min="0.01"
          value={calculationArea}
          onChange={(e) => setCalculationArea(Number(e.target.value))}
        />
      </div>

      {/* Material */}
      <div className="space-y-2">
        <Label>Material</Label>
        <Select value={material} onValueChange={setMaterial}>
          <SelectTrigger>
            <SelectValue placeholder="Select material" />
          </SelectTrigger>
          <SelectContent>
            {materials.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {m.label} (n={m.n})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
