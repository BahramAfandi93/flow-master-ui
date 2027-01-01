import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import work, { PipeResult, PipeView } from "@/lib/pipeDrawing/work";
import { usePipeText } from "./usePipeText";

/** The preview is drawn for the width it gets, so its labels keep a readable size on a phone. */
const PipePreview = ({ view, result, minWidth }: { view: PipeView; result: PipeResult; minWidth: number }) => {
  const text = usePipeText();
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const picture = useMemo(
    () => (width ? view.draw(result, Math.max(minWidth, width), text) : null),
    [view, result, width, minWidth, text],
  );

  return (
    <div ref={box} className="overflow-x-auto">
      {picture && (
        // The markup is built from calculated numbers and fixed labels only
        <svg
          className="pipe-preview"
          width={picture.w}
          height={Math.round(picture.h)}
          viewBox={`0 0 ${picture.w} ${picture.h.toFixed(1)}`}
          role="img"
          aria-label={text(view.title)}
          dangerouslySetInnerHTML={{ __html: picture.o }}
        />
      )}
    </div>
  );
};

export const PipeSummary = ({ result }: { result: PipeResult }) => {
  const { t } = useTranslation();
  const text = usePipeText();
  const main = work.drawings.filter((view) => view.main);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {work.keys(result).map(([label, value, unit], i) => (
          <div key={i} className="bg-card border border-border border-t-4 border-t-primary p-4">
            <p className="text-sm text-muted-foreground">{text(label)}</p>
            <p className="text-2xl font-bold text-foreground tabular-nums">
              {value}
              {unit && <span className="text-sm font-medium text-muted-foreground ml-1">{text(unit)}</span>}
            </p>
          </div>
        ))}
      </div>

      {result.warn.length > 0 && (
        <div className="flex gap-3 border border-warning/40 bg-warning/10 p-4">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground">{t("pipe.check")}</p>
            <ul className="list-disc pl-5 mt-1 text-sm text-foreground space-y-1">
              {result.warn.map((warning, i) => (
                <li key={i}>{text(warning)}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {main.map((view, i) => (
        <section key={i} className="bg-card border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">{text(view.title)}</h2>
          <PipePreview view={view} result={result} minWidth={760} />
        </section>
      ))}
    </div>
  );
};

export const PipeBill = ({ result, onDownload }: { result: PipeResult; onDownload: () => void }) => {
  const { t } = useTranslation();
  const text = usePipeText();
  const groups = [...work.bill(result)].sort((a, b) => Number(!!b.total) - Number(!!a.total));

  return (
    <div className="space-y-6">
      <section className="bg-card border border-border p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-foreground">{t("pipe.bill")}</h2>
          <Button variant="outline" size="sm" onClick={onDownload}>
            <Download className="w-4 h-4 mr-2" />
            {t("pipe.downloadBill")}
          </Button>
        </div>
        <div className="space-y-5">
          {groups.map((group, i) => (
            <table key={i} className={`w-full text-sm ${group.total ? "bg-primary/5" : ""}`}>
              <caption className={`text-left font-medium text-foreground py-2 ${group.total ? "bg-primary/10 px-3" : ""}`}>
                {text(group.title)}
              </caption>
              <tbody>
                {group.rows.map(([label, unit, value, digits], j) => (
                  <tr key={j} className="border-t border-border">
                    <td className={`py-2 ${group.total ? "pl-3" : ""}`}>{text(label)}</td>
                    <td className="py-2 px-2 w-12 text-muted-foreground">{text(unit)}</td>
                    <td className={`py-2 w-24 text-right tabular-nums font-medium ${group.total ? "pr-3" : ""}`}>
                      {value.toFixed(digits)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
        {work.info(result).map((line, i) => (
          <p key={i} className="text-sm text-muted-foreground mt-4">
            {text(line)}
          </p>
        ))}
      </section>

      {work.drawings
        .filter((view) => !view.main)
        .map((view, i) => (
          <section key={i} className="bg-card border border-border p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">{text(view.title)}</h2>
            <PipePreview view={view} result={result} minWidth={300} />
          </section>
        ))}
    </div>
  );
};
