import { useRef, useState } from "react";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpload } from "@workspace/object-storage-web";
import { useToast } from "@/hooks/use-toast";

interface FileUploadFieldProps {
  value?: string | null;
  onChange: (value: string) => void;
  label?: string;
  accept?: string;
  maxSizeMB?: number;
  className?: string;
}

const DEFAULT_MAX_MB = 25;

function matchesAccept(file: File, accept: string): boolean {
  if (!accept || accept === "*" || accept === "*/*") return true;
  const patterns = accept.split(",").map((p) => p.trim()).filter(Boolean);
  if (patterns.length === 0) return true;
  return patterns.some((pat) => {
    if (pat.startsWith(".")) return file.name.toLowerCase().endsWith(pat.toLowerCase());
    if (pat.endsWith("/*")) return file.type.startsWith(pat.slice(0, -1));
    return file.type === pat;
  });
}

export function FileUploadField({
  value,
  onChange,
  accept = "image/*",
  maxSizeMB = DEFAULT_MAX_MB,
  className = "",
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);

  const { uploadFile, isUploading, progress } = useUpload({
    basePath: "/api/storage",
    onSuccess: (response) => {
      onChange(response.objectPath);
      toast({ title: "Upload complete" });
    },
    onError: (err) => {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    },
  });

  const validateAndUpload = async (file: File) => {
    if (!matchesAccept(file, accept)) {
      toast({
        title: "Unsupported file type",
        description: `Please upload a ${accept.replace("/*", "")} file.`,
        variant: "destructive",
      });
      return;
    }
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > maxSizeMB) {
      toast({
        title: "File too large",
        description: `Maximum size is ${maxSizeMB} MB (this file is ${sizeMB.toFixed(1)} MB).`,
        variant: "destructive",
      });
      return;
    }
    await uploadFile(file);
  };

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await validateAndUpload(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = async (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await validateAndUpload(file);
  };

  const handleClear = () => {
    onChange("");
  };

  const displaySrc = value || "";
  const isObjectPath = displaySrc.startsWith("/objects/");
  const previewUrl = isObjectPath ? `/api/storage${displaySrc}` : displaySrc;

  return (
    <div className={`space-y-3 ${className}`}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleSelect}
        className="hidden"
        disabled={isUploading}
      />

      {displaySrc ? (
        <div className="relative inline-block">
          {accept.startsWith("image") ? (
            <img
              src={previewUrl ?? undefined}
              alt="Preview"
              className="h-32 w-32 object-cover rounded-md border bg-muted"
            />
          ) : (
            <div className="h-20 w-full rounded-md border p-3 flex items-center gap-2 bg-muted/30">
              <ImageIcon className="h-4 w-4" />
              <span className="text-sm truncate">{displaySrc}</span>
            </div>
          )}
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={handleClear}
            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          disabled={isUploading}
          className={`flex flex-col items-center justify-center gap-2 w-full h-32 rounded-md border-2 border-dashed transition-colors disabled:opacity-50 ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-input hover:border-primary/50 hover:bg-muted/30"
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm text-muted-foreground">
                {progress > 0 ? `Uploading ${progress}%` : "Uploading..."}
              </span>
              <div className="w-2/3 h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-[width] duration-150"
                  style={{ width: `${Math.max(progress, 5)}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <Upload className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {isDragging ? "Drop to upload" : "Click or drag a file here"}
              </span>
              <span className="text-[10px] text-muted-foreground/70">
                Max {maxSizeMB} MB
              </span>
            </>
          )}
        </button>
      )}

      <div className="flex items-center gap-2">
        <Input
          placeholder="Or paste a URL / path"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="text-xs"
        />
        {displaySrc && (
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={isUploading}>
            {isUploading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Replace"}
          </Button>
        )}
      </div>
    </div>
  );
}
