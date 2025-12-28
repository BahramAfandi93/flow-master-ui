import { Droplets } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-secondary py-12">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg text-secondary-foreground">FlowMaster</span>
          </div>
          
          <p className="text-secondary-foreground/70 text-sm">
            Engineering-grade hydraulic calculations for civil engineers.
          </p>
          
          <p className="text-secondary-foreground/50 text-sm">
            © {new Date().getFullYear()} FlowMaster
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
