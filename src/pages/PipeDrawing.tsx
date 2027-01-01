import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Download, FilePlus2, Loader2, RotateCcw, Ruler } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PipeForm from "@/components/pipe/PipeForm";
import { PipeBill, PipeSummary } from "@/components/pipe/PipeResults";
import { PickStep, QuestionStep, UploadStep } from "@/components/pipe/PipeWizard";
import SavedPipes from "@/components/pipe/SavedPipes";
import { usePipeText } from "@/components/pipe/usePipeText";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { decode, parse } from "@/lib/pipeDrawing/dxf";
import {
  cleanData,
  downloadDxf,
  downloadFile,
  Draft,
  FormData,
  FormValue,
  loadDraft,
  loadPipes,
  newDraft,
  newId,
  parseForm,
  pipesFromFile,
  pipesToFile,
  SavedPipe,
  storeDraft,
  storePipes,
} from "@/lib/pipeDrawing/store";
import work, { PipeData, PipeResult, PipeSection, PipeSource, PipeValue } from "@/lib/pipeDrawing/work";

const STEPS = ["pipe.step1", "pipe.step2", "pipe.step3"];
const STEP_INDEX: Record<Draft["step"], number> = { file: 0, pick: 1, ask: 1, done: 2 };
const FILE_ERRORS: Record<string, string> = { dwg: "pipe.errDwg", binary: "pipe.errBinary", notdxf: "pipe.errNotDxf" };
/** Lets the browser show the busy state before heavy work blocks the page. */
const nextPaint = () => new Promise((resolve) => setTimeout(resolve, 30));

const PipeDrawing = () => {
  const { t } = useTranslation();
  const text = usePipeText();
  const [draft, setDraft] = useState<Draft>(() => loadDraft(text(work.sample.name)));
  const [pipes, setPipes] = useState<SavedPipe[]>(loadPipes);
  const [upload, setUpload] = useState<{ entities: unknown[]; sections: PipeSection[] } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [making, setMaking] = useState(false);

  useEffect(() => storeDraft(draft), [draft]);

  // Another tab may change the list, and saving must not overwrite that
  useEffect(() => {
    const refresh = () => setPipes(loadPipes());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const { data, errors } = useMemo(() => parseForm(draft.data), [draft.data]);
  const hasErrors = Object.keys(errors).length > 0;

  // The volumes take a moment to calculate, so typing does not wait for them
  const deferredForm = useDeferredValue(draft.data);
  const isDone = draft.step === "done";
  const calculated = useMemo(() => {
    if (!isDone) return null;
    const form = parseForm(deferredForm);
    return Object.keys(form.errors).length ? null : work.calc(form.data);
  }, [deferredForm, isDone]);
  const lastGood = useRef<PipeResult | null>(null);
  const calcError = calculated && "error" in calculated && calculated.error ? calculated.error : null;
  if (!isDone) lastGood.current = null;
  else if (calculated && !calcError) lastGood.current = calculated as PipeResult;
  const result = lastGood.current;
  const isInvalid = hasErrors || !!calcError;

  const change = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));
  const goTo = (patch: Partial<Draft>) => {
    setFileError(null);
    change(patch);
    window.scrollTo(0, 0);
  };
  const changeField = (id: string, value: FormValue) =>
    setDraft((current) => ({ ...current, data: { ...current.data, [id]: value } }));

  const pickSection = (entities: unknown[], section: PipeSection) => {
    const filled = work.fill(section);
    goTo({
      id: "",
      name: text(work.objName(filled)),
      data: cleanData(filled),
      step: "ask",
      question: 0,
      seen: [],
      src: { ...work.pack(entities, section), askPav: !section.d.pav },
    });
  };

  const readFile = async (file: File) => {
    setFileError(null);
    setReading(true);
    await nextPaint();
    try {
      const entities = parse(decode(await file.arrayBuffer())).ents;
      const sections = work.read(entities);
      const usable = sections.filter((section) => !section.bad);
      if (!usable.length) {
        setFileError(sections.length ? text(work.none) : t("pipe.errNoSection"));
      } else {
        setUpload({ entities, sections: usable });
        if (usable.length === 1) pickSection(entities, usable[0]);
        else goTo({ step: "pick" });
      }
    } catch (error) {
      console.error("DXF read error:", error);
      setFileError(t(FILE_ERRORS[(error as Error).message] ?? "pipe.errRead"));
    } finally {
      setReading(false);
    }
  };

  const questions = draft.step === "ask" ? work.ask(data, draft.src ?? {}) : [];
  const questionIndex = Math.min(draft.question, questions.length - 1);
  const question = questions[questionIndex];

  const answer = (value: PipeValue) => {
    let form: FormData = { ...draft.data, [question.id]: value as FormValue };
    let seen = draft.seen;
    const isNew = !seen.includes(question.id) || JSON.stringify(data[question.id]) !== JSON.stringify(value);
    if (question.after && isNew) {
      // The water direction decides the other levels, so later answers no longer hold
      form = cleanData(question.after({ ...data, [question.id]: value }));
      seen = [];
    }
    if (!seen.includes(question.id)) seen = [...seen, question.id];
    const isLast = questionIndex + 1 >= questions.length;
    goTo({ data: form, seen, question: isLast ? 0 : questionIndex + 1, step: isLast ? "done" : "ask" });
  };

  const goBack = () => {
    if (draft.step === "ask" && questionIndex > 0) goTo({ question: questionIndex - 1 });
    else goTo({ step: draft.step === "ask" && upload?.sections.length > 1 ? "pick" : "file" });
  };

  const makeDxf = async (values: PipeData, src: PipeSource | null) => {
    setMaking(true);
    await nextPaint();
    try {
      const fresh = work.calc(values);
      if ("error" in fresh && fresh.error) {
        toast.error(text(fresh.error));
        return;
      }
      const name = await downloadDxf(values, fresh as PipeResult, src);
      toast.success(t("pipe.downloaded", { name }));
    } catch (error) {
      console.error("DXF export error:", error);
      toast.error(t("pipe.makeFailed"));
    } finally {
      setMaking(false);
    }
  };

  const downloadBill = () => {
    const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const rows: string[][] = [[draft.name], [text(work.title)]];
    for (const [label, value, unit] of work.keys(result)) rows.push([text(label), unit ? text(unit) : "", value.replace(".", ",")]);
    for (const group of work.bill(result)) {
      rows.push([], [text(group.title)]);
      for (const [label, unit, value, digits] of group.rows) {
        rows.push([text(label), text(unit), value.toFixed(digits).replace(".", ",")]);
      }
    }
    rows.push([], [t("pipe.disclaimer")]);
    const name = draft.name.replace(/[\\/:*?"<>|]/g, " ").trim() || "pipe";
    // The byte order mark makes Excel read the letters correctly
    downloadFile(`${name}.csv`, "\ufeff" + rows.map((row) => row.map(quote).join(";")).join("\r\n"), "text/csv");
  };

  const updatePipes = (next: SavedPipe[]): boolean => {
    try {
      storePipes(next);
      setPipes(next);
      return true;
    } catch {
      toast.error(t("pipe.saveFailed"));
      return false;
    }
  };

  const savedPipe = pipes.find((pipe) => pipe.id === draft.id);
  const isUnsaved =
    !!savedPipe &&
    (savedPipe.name !== draft.name.trim() ||
      JSON.stringify(parseForm(savedPipe.data).data) !== JSON.stringify(data));

  const save = (asNew: boolean) => {
    const name = draft.name.trim();
    if (!name) {
      toast.error(t("pipe.needName"));
      return;
    }
    if (isInvalid) {
      toast.error(calcError ? text(calcError) : t("pipe.invalid"));
      return;
    }
    const id = savedPipe && !asNew ? savedPipe.id : newId();
    const pipe: SavedPipe = { id, name, data: cleanData(data), src: draft.src, at: new Date().toISOString() };
    if (updatePipes([pipe, ...pipes.filter((item) => item.id !== id)])) {
      change({ id, name });
      toast.success(t("pipe.saved"));
    }
  };

  const openPipe = (pipe: SavedPipe) => {
    setUpload(null);
    const seen = pipe.src ? work.ask(parseForm(pipe.data).data, pipe.src).map((item) => item.id) : [];
    goTo({ id: pipe.id, name: pipe.name, data: pipe.data, src: pipe.src, step: "done", question: 0, seen });
  };

  const renamePipe = (pipe: SavedPipe, name: string) => {
    if (updatePipes(pipes.map((item) => (item.id === pipe.id ? { ...item, name } : item))) && pipe.id === draft.id) {
      change({ name });
    }
  };

  const importPipes = async (file: File) => {
    const loaded = pipesFromFile(await file.text());
    if (!loaded) {
      toast.error(t("pipe.importBad"));
      return;
    }
    const key = (pipe: SavedPipe) => JSON.stringify([pipe.name, pipe.at]);
    const known = new Set(pipes.map(key));
    const added = loaded.filter((pipe) => !known.has(key(pipe)) && known.add(key(pipe)));
    if (updatePipes([...added, ...pipes])) {
      toast.success(t("pipe.imported", { added: added.length, same: loaded.length - added.length }));
    }
  };

  const startNew = () => {
    setUpload(null);
    setFileError(null);
    setDraft(newDraft(text(work.sample.name)));
    window.scrollTo(0, 0);
  };

  const simplifiedPlan = work.ready(draft.src);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 text-sm font-medium mb-4">
              <Ruler className="w-4 h-4" />
              {t("pipe.title")}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{text(work.title)}</h1>
            <p className="text-muted-foreground max-w-3xl">{text(work.note)}</p>
          </div>

          <ol className="grid grid-cols-3 gap-3">
            {STEPS.map((step, i) => {
              const current = STEP_INDEX[draft.step];
              return (
                <li
                  key={step}
                  aria-current={i === current ? "step" : undefined}
                  className={`border-t-4 pt-2 text-xs sm:text-sm ${
                    i === current
                      ? "border-primary text-foreground font-semibold"
                      : i < current
                        ? "border-accent text-muted-foreground"
                        : "border-border text-muted-foreground"
                  }`}
                >
                  {i + 1}. {t(step)}
                </li>
              );
            })}
          </ol>

          {(draft.step === "file" || (draft.step === "pick" && !upload)) && (
            <UploadStep busy={reading} error={fileError} onFile={readFile} onManual={() => goTo({ step: "done" })} />
          )}
          {draft.step === "pick" && upload && (
            <PickStep sections={upload.sections} onPick={(section) => pickSection(upload.entities, section)} onBack={goBack} />
          )}
          {question && (
            <QuestionStep
              key={question.id}
              question={question}
              index={questionIndex}
              total={questions.length}
              answer={draft.seen.includes(question.id) ? data[question.id] : undefined}
              onAnswer={answer}
              onBack={goBack}
            />
          )}

          {isDone && (
            <>
              <section className="bg-card border border-border p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-xl font-semibold text-foreground">{t("pipe.ready")}</h2>
                    <p className="text-sm text-muted-foreground mt-1">
                      {t("pipe.file", { name: `${work.fileName(data)}.dxf` })}. {t("pipe.sheetLanguage")}
                    </p>
                    {simplifiedPlan && <p className="text-sm text-muted-foreground mt-1">{text(simplifiedPlan)}</p>}
                  </div>
                  <Button size="lg" className="w-full sm:w-auto" disabled={making || isInvalid} onClick={() => makeDxf(data, draft.src)}>
                    {making ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                    {t(making ? "pipe.making" : "pipe.download")}
                  </Button>
                </div>
                {isInvalid && (
                  <p role="alert" className="mt-4 border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {calcError && !hasErrors ? text(calcError) : t("pipe.invalid")}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mt-4">
                  {draft.src && (
                    <Button variant="outline" size="sm" disabled={hasErrors} onClick={() => goTo({ step: "ask", question: 0 })}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      {t("pipe.changeAnswers")}
                    </Button>
                  )}
                  <Button variant="outline" size="sm" onClick={startNew}>
                    <FilePlus2 className="w-4 h-4 mr-2" />
                    {t("pipe.newFile")}
                  </Button>
                </div>

                <div className="flex flex-wrap items-end gap-3 mt-6 pt-6 border-t border-border">
                  <div className="flex-1 min-w-52 space-y-2">
                    <Label htmlFor="pipe-name">{t("pipe.name")}</Label>
                    <Input id="pipe-name" maxLength={80} value={draft.name} onChange={(e) => change({ name: e.target.value })} />
                  </div>
                  <Button onClick={() => save(false)}>{t("pipe.save")}</Button>
                  {savedPipe && (
                    <Button variant="outline" onClick={() => save(true)}>
                      {t("pipe.saveAsNew")}
                    </Button>
                  )}
                </div>
                {isUnsaved && <p className="text-sm text-muted-foreground mt-2">{t("pipe.unsaved")}</p>}
              </section>

              {result && (
                <div className={isInvalid ? "opacity-40" : ""}>
                  <PipeSummary result={result} />
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-6 items-start">
                <section className="bg-card border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-2">{t("pipe.sizes")}</h2>
                  <PipeForm form={draft.data} data={data} errors={errors} onChange={changeField} />
                </section>
                {result && (
                  <div className={`min-w-0 ${isInvalid ? "opacity-40 pointer-events-none" : ""}`}>
                    <PipeBill result={result} onDownload={downloadBill} />
                  </div>
                )}
              </div>
            </>
          )}

          {(draft.step === "file" || isDone) && (
            <SavedPipes
              pipes={pipes}
              openId={isDone ? draft.id : ""}
              onOpen={openPipe}
              onDownload={(pipe) => {
                const form = parseForm(pipe.data);
                if (Object.keys(form.errors).length) toast.error(t("pipe.makeFailed"));
                else makeDxf(form.data, pipe.src);
              }}
              onRename={renamePipe}
              onDelete={(pipe) => updatePipes(pipes.filter((item) => item.id !== pipe.id))}
              onExport={() => downloadFile(`pipes_${new Date().toISOString().slice(0, 10)}.json`, pipesToFile(pipes), "application/json")}
              onImport={importPipes}
            />
          )}

          <p className="text-sm text-muted-foreground border-l-4 border-warning pl-3">{t("pipe.disclaimer")}</p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PipeDrawing;
