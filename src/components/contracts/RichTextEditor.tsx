
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  Heading3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function RichTextEditor({ value, onChange, className }: RichTextEditorProps) {
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'justify'>('left');

  const handleFormatting = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
  }, []);

  const handleHeading = useCallback((level: number) => {
    handleFormatting('formatBlock', `h${level}`);
  }, [handleFormatting]);

  const handleEditorChange = (e: React.FormEvent<HTMLDivElement>) => {
    // Get the content directly from the target element, avoiding any text inversion
    const content = e.currentTarget.innerHTML;
    onChange(content);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 bg-muted p-1 rounded-md flex-wrap">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={isBold ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('bold');
              setIsBold(!isBold);
            }}
          >
            <Bold className="h-4 w-4" />
          </Button>
          
          <Button
            type="button"
            variant={isItalic ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('italic');
              setIsItalic(!isItalic);
            }}
          >
            <Italic className="h-4 w-4" />
          </Button>
          
          <Button
            type="button"
            variant={isUnderline ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('underline');
              setIsUnderline(!isUnderline);
            }}
          >
            <Underline className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-8" />

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => handleHeading(1)}
          >
            <Heading1 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => handleHeading(2)}
          >
            <Heading2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => handleHeading(3)}
          >
            <Heading3 className="h-4 w-4" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-8" />
        
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={alignment === 'left' ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('justifyLeft');
              setAlignment('left');
            }}
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          
          <Button
            type="button"
            variant={alignment === 'center' ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('justifyCenter');
              setAlignment('center');
            }}
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          
          <Button
            type="button"
            variant={alignment === 'right' ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('justifyRight');
              setAlignment('right');
            }}
          >
            <AlignRight className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant={alignment === 'justify' ? "secondary" : "ghost"}
            size="sm"
            className="h-8 px-2"
            onClick={() => {
              handleFormatting('justifyFull');
              setAlignment('justify');
            }}
          >
            <AlignJustify className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div
        className={cn(
          "border p-3 rounded-md min-h-[200px] prose max-w-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          className
        )}
        contentEditable
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={handleEditorChange}
        suppressContentEditableWarning={true}
        dir="ltr" // Ensure left-to-right text direction
      />
    </div>
  );
}
