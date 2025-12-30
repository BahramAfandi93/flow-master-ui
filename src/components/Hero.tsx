import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calculator, FileDown, CheckCircle } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const Hero = () => {
  const { t } = useTranslation();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBg})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/95 via-secondary/90 to-primary/80" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 pt-24 pb-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-primary/20 border border-primary/30 px-4 py-2 mb-6">
            <span className="text-sm font-medium text-primary-foreground">{t('hero.badge')}</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
            {t('hero.title')}
            <br />
            <span className="text-accent">{t('hero.titleHighlight')}</span>
          </h1>
          
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl">
            {t('hero.description')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Link to="/calculator">
              <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
                {t('hero.startCalculating')}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" className="w-full sm:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                {t('hero.signInToSave')}
              </Button>
            </Link>
          </div>
          
          {/* Feature Pills */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 text-primary-foreground/90">
              <Calculator className="w-4 h-4" />
              <span className="text-sm">{t('features.manning')}</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/90">
              <FileDown className="w-4 h-4" />
              <span className="text-sm">{t('features.pdfReports')}</span>
            </div>
            <div className="flex items-center gap-2 text-primary-foreground/90">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">{t('features.passFailChecks')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
