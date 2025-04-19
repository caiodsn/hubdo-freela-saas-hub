
import React from 'react';
import { Button } from "@/components/ui/button";
import { 
  Bold, 
  Italic, 
  Underline, 
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ListOrdered,
  List
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface SlateEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function SlateEditor({ value = "", onChange, className }: SlateEditorProps) {
  const handleBold = () => {
    document.execCommand('bold', false);
  };

  const handleItalic = () => {
    document.execCommand('italic', false);
  };

  const handleUnderline = () => {
    document.execCommand('underline', false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1 bg-muted p-1 rounded-md">
        {/* Text formatting buttons */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onClick={handleBold}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onClick={handleItalic}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onClick={handleUnderline}
        >
          <Underline className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-muted-foreground/20 mx-1" />

        {/* Headings */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <Heading3 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <Heading4 className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-muted-foreground/20 mx-1" />

        {/* Alignment */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <AlignRight className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-muted-foreground/20 mx-1" />

        {/* Lists */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
      
      <div className={className}>
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-[300px] p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-ring w-full"
          placeholder="Digite o conteúdo do contrato..."
          dir="ltr"
          style={{ direction: 'ltr' }}
        />
      </div>
    </div>
  );
}
