import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import StructureIcon from "./StructureIcons";

export type StructureType = 
  | 'circular_culvert' 
  | 'box_culvert' 
  | 'rectangular_channel' 
  | 'trapezoidal_channel' 
  | 'triangular_channel'
  | 'arc_channel';

interface StructureOption {
  type: StructureType;
  labelKey: string;
  descKey: string;
  icon: React.ReactNode;
  available: boolean;
}

const structureOptions: StructureOption[] = [
  {
    type: 'circular_culvert',
    labelKey: 'calculator.circularCulvert',
    descKey: 'calculator.circularCulvertDesc',
    icon: <StructureIcon type="circular_culvert" />,
    available: true
  },
  {
    type: 'box_culvert',
    labelKey: 'calculator.boxCulvert',
    descKey: 'calculator.boxCulvertDesc',
    icon: <StructureIcon type="box_culvert" />,
    available: true
  },
  {
    type: 'rectangular_channel',
    labelKey: 'calculator.rectangularChannel',
    descKey: 'calculator.rectangularChannelDesc',
    icon: <StructureIcon type="rectangular_channel" />,
    available: false
  },
  {
    type: 'trapezoidal_channel',
    labelKey: 'calculator.trapezoidalChannel',
    descKey: 'calculator.trapezoidalChannelDesc',
    icon: <StructureIcon type="trapezoidal_channel" />,
    available: false
  },
  {
    type: 'triangular_channel',
    labelKey: 'calculator.triangularChannel',
    descKey: 'calculator.triangularChannelDesc',
    icon: <StructureIcon type="triangular_channel" />,
    available: false
  }
];

interface StructureSelectorProps {
  selectedType: StructureType | null;
  onSelect: (type: StructureType) => void;
}

const StructureSelector = ({ selectedType, onSelect }: StructureSelectorProps) => {
  const { t } = useTranslation();

  return (
    <div className="bg-card border border-border p-6">
      <h2 className="text-lg font-semibold text-foreground mb-2">{t('calculator.selectStructure')}</h2>
      <p className="text-sm text-muted-foreground mb-6">
        {t('calculator.selectStructureDesc')}
      </p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {structureOptions.map((option) => (
          <button
            key={option.type}
            onClick={() => option.available && onSelect(option.type)}
            disabled={!option.available}
            className={`
              p-4 border text-left transition-all relative
              ${!option.available 
                ? 'border-border bg-muted/30 cursor-not-allowed opacity-60'
                : selectedType === option.type 
                  ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                  : 'border-border hover:border-primary/50 hover:bg-muted/50'
              }
            `}
          >
            {!option.available && (
              <div className="absolute top-2 right-2">
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
            <div className="flex items-start gap-3">
              <div className={`
                p-2 rounded
                ${!option.available
                  ? 'bg-muted text-muted-foreground'
                  : selectedType === option.type 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'
                }
              `}>
                {option.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground text-sm">
                  {t(option.labelKey)}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {option.available ? t(option.descKey) : t('calculator.comingSoon')}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StructureSelector;
