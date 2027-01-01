import {Link} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {Button} from "@/components/ui/button";
import {Droplets} from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const Header = () => {
    const {t} = useTranslation();

    return (
        <header
            className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary flex items-center justify-center">
                        <Droplets className="w-5 h-5 text-primary-foreground"/>
                    </div>
                    <span className="font-semibold text-lg text-foreground">FlowMaster</span>
                </Link>

                <nav className="hidden md:flex items-center gap-8">
                    <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t('nav.home')}
                    </Link>
                    <Link to="/calculator"
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t('nav.calculator')}
                    </Link>
                    <Link to="/pipe-drawing"
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t('nav.pipeDrawing')}
                    </Link>
                    <Link to="/rain-data"
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t('nav.rainData')}
                    </Link>
                    <a href="#features"
                       className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                        {t('nav.features')}
                    </a>
                </nav>

                <div className="flex items-center gap-3">
                    <LanguageSwitcher/>
                    <Link to="/auth">
                        <Button variant="outline" size="sm">
                            {t('nav.signIn')}
                        </Button>
                    </Link>
                    <Link to="/calculator" className="hidden sm:block">
                        <Button size="sm">
                            {t('hero.startCalculating')}
                        </Button>
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default Header;
