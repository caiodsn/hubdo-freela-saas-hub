
import React, { useMemo, useCallback } from 'react';
import { createEditor, Descendant, Element as SlateElement } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, RenderLeafProps } from 'slate-react';
import { Button } from "@/components/ui/button";
import { Bold, Italic, Underline } from "lucide-react";

interface SlateEditorProps {
  value: Descendant[];
  onChange: (value: Descendant[]) => void;
  className?: string;
}

const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }],
  },
];

const CustomEditor = {
  isBoldMarkActive(editor: any) {
    const marks = Editor.marks(editor);
    return marks ? marks.bold : false;
  },

  toggleBoldMark(editor: any) {
    const isActive = CustomEditor.isBoldMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'bold');
    } else {
      Editor.addMark(editor, 'bold', true);
    }
  },
};

export function SlateEditor({ value = initialValue, onChange, className }: SlateEditorProps) {
  const editor = useMemo(() => withReact(createEditor()), []);

  const renderElement = useCallback((props: RenderElementProps) => {
    switch (props.element.type) {
      case 'paragraph':
        return <p {...props.attributes}>{props.children}</p>;
      default:
        return <p {...props.attributes}>{props.children}</p>;
    }
  }, []);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    return (
      <span
        {...props.attributes}
        style={{
          fontWeight: props.leaf.bold ? 'bold' : 'normal',
          fontStyle: props.leaf.italic ? 'italic' : 'normal',
          textDecoration: props.leaf.underline ? 'underline' : 'none',
        }}
      >
        {props.children}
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
      </div>
      
      <div className={className}>
        <Slate editor={editor} value={value} onChange={onChange}>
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
