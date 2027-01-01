import { FormEvent, useRef, useState } from "react";
import { Download, FolderOpen, Pencil, Trash2, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SavedPipe } from "@/lib/pipeDrawing/store";

interface SavedPipesProps {
  pipes: SavedPipe[];
  openId: string;
  onOpen: (pipe: SavedPipe) => void;
  onDownload: (pipe: SavedPipe) => void;
  onRename: (pipe: SavedPipe, name: string) => void;
  onDelete: (pipe: SavedPipe) => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

const formatDate = (at: string, language: string) => {
  const date = new Date(at);
  return at && !isNaN(date.getTime()) ? date.toLocaleString(language, { dateStyle: "medium", timeStyle: "short" }) : "";
};

const SavedPipes = ({ pipes, openId, onOpen, onDownload, onRename, onDelete, onExport, onImport }: SavedPipesProps) => {
  const { t, i18n } = useTranslation();
  const fileInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState<SavedPipe | null>(null);

  const submitName = (e: FormEvent, pipe: SavedPipe) => {
    e.preventDefault();
    const name = editing.name.trim();
    if (!name) return;
    onRename(pipe, name);
    setEditing(null);
  };

  return (
    <section className="bg-card border border-border p-6">
      <h2 className="text-lg font-semibold text-foreground mb-3">{t("pipe.list")}</h2>
      {pipes.length === 0 && <p className="text-sm text-muted-foreground">{t("pipe.empty")}</p>}
      <ul className="max-h-96 overflow-y-auto">
        {pipes.map((pipe) => (
          <li
            key={pipe.id}
            className={`flex flex-wrap items-center gap-2 border-t border-border py-3 ${
              pipe.id === openId ? "border-l-4 border-l-primary pl-3" : ""
            }`}
          >
            {editing?.id === pipe.id ? (
              <form className="flex flex-wrap gap-2 flex-1" onSubmit={(e) => submitName(e, pipe)}>
                <Input
                  autoFocus
                  maxLength={80}
                  aria-label={t("pipe.name")}
                  className="flex-1 min-w-48"
                  value={editing.name}
                  onChange={(e) => setEditing({ id: pipe.id, name: e.target.value })}
                  onKeyDown={(e) => e.key === "Escape" && setEditing(null)}
                />
                <Button type="submit">{t("pipe.save")}</Button>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  {t("pipe.cancel")}
                </Button>
              </form>
            ) : (
              <>
                <div className="flex-1 min-w-full sm:min-w-48">
                  <p className="font-medium text-foreground break-words">{pipe.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[pipe.id === openId && t("pipe.openNow"), formatDate(pipe.at, i18n.resolvedLanguage)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => onOpen(pipe)}>
                  <FolderOpen className="w-4 h-4 mr-2" />
                  {t("pipe.open")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => onDownload(pipe)}>
                  <Download className="w-4 h-4 mr-2" />
                  DXF
                </Button>
                <Button variant="ghost" size="icon" aria-label={t("pipe.rename")} title={t("pipe.rename")} onClick={() => setEditing({ id: pipe.id, name: pipe.name })}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label={t("pipe.delete")} title={t("pipe.delete")} onClick={() => setDeleting(pipe)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2 mt-4">
        <Button variant="outline" size="sm" disabled={!pipes.length} onClick={onExport}>
          <Download className="w-4 h-4 mr-2" />
          {t("pipe.exportList")}
        </Button>
        <Button variant="outline" size="sm" onClick={() => fileInput.current.click()}>
          <Upload className="w-4 h-4 mr-2" />
          {t("pipe.importList")}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = "";
            if (file) onImport(file);
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-3">{t("pipe.here")}</p>

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="break-words">{t("pipe.deleteAsk", { name: deleting?.name })}</AlertDialogTitle>
            <AlertDialogDescription>{t("pipe.deleteInfo")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("pipe.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => onDelete(deleting)}>
              {t("pipe.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};

export default SavedPipes;
