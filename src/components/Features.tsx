import { 
  Calculator, 
  FileCheck, 
  Download, 
  Layers, 
  Gauge, 
  Shield 
} from "lucide-react";
import { useTranslation } from "react-i18next";

const Features = () => {
  const { t } = useTranslation();

  const features = [
    {
      icon: Calculator,
      titleKey: "features.preciseCalculations",
      descKey: "features.preciseCalculationsDesc"
    },
    {
      icon: Layers,
      titleKey: "features.multipleStructures",
      descKey: "features.multipleStructuresDesc"
    },
    {
      icon: FileCheck,
      titleKey: "features.autoVerification",
      descKey: "features.autoVerificationDesc"
    },
    {
      icon: Gauge,
      titleKey: "features.realTimeResults",
      descKey: "features.realTimeResultsDesc"
    },
    {
      icon: Download,
      titleKey: "features.pdfExport",
      descKey: "features.pdfExportDesc"
    },
    {
      icon: Shield,
      titleKey: "features.engineeringStandards",
      descKey: "features.engineeringStandardsDesc"
    }
  ];

  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t('features.title')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('features.subtitle')}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-card border border-border p-6 hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(feature.titleKey)}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {t(feature.descKey)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
