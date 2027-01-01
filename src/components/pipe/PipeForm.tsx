import { Plus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FieldError, FormData, FormPoint, FormValue, isShown } from "@/lib/pipeDrawing/store";
import work, { PipeData, PipeField } from "@/lib/pipeDrawing/work";
import { usePipeText } from "./usePipeText";

interface PipeFormProps {
  form: FormData;
  data: PipeData;
  errors: Record<string, FieldError>;
  onChange: (id: string, value: FormValue) => void;
}

const PipeForm = ({ form, data, errors, onChange }: PipeFormProps) => {
  const { t } = useTranslation();
  const text = usePipeText();

  const errorText = (error: FieldError) => {
    if (error.kind === "range") return t("pipe.range", { min: error.min, max: error.max });
    return t(error.kind === "points" ? "pipe.needPoints" : "pipe.needNumber");
  };
  const showError = (id: string) =>
    errors[id] && (
      <p id={`pipe-${id}-error`} className="text-xs text-destructive">
        {errorText(errors[id])}
      </p>
    );

  const renderPoints = (field: PipeField) => {
    const points = form[field.id] as FormPoint[];
    const update = (index: number, change: Partial<FormPoint>) =>
      onChange(field.id, points.map((point, i) => (i === index ? { ...point, ...change } : point)));
    return (
      <div key={field.id} className="sm:col-span-2 space-y-2">
        <p className="text-sm text-muted-foreground">{text(field.label)}</p>
        <div className="grid grid-cols-[1fr_1fr_2.5rem] gap-2 text-xs text-muted-foreground">
          {field.cols.map((column, i) => (
            <span key={i}>{text(column)}</span>
          ))}
        </div>
        {points.map((point, i) => (
          <div key={i} className="space-y-1">
            <div className="grid grid-cols-[1fr_1fr_2.5rem] gap-2">
              {(["x", "z"] as const).map((axis, column) => (
                <Input
                  key={axis}
                  aria-label={text(field.cols[column])}
                  aria-invalid={!!errors[`${field.id}${i}`]}
                  className={errors[`${field.id}${i}`] ? "border-destructive" : ""}
                  value={point[axis]}
                  onChange={(e) => update(i, { [axis]: e.target.value })}
                />
              ))}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("pipe.removePoint")}
                onClick={() => onChange(field.id, points.filter((_, j) => j !== i))}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            {showError(`${field.id}${i}`)}
          </div>
        ))}
        {showError(field.id)}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange(field.id, [...points, { x: "", z: "" }])}>
          <Plus className="w-4 h-4 mr-2" />
          {t("pipe.addPoint")}
        </Button>
      </div>
    );
  };

  const renderField = (field: PipeField) => {
    if (!isShown(field, data)) return null;
    const id = `pipe-${field.id}`;
    const value = form[field.id];

    if (field.kind === "points") return renderPoints(field);
    if (field.kind === "check") {
      return (
        <div key={field.id} className="sm:col-span-2 flex items-center gap-3">
          <Checkbox id={id} checked={value as boolean} onCheckedChange={(checked) => onChange(field.id, checked === true)} />
          <Label htmlFor={id}>{text(field.label)}</Label>
        </div>
      );
    }
    if (field.kind === "select") {
      return (
        <div key={field.id} className="sm:col-span-2 space-y-2">
          <Label htmlFor={id}>{text(field.label)}</Label>
          <Select value={value as string} onValueChange={(next) => onChange(field.id, next)}>
            <SelectTrigger id={id}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {field.opts.map(([option, label]) => (
                <SelectItem key={option} value={option}>
                  {text(label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );
    }
    return (
      <div key={field.id} className={`flex flex-col justify-end gap-2 ${field.wide ? "sm:col-span-2" : ""}`}>
        <Label htmlFor={id} className="leading-snug">
          {text(field.label)}
          {field.unit && <span className="text-muted-foreground font-normal">, {text(field.unit)}</span>}
        </Label>
        <Input
          id={id}
          inputMode={field.min < 0 ? undefined : "decimal"}
          aria-invalid={!!errors[field.id]}
          aria-describedby={errors[field.id] ? `${id}-error` : undefined}
          className={errors[field.id] ? "border-destructive" : ""}
          value={value as string}
          onChange={(e) => onChange(field.id, e.target.value)}
        />
        {showError(field.id)}
      </div>
    );
  };

  const hasError = (ids: PipeField[]) =>
    ids.some((field) => Object.keys(errors).some((key) => key === field.id || (field.kind === "points" && key.startsWith(field.id))));

  return (
    <Accordion type="multiple" defaultValue={work.groups.flatMap((group, i) => (group.open ? [String(i)] : []))}>
      {work.groups.map((group, i) => (
        <AccordionItem key={i} value={String(i)}>
          <AccordionTrigger className={hasError(group.fields) ? "text-destructive" : ""}>{text(group.title)}</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-1 pt-1">{group.fields.map(renderField)}</div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

export default PipeForm;
