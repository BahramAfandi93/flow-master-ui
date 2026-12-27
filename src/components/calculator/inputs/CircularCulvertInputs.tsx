import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";
import { standardDiameters } from "@/lib/hydraulics";
import { useTranslation } from "react-i18next";

interface CircularCulvertInputsProps {
  diameter: number;
  setDiameter: (value: number) => void;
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

const CircularCulvertInputs = ({
  diameter,
  setDiameter,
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
}: CircularCulvertInputsProps) => {
  const { t } = useTranslation();

  const materials = [
    { value: 'concrete', labelKey: 'calculator.concrete', n: 0.013 },
    { value: 'pvc', labelKey: 'calculator.pvc', n: 0.009 },
  ];

  return (
    <div className="space-y-5">
      {/* Diameter */}
      <div className="space-y-2">
        <Label htmlFor="diameter">{t('calculator.diameter')}</Label>
        <Select 
          value={diameter.toString()} 
          onValueChange={(v) => setDiameter(Number(v))}
        >
          <SelectTrigger>
            <SelectValue placeholder={t('calculator.selectDiameter')} />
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

      {/* Flow Height */}
      <div className="space-y-2">
        <Label htmlFor="flowHeight">{t('calculator.flowHeight')}</Label>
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
          {t('calculator.flowHeightDesc')}
        </p>
      </div>

      {/* Slope */}
      <div className="space-y-2">
        <Label htmlFor="slope">{t('calculator.slope')}</Label>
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
        <Label htmlFor="rainIntensity">{t('calculator.rainIntensity')}</Label>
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
        <Label htmlFor="calculationArea">{t('calculator.calculationArea')}</Label>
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
        <Label>{t('calculator.material')}</Label>
        <Select value={material} onValueChange={setMaterial}>
          <SelectTrigger>
            <SelectValue placeholder={t('calculator.selectMaterial')} />
          </SelectTrigger>
          <SelectContent>
            {materials.map((m) => (
              <SelectItem key={m.value} value={m.value}>
                {t(m.labelKey)} (n={m.n})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button onClick={onCalculate} className="flex-1">
          <Calculator className="w-4 h-4 mr-2" />
          {t('calculator.calculate')}
        </Button>
        <Button variant="outline" onClick={onReset}>
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default CircularCulvertInputs;
