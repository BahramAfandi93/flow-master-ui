import { FormEvent, useState } from "react";
import { ChevronLeft, Loader2, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fields, toNumber } from "@/lib/pipeDrawing/store";
import work, { PipeQuestion, PipeSection, PipeValue } from "@/lib/pipeDrawing/work";
import { usePipeText } from "./usePipeText";

const optionClass = "p-4 border text-left transition-all border-border hover:border-primary/50 hover:bg-muted/50";
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const BackButton = ({ onClick }: { onClick: () => void }) => {
  const { t } = useTranslation();
  return (
    <Button variant="ghost" size="sm" onClick={onClick} className="mt-6 text-muted-foreground hover:text-foreground">
      <ChevronLeft className="w-4 h-4 mr-1" />
      {t("pipe.back")}
    </Button>
  );
};

interface UploadStepProps {
  busy: boolean;
  error: string | null;
  onFile: (file: File) => void;
  onManual: () => void;
}

export const UploadStep = ({ busy, error, onFile, onManual }: UploadStepProps) => {
  const { t } = useTranslation();
  const text = usePipeText();
  const [over, setOver] = useState(false);

  return (
    <div className="bg-card border border-border p-6">
      {error && (
        <p role="alert" className="mb-4 border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <label
        className={`relative flex flex-col items-center justify-center gap-2 min-h-60 p-6 text-center border-2 border-dashed cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-ring ${
          over ? "border-primary bg-primary/10" : "border-primary/40 bg-primary/5 hover:bg-primary/10"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const file = e.dataTransfer.files[0];
          if (file && !busy) onFile(file);
        }}
      >
        <input
          type="file"
          accept=".dxf"
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = "";
            if (file) onFile(file);
          }}
        />
        {busy ? <Loader2 className="w-10 h-10 text-primary animate-spin" /> : <Upload className="w-10 h-10 text-primary" />}
        <span className="text-lg font-semibold text-foreground">{t(busy ? "pipe.reading" : "pipe.choose")}</span>
        {!busy && <span className="text-sm text-muted-foreground">{t("pipe.drag")}</span>}
        <span className="text-sm text-muted-foreground max-w-lg mt-2">{text(work.accept)}</span>
      </label>
      <Button variant="outline" className="mt-4" disabled={busy} onClick={onManual}>
        {t("pipe.manual")}
      </Button>
    </div>
  );
};

interface PickStepProps {
  sections: PipeSection[];
  onPick: (section: PipeSection) => void;
  onBack: () => void;
}

export const PickStep = ({ sections, onPick, onBack }: PickStepProps) => {
  const text = usePipeText();
  return (
    <div className="bg-card border border-border p-6">
      <h2 className="text-xl font-semibold text-foreground mb-4">{text(work.pick)}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sections.map((section, i) => (
          <button key={i} type="button" className={`${optionClass} font-medium`} onClick={() => onPick(section)}>
            {text(work.pickName(section))}
          </button>
        ))}
      </div>
      <BackButton onClick={onBack} />
    </div>
  );
};

interface QuestionStepProps {
  question: PipeQuestion;
  index: number;
  total: number;
  /** The earlier answer, when the question was already answered. */
  answer?: PipeValue;
  onAnswer: (value: PipeValue) => void;
  onBack: () => void;
}

export const QuestionStep = ({ question, index, total, answer, onAnswer, onBack }: QuestionStepProps) => {
  const { t } = useTranslation();
  const text = usePipeText();
  const field = fields.find((item) => item.id === question.id);
  const isOption = question.opts.some(([value]) => same(value, answer));
  const [own, setOwn] = useState(answer !== undefined && !isOption ? String(answer) : "");
  const [error, setError] = useState("");

  const submitOwn = (e: FormEvent) => {
    e.preventDefault();
    const value = toNumber(own);
    if (!isFinite(value)) setError(t("pipe.needNumber"));
    else if (value < field.min || value > field.max) setError(t("pipe.range", { min: field.min, max: field.max }));
    else onAnswer(value);
  };

  return (
    <div className="bg-card border border-border p-6">
      <p className="text-sm text-muted-foreground mb-1">{t("pipe.question", { n: index + 1, total })}</p>
      <h2 className="text-xl font-semibold text-foreground">{text(question.q)}</h2>
      {question.hint && <p className="text-sm text-muted-foreground mt-1">{text(question.hint)}</p>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
        {question.opts.map(([value, label], i) => (
          <button
            key={i}
            type="button"
            aria-pressed={same(value, answer)}
            className={same(value, answer) ? "p-4 border text-left border-primary bg-primary/5 ring-1 ring-primary" : optionClass}
            onClick={() => onAnswer(value)}
          >
            <span className="font-medium text-foreground">{text(label)}</span>
            {i === 0 && <span className="block text-xs text-muted-foreground mt-1">{t("pipe.default")}</span>}
          </button>
        ))}
      </div>

      {question.own && (
        <form onSubmit={submitOwn} className="mt-5">
          <Label htmlFor="pipe-own">
            {t("pipe.own")}
            {field.unit && `, ${text(field.unit)}`}
          </Label>
          <div className="flex gap-3 mt-2 max-w-sm">
            <Input
              id="pipe-own"
              inputMode={field.min < 0 ? undefined : "decimal"}
              aria-invalid={!!error}
              value={own}
              onChange={(e) => setOwn(e.target.value)}
            />
            <Button type="submit">{t("pipe.next")}</Button>
          </div>
          {error && (
            <p role="alert" className="text-xs text-destructive mt-2">
              {error}
            </p>
          )}
        </form>
      )}
      <BackButton onClick={onBack} />
    </div>
  );
};
