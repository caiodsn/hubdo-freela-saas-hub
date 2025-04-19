
import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function RichTextEditor({ value, onChange, className }: RichTextEditorProps) {
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right'>('left');

  const handleBoldClick = useCallback(() => {
    document.execCommand('bold', false);
    setIsBold(!isBold);
  }, [isBold]);

  const handleItalicClick = useCallback(() => {
    document.execCommand('italic', false);
    setIsItalic(!isItalic);
  }, [isItalic]);

  const handleUnderlineClick = useCallback(() => {
    document.execCommand('underline', false);
    setIsUnderline(!isUnderline);
  }, [isUnderline]);

  const handleAlignmentClick = useCallback((align: 'left' | 'center' | 'right') => {
    document.execCommand(`justify${align}`, false);
    setAlignment(align);
  }, []);

  const handleEditorChange = (e: React.FormEvent<HTMLDivElement>) => {
    const content = e.currentTarget.innerHTML;
    onChange(content);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center bg-muted p-1 rounded-md">
        <Button
          type="button"
          variant={isBold ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={handleBoldClick}
        >
          <Bold className="h-4 w-4" />
        </Button>
        
        <Button
          type="button"
          variant={isItalic ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={handleItalicClick}
        >
          <Italic className="h-4 w-4" />
        </Button>
        
        <Button
          type="button"
          variant={isUnderline ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={handleUnderlineClick}
        >
          <Underline className="h-4 w-4" />
        </Button>

        <div className="h-4 border-l border-border mx-1"></div>
        
        <Button
          type="button"
          variant={alignment === 'left' ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={() => handleAlignmentClick('left')}
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        
        <Button
          type="button"
          variant={alignment === 'center' ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={() => handleAlignmentClick('center')}
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        
        <Button
          type="button"
          variant={alignment === 'right' ? "secondary" : "ghost"}
          size="sm"
          className="h-8 px-2"
          onClick={() => handleAlignmentClick('right')}
        >
          <AlignRight className="h-4 w-4" />
        </Button>
      </div>
      
      <div
        className={cn(
          "border p-3 rounded-md min-h-[200px] font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          className
        )}
        contentEditable
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={handleEditorChange}
        suppressContentEditableWarning={true}
      />
    </div>
  );
}
