import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";

interface TrapezoidalChannelInputsProps {
  bottomWidth: number;
  setBottomWidth: (value: number) => void;
  sideSlope: number;
  setSideSlope: (value: number) => void;
  depth: number;
  setDepth: (value: number) => void;
  channelLength: number;
  setChannelLength: (value: number) => void;
  slope: number;
  setSlope: (value: number) => void;
  manningN: number;
  setManningN: (value: number) => void;
  designFlow: string;
  setDesignFlow: (value: string) => void;
  onCalculate: () => void;
  onReset: () => void;
}

const TrapezoidalChannelInputs = ({
  bottomWidth,
  setBottomWidth,
  sideSlope,
  setSideSlope,
  depth,
  setDepth,
  channelLength,
  setChannelLength,
  slope,
  setSlope,
  manningN,
  setManningN,
  designFlow,
  setDesignFlow,
  onCalculate,
  onReset
}: TrapezoidalChannelInputsProps) => {

  return (
    <div className="space-y-5">
      {/* Bottom Width */}
      <div className="space-y-2">
        <Label htmlFor="bottomWidth">Bottom Width (m)</Label>
        <Input
          id="bottomWidth"
          type="number"
          step="0.1"
          min="0.1"
          value={bottomWidth}
          onChange={(e) => setBottomWidth(Number(e.target.value))}
        />
      </div>

      {/* Side Slope */}
      <div className="space-y-2">
        <Label htmlFor="sideSlope">Side Slope (z:1)</Label>
        <Input
          id="sideSlope"
          type="number"
          step="0.1"
          min="0"
          value={sideSlope}
          onChange={(e) => setSideSlope(Number(e.target.value))}
        />
        <p className="text-xs text-muted-foreground">
          Horizontal:Vertical (e.g., 2:1 = 2)
        </p>
      </div>

      {/* Depth */}
      <div className="space-y-2">
        <Label htmlFor="depth">Design Depth (m)</Label>
        <Input
          id="depth"
          type="number"
          step="0.1"
          min="0.1"
          value={depth}
          onChange={(e) => setDepth(Number(e.target.value))}
        />
      </div>

      {/* Channel Length */}
      <div className="space-y-2">
        <Label htmlFor="channelLength">Channel Length (m)</Label>
        <Input
          id="channelLength"
          type="number"
          step="0.1"
          min="0.1"
          value={channelLength}
          onChange={(e) => setChannelLength(Number(e.target.value))}
        />
      </div>

      {/* Slope */}
      <div className="space-y-2">
        <Label htmlFor="slope">Bed Slope (%)</Label>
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
          Concrete: 0.012 | Earth: 0.022-0.030 | Grass: 0.025-0.035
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
            placeholder="Leave empty for full capacity"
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

export default TrapezoidalChannelInputs;
