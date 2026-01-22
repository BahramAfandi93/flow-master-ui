import { useState } from "react";
import { useTranslation } from "react-i18next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CloudRain, Search, MapPin, ExternalLink } from "lucide-react";

// External resources for countries with official rain intensity data
const externalResources = [
  {
    id: "azerbaijan",
    name: "Azerbaijan",
    nameAz: "Azərbaycan",
    nameRu: "Азербайджан",
    url: "https://1drv.ms/b/c/af57245763527032/IQC4ptO68ns8SKwHKfPwEMu4AQP2Px1jHZsuG-RxPfAOwjY?e=xMbUzr/",
    description: "Decision of the Board of the State Committee for Urban Planning and Architecture of the Republic of Azerbaijan",
    descriptionAz: "Azərbaycan Respublikası Dövlət Şəhərsalma və Arxitektura Komitəsinin Kollegiyasının qərarı",
    descriptionRu: "Решение Совета Государственного комитета по градостроительству и архитектуре Азербайджанской Республики",
  },
  {
    id: "turkey",
    name: "Turkey",
    nameAz: "Türkiyə",
    nameRu: "Турция",
    url: "https://www.mgm.gov.tr",
    description: "Turkish State Meteorological Service (MGM)\n",
    descriptionAz: "Türkiyə Dövlət Meteorologiya Xidməti (MGM)\n",
    descriptionRu: "Турецкая государственная метеорологическая служба (MGM)\n",
  },
  {
    id: "russia",
    name: "Russia",
    nameAz: "Rusiya",
    nameRu: "Россия",
    url: "https://1drv.ms/b/c/af57245763527032/IQASChC5mISnT4F7QHGU4kVGAUSSGRn8xTTu6wMp_lSyNIY?e=emguXy",
    description: "Sewerage. External networks and structures. SNiP 2.04.03-85",
    descriptionAz: "Kanalizasiya. Xarici şəbəkə və qurğular. SNiP 2.04.03.85",
    descriptionRu: "Канализация. Наружные сети и сооружения. СНиП 2.04.03-85",
  },
  {
    id: "usa",
    name: "United States",
    nameAz: "ABŞ",
    nameRu: "США",
    url: "https://hdsc.nws.noaa.gov/pfds/index.html",
    description: "NOAA Precipitation Frequency Data Server",
    descriptionAz: "NOAA Yağıntı Tezliyi Məlumat Serveri",
    descriptionRu: "Сервер данных о частоте осадков NOAA",
  },
  {
    id: "germany",
    name: "Germany",
    nameAz: "Almaniya",
    nameRu: "Германия",
    url: "https://www.dwd.de/DE/leistungen/kostra_dwd_2020/kostra_dwd_2020.html",
    description: "German Weather Service (DWD) - KOSTRA Database",
    descriptionAz: "Alman Hava Xidməti (DWD) - KOSTRA Verilənlər Bazası",
    descriptionRu: "Немецкая метеорологическая служба (DWD) - База данных KOSTRA",
  },
  {
    id: "switzerland",
    name: "Switzerland",
    nameAz: "İsveçrə",
    nameRu: "Швейцария",
    url: "https://www.meteoswiss.admin.ch",
    description: "MeteoSwiss - Federal Office of Meteorology",
    descriptionAz: "MeteoSwiss - Federal Meteorologiya Ofisi",
    descriptionRu: "MeteoSwiss - Федеральное управление метеорологии",
  },
];

const RainData = () => {
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");

  const currentLang = i18n.language;

  const getCountryName = (resource: typeof externalResources[0]) => {
    if (currentLang === "az") return resource.nameAz;
    if (currentLang === "ru") return resource.nameRu;
    return resource.name;
  };

  const getResourceDescription = (resource: typeof externalResources[0]) => {
    if (currentLang === "az") return resource.descriptionAz;
    if (currentLang === "ru") return resource.descriptionRu;
    return resource.description;
  };

  const filteredResources = externalResources.filter((resource) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return getCountryName(resource).toLowerCase().includes(query) ||
           getResourceDescription(resource).toLowerCase().includes(query);
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-6">
          {/* Page Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 text-sm font-medium mb-4">
              <CloudRain className="w-4 h-4" />
              {t('rainData.badge')}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t('rainData.title')}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('rainData.subtitle')}
            </p>
          </div>

          {/* Search */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5" />
                {t('rainData.filterTitle')}
              </CardTitle>
              <CardDescription>{t('rainData.filterDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                placeholder={t('rainData.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
            </CardContent>
          </Card>

          {/* External Resources Grid */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{t('rainData.externalResources')}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.map((resource) => (
                <Card key={resource.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <MapPin className="w-5 h-5 text-primary" />
                      {getCountryName(resource)}
                    </CardTitle>
                    <CardDescription>{getResourceDescription(resource)}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full gap-2">
                        <ExternalLink className="w-4 h-4" />
                        {t('rainData.visitWebsite')}
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Info Card */}
          <Card className="mt-8 bg-muted/50">
            <CardHeader>
              <CardTitle className="text-lg">{t('rainData.infoTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>{t('rainData.infoText1')}</p>
              <p>{t('rainData.infoText2')}</p>
              <p>{t('rainData.infoText3')}</p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RainData;

