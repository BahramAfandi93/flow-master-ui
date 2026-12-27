import { Suspense, lazy, useState } from "react";
import { useTranslation } from "react-i18next";
import { Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Loaded on first use, because the map data is large.
const RainMapDialog = lazy(() => import("@/components/calculator/RainMapDialog"));

interface RainIntensityInputProps {
  value: number;
  onChange: (value: number) => void;
}

const RainIntensityInput = ({ value, onChange }: RainIntensityInputProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [requested, setRequested] = useState(false);

  const openMap = () => {
    setRequested(true);
    setOpen(true);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="rainIntensity">{t('calculator.rainIntensity')}</Label>
      <div className="flex gap-2">
        <Input
          id="rainIntensity"
          type="number"
          step="1"
          min="1"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="shrink-0"
          title={t('rainMap.open')}
          aria-label={t('rainMap.open')}
          onClick={openMap}
        >
          <Map className="h-4 w-4" />
        </Button>
      </div>
      {requested && (
        <Suspense fallback={null}>
          <RainMapDialog open={open} onOpenChange={setOpen} onSelect={onChange} />
        </Suspense>
      )}
    </div>
  );
};

export default RainIntensityInput;
