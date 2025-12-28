import { 
  Calculator, 
  FileCheck, 
  Download, 
  Layers, 
  Gauge, 
  Shield 
} from "lucide-react";

const features = [
  {
    icon: Calculator,
    title: "Precise Calculations",
    description: "Manning equation, Darcy-Weisbach, and Rational Method calculations with engineering precision."
  },
  {
    icon: Layers,
    title: "Multiple Structure Types",
    description: "Pipes, open channels, culverts, and drainage systems — all supported in one platform."
  },
  {
    icon: FileCheck,
    title: "Automatic Verification",
    description: "Instant pass/fail checks for velocity limits, capacity, self-cleansing, and freeboard."
  },
  {
    icon: Gauge,
    title: "Real-Time Results",
    description: "Flow rate, velocity, depth, hydraulic radius, and headloss calculated instantly."
  },
  {
    icon: Download,
    title: "PDF Export",
    description: "Generate professional calculation reports with all inputs, results, and conclusions."
  },
  {
    icon: Shield,
    title: "Engineering Standards",
    description: "Built for professional engineers following industry-standard methodologies."
  }
];

const Features = () => {
  return (
    <section id="features" className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Built for Engineers
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional hydraulic calculations without the complexity. 
            Clear inputs, precise outputs, trustworthy results.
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
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
