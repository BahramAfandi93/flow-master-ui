import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calculator, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation();

  const materials = [
    { value: 'concrete', labelKey: 'calculator.concrete', n: 0.013 },
    { value: 'pvc', labelKey: 'calculator.pvc', n: 0.009 },
  ];

  return (
    <div className="space-y-5">
      {/* Width */}
      <div className="space-y-2">
        <Label htmlFor="width">{t('calculator.width')}</Label>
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
        <Label htmlFor="height">{t('calculator.height')}</Label>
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
          {t('calculator.flowHeightBoxDesc')}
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

export default BoxCulvertInputs;
