import { Circle, Square, Triangle, Waves, Lock, RectangleHorizontal } from "lucide-react";

export type StructureType = 
  | 'circular_culvert' 
  | 'box_culvert' 
  | 'rectangular_channel' 
  | 'trapezoidal_channel' 
  | 'triangular_channel'
  | 'arc_channel';

interface StructureOption {
  type: StructureType;
  label: string;
  description: string;
  icon: React.ReactNode;
  available: boolean;
}

const structureOptions: StructureOption[] = [
  {
    type: 'circular_culvert',
    label: 'Circular Culvert',
    description: 'Road crossing culverts',
    icon: <Circle className="w-6 h-6" />,
    available: true
  },
  {
    type: 'box_culvert',
    label: 'Box Culvert',
    description: 'Rectangular concrete culverts',
    icon: <RectangleHorizontal className="w-6 h-6" />,
    available: true
  },
  {
    type: 'rectangular_channel',
    label: 'Rectangular Channel',
    description: 'Open channels with vertical sides',
    icon: <Square className="w-6 h-6" />,
    available: false
  },
  {
    type: 'trapezoidal_channel',
    label: 'Trapezoidal Channel',
    description: 'Open channels with sloped sides',
    icon: <Waves className="w-6 h-6" />,
    available: false
  },
  {
    type: 'triangular_channel',
    label: 'Triangular Channel',
    description: 'V-shaped drainage channels',
    icon: <Triangle className="w-6 h-6" />,
    available: false
  }
];

interface StructureSelectorProps {
  selectedType: StructureType | null;
  onSelect: (type: StructureType) => void;
}

const StructureSelector = ({ selectedType, onSelect }: StructureSelectorProps) => {
  return (
    <div className="bg-card border border-border p-6">
      <h2 className="text-lg font-semibold text-foreground mb-2">Select Structure Type</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Choose the hydraulic structure you want to calculate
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
                  {option.label}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {option.available ? option.description : 'Coming soon with sign-in'}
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
