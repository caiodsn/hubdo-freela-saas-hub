
import React, { useMemo, useCallback } from 'react';
import { 
  createEditor, 
  Descendant, 
  Editor,
  Element as SlateElement, 
  Text as SlateText 
} from 'slate';
import { 
  Slate, 
  Editable, 
  withReact, 
  RenderElementProps, 
  RenderLeafProps 
} from 'slate-react';
import { Button } from "@/components/ui/button";
import { Bold, Italic, Underline } from "lucide-react";

// Define custom types for our elements and text
type CustomElement = {
  type: 'paragraph';
  children: CustomText[];
}

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}

// Tell TypeScript about our custom types
declare module 'slate' {
  interface CustomTypes {
    Editor: Editor;
    Element: CustomElement;
    Text: CustomText;
  }
}

interface SlateEditorProps {
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
  className?: string;
}

const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }],
  } as CustomElement,
];

const CustomEditor = {
  isBoldMarkActive(editor: Editor) {
    const marks = Editor.marks(editor);
    return marks ? marks.bold === true : false;
  },

  isItalicMarkActive(editor: Editor) {
    const marks = Editor.marks(editor);
    return marks ? marks.italic === true : false;
  },

  isUnderlineMarkActive(editor: Editor) {
    const marks = Editor.marks(editor);
    return marks ? marks.underline === true : false;
  },

  toggleBoldMark(editor: Editor) {
    const isActive = this.isBoldMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'bold');
    } else {
      Editor.addMark(editor, 'bold', true);
    }
  },

  toggleItalicMark(editor: Editor) {
    const isActive = this.isItalicMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'italic');
    } else {
      Editor.addMark(editor, 'italic', true);
    }
  },

  toggleUnderlineMark(editor: Editor) {
    const isActive = this.isUnderlineMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'underline');
    } else {
      Editor.addMark(editor, 'underline', true);
    }
  },
};

export function SlateEditor({ value = initialValue, onChange, className }: SlateEditorProps) {
  const editor = useMemo(() => withReact(createEditor()), []);

  const renderElement = useCallback((props: RenderElementProps) => {
    const element = props.element as CustomElement;
    switch (element.type) {
      case 'paragraph':
        return <p {...props.attributes}>{props.children}</p>;
      default:
        return <p {...props.attributes}>{props.children}</p>;
    }
  }, []);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    const { attributes, children, leaf } = props;
    const text = leaf as CustomText;
    
    return (
      <span
        {...attributes}
        style={{
          fontWeight: text.bold ? 'bold' : 'normal',
          fontStyle: text.italic ? 'italic' : 'normal',
          textDecoration: text.underline ? 'underline' : 'none',
        }}
      >
        {children}
      </span>
    );
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 bg-muted p-1 rounded-md">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            CustomEditor.toggleBoldMark(editor);
          }}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            CustomEditor.toggleItalicMark(editor);
          }}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            CustomEditor.toggleUnderlineMark(editor);
          }}
        >
          <Underline className="h-4 w-4" />
        </Button>
      </div>
      
      <div className={className}>
        <Slate editor={editor} initialValue={value} onChange={onChange}>
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            className="min-h-[200px] p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Digite o conteúdo do contrato..."
          />
        </Slate>
      </div>
    </div>
  );
}
