import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";
import { getManningN, standardDiameters } from "@/lib/hydraulics";

interface InputPanelProps {
  diameter: number;
  setDiameter: (value: number) => void;
  length: number;
  setLength: (value: number) => void;
  slope: number;
  setSlope: (value: number) => void;
  material: string;
  setMaterial: (value: string) => void;
  manningN: number;
  setManningN: (value: number) => void;
  designFlow: string;
  setDesignFlow: (value: string) => void;
  onCalculate: () => void;
  onReset: () => void;
}

const materials = [
  { value: 'pvc', label: 'PVC', n: 0.009 },
  { value: 'hdpe', label: 'HDPE', n: 0.009 },
  { value: 'concrete_smooth', label: 'Concrete (Smooth)', n: 0.011 },
  { value: 'concrete', label: 'Concrete (Average)', n: 0.013 },
  { value: 'concrete_rough', label: 'Concrete (Rough)', n: 0.015 },
  { value: 'steel', label: 'Steel', n: 0.012 },
  { value: 'cast_iron', label: 'Cast Iron', n: 0.013 },
  { value: 'clay', label: 'Vitrified Clay', n: 0.013 },
  { value: 'corrugated_metal', label: 'Corrugated Metal', n: 0.024 }
];

const InputPanel = ({
  diameter,
  setDiameter,
  length,
  setLength,
  slope,
  setSlope,
  material,
  setMaterial,
  manningN,
  setManningN,
  designFlow,
  setDesignFlow,
  onCalculate,
  onReset
}: InputPanelProps) => {

  const handleMaterialChange = (value: string) => {
    setMaterial(value);
    setManningN(getManningN(value));
  };

  return (
    <div className="bg-card border border-border p-6 h-full">
      <h2 className="text-lg font-semibold text-foreground mb-6">Pipe Parameters</h2>
      
      <div className="space-y-5">
        {/* Diameter */}
        <div className="space-y-2">
          <Label htmlFor="diameter">Diameter (mm)</Label>
          <Select 
            value={diameter.toString()} 
            onValueChange={(v) => setDiameter(Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select diameter" />
            </SelectTrigger>
            <SelectContent>
              {standardDiameters.map((d) => (
                <SelectItem key={d} value={d.toString()}>
                  DN {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Length */}
        <div className="space-y-2">
          <Label htmlFor="length">Pipe Length (m)</Label>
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

        {/* Material */}
        <div className="space-y-2">
          <Label>Pipe Material</Label>
          <Select value={material} onValueChange={handleMaterialChange}>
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
            <p className="text-xs text-muted-foreground">
              Enter to check specific flow against capacity
            </p>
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
    </div>
  );
};

export default InputPanel;
