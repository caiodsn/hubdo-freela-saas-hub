
import React, { useState, useCallback, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Link as LinkIcon,
  ImageIcon,
  FileTextIcon,
  Underline,
  Code,
  Quote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface EditorProps {
  initialValue?: string;
  onChange: (value: string) => void;
  className?: string;
  minHeight?: string;
}

export function Editor({
  initialValue = "",
  onChange,
  className,
  minHeight = "200px",
}: EditorProps) {
  const { toast } = useToast();
  const [content, setContent] = useState(initialValue);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [showLinkPopover, setShowLinkPopover] = useState(false);
  const [mediaUrl, setMediaUrl] = useState("");
  const [showMediaPopover, setShowMediaPopover] = useState(false);

  const editorRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = initialValue;
    }
  }, [initialValue]);

  const updateContent = useCallback(() => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      setContent(newContent);
      onChange(newContent);
    }
  }, [onChange]);

  const execCommand = useCallback(
    (command: string, showUI: boolean = false, value: string = "") => {
      document.execCommand(command, showUI, value);
      updateContent();
    },
    [updateContent]
  );

  const handleFormat = useCallback(
    (format: string, value: string = "") => {
      execCommand(format, false, value);
    },
    [execCommand]
  );

  const handleHeading = useCallback(
    (level: number) => {
      execCommand("formatBlock", false, `h${level}`);
    },
    [execCommand]
  );

  const handleAlignment = useCallback(
    (alignment: string) => {
      execCommand(alignment, false);
    },
    [execCommand]
  );

  const insertLink = () => {
    if (linkUrl) {
      const text = linkText || linkUrl;
      execCommand(
        "insertHTML",
        false,
        `<a href="${linkUrl}" target="_blank" rel="noopener noreferrer">${text}</a>`
      );
      setLinkUrl("");
      setLinkText("");
      setShowLinkPopover(false);
    }
  };

  const insertMedia = () => {
    if (mediaUrl) {
      if (mediaUrl.endsWith(".jpg") || mediaUrl.endsWith(".jpeg") || mediaUrl.endsWith(".png") || mediaUrl.endsWith(".gif")) {
        execCommand(
          "insertHTML",
          false,
          `<img src="${mediaUrl}" alt="Imagem" style="max-width: 100%; height: auto;" />`
        );
      } else if (mediaUrl.includes("youtube.com") || mediaUrl.includes("youtu.be")) {
        // Convert YouTube URL to embed URL if needed
        let embedUrl = mediaUrl;
        if (mediaUrl.includes("watch?v=")) {
          const videoId = new URLSearchParams(new URL(mediaUrl).search).get("v");
          embedUrl = `https://www.youtube.com/embed/${videoId}`;
        } else if (mediaUrl.includes("youtu.be/")) {
          const videoId = new URL(mediaUrl).pathname.substring(1);
          embedUrl = `https://www.youtube.com/embed/${videoId}`;
        }
        
        execCommand(
          "insertHTML",
          false,
          `<div class="video-container" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%;">
            <iframe 
              style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;" 
              src="${embedUrl}" 
              frameborder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen
            ></iframe>
          </div>`
        );
      } else if (mediaUrl.endsWith(".pdf")) {
        execCommand(
          "insertHTML",
          false,
          `<div>
            <a href="${mediaUrl}" target="_blank" class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm bg-white hover:bg-gray-50">
              <span class="mr-2">📄</span> Ver PDF
            </a>
          </div>`
        );
      } else {
        execCommand(
          "insertHTML",
          false,
          `<a href="${mediaUrl}" target="_blank" rel="noopener noreferrer">${mediaUrl}</a>`
        );
      }
      
      setMediaUrl("");
      setShowMediaPopover(false);
    }
  };

  return (
    <div className={cn("editor-container", className)}>
      <div className="toolbar bg-muted border-b p-2 flex flex-wrap gap-1 sticky top-0 z-10">
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("bold")}
          className="h-8 w-8 p-0"
        >
          <Bold className="h-4 w-4" />
          <span className="sr-only">Negrito</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("italic")}
          className="h-8 w-8 p-0"
        >
          <Italic className="h-4 w-4" />
          <span className="sr-only">Itálico</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("underline")}
          className="h-8 w-8 p-0"
        >
          <Underline className="h-4 w-4" />
          <span className="sr-only">Sublinhado</span>
        </Button>
        
        <div className="h-full w-px bg-gray-300 mx-1"></div>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleHeading(1)}
          className="h-8 w-8 p-0"
        >
          <Heading1 className="h-4 w-4" />
          <span className="sr-only">Título 1</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleHeading(2)}
          className="h-8 w-8 p-0"
        >
          <Heading2 className="h-4 w-4" />
          <span className="sr-only">Título 2</span>
        </Button>
        
        <div className="h-full w-px bg-gray-300 mx-1"></div>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleAlignment("justifyLeft")}
          className="h-8 w-8 p-0"
        >
          <AlignLeft className="h-4 w-4" />
          <span className="sr-only">Alinhar à esquerda</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleAlignment("justifyCenter")}
          className="h-8 w-8 p-0"
        >
          <AlignCenter className="h-4 w-4" />
          <span className="sr-only">Centralizar</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleAlignment("justifyRight")}
          className="h-8 w-8 p-0"
        >
          <AlignRight className="h-4 w-4" />
          <span className="sr-only">Alinhar à direita</span>
        </Button>
        
        <div className="h-full w-px bg-gray-300 mx-1"></div>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("insertUnorderedList")}
          className="h-8 w-8 p-0"
        >
          <List className="h-4 w-4" />
          <span className="sr-only">Lista não ordenada</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("insertOrderedList")}
          className="h-8 w-8 p-0"
        >
          <ListOrdered className="h-4 w-4" />
          <span className="sr-only">Lista ordenada</span>
        </Button>
        
        <div className="h-full w-px bg-gray-300 mx-1"></div>
        
        <Popover open={showLinkPopover} onOpenChange={setShowLinkPopover}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="h-8 w-8 p-0"
            >
              <LinkIcon className="h-4 w-4" />
              <span className="sr-only">Inserir link</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <h4 className="font-medium">Inserir Link</h4>
              <div className="space-y-2">
                <Input
                  placeholder="URL do link"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                />
                <Input
                  placeholder="Texto do link (opcional)"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                />
                <div className="flex justify-end">
                  <Button size="sm" onClick={insertLink} disabled={!linkUrl}>
                    Inserir
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        
        <Popover open={showMediaPopover} onOpenChange={setShowMediaPopover}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="h-8 w-8 p-0"
            >
              <ImageIcon className="h-4 w-4" />
              <span className="sr-only">Inserir mídia</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <h4 className="font-medium">Inserir Mídia</h4>
              <div className="space-y-2">
                <Input
                  placeholder="URL da imagem, vídeo ou documento"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Suporta URLs de imagens, vídeos do YouTube e arquivos PDF.
                </p>
                <div className="flex justify-end">
                  <Button size="sm" onClick={insertMedia} disabled={!mediaUrl}>
                    Inserir
                  </Button>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("formatBlock", "blockquote")}
          className="h-8 w-8 p-0"
        >
          <Quote className="h-4 w-4" />
          <span className="sr-only">Citação</span>
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => handleFormat("formatBlock", "pre")}
          className="h-8 w-8 p-0"
        >
          <Code className="h-4 w-4" />
          <span className="sr-only">Bloco de código</span>
        </Button>
      </div>
      
      <div
        ref={editorRef}
        contentEditable
        className={cn(
          "bg-background p-4 min-h-[200px] outline-none",
          className
        )}
        style={{ minHeight }}
        onInput={updateContent}
        onBlur={updateContent}
        dangerouslySetInnerHTML={{ __html: initialValue }}
      />
    </div>
  );
}
