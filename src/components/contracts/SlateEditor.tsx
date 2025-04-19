
import React, { useMemo, useCallback } from 'react';
import { 
  createEditor, 
  Descendant,
  BaseEditor,
  Element as SlateElement, 
  Text as SlateText 
} from 'slate';
import { 
  Slate, 
  Editable, 
  withReact, 
  RenderElementProps, 
  RenderLeafProps,
  ReactEditor
} from 'slate-react';
import { Button } from "@/components/ui/button";
import { 
  Bold, 
  Italic, 
  Underline, 
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ListOrdered,
  ListUnordered
} from "lucide-react";

// Define custom types for our elements and text
type CustomElementType = 'paragraph' | 'heading-one' | 'heading-two' | 'heading-three' | 'bulleted-list' | 'numbered-list' | 'list-item';
type CustomAlignment = 'left' | 'center' | 'right';

type CustomElement = {
  type: CustomElementType;
  align?: CustomAlignment;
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
    Editor: BaseEditor & ReactEditor;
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

// Define a helper to check if an element is a specific type
const isBlockActive = (editor: ReactEditor & BaseEditor, format: CustomElementType, blockType = 'type') => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    SlateElement.nodes(editor, {
      at: selection,
      match: n =>
        !Editor.isEditor(n) && SlateElement.isElement(n) && n[blockType] === format,
    })
  );

  return !!match;
};

const toggleBlock = (editor: ReactEditor & BaseEditor, format: CustomElementType) => {
  const isActive = isBlockActive(editor, format);
  const isList = format === 'bulleted-list' || format === 'numbered-list';

  // Unwrap any list items if needed
  if (isList) {
    // Replace this with actual list unwrapping logic if needed
  }

  // Set the block type
  SlateElement.setNodes(
    editor,
    { type: isActive ? 'paragraph' : format } as Partial<CustomElement>,
    { match: n => SlateElement.isElement(n) }
  );
};

const toggleAlign = (editor: ReactEditor & BaseEditor, alignment: CustomAlignment) => {
  SlateElement.setNodes(
    editor,
    { align: alignment } as Partial<CustomElement>,
    { match: n => SlateElement.isElement(n) }
  );
};

// Define the editor commands
const CustomEditor = {
  isBoldMarkActive(editor: ReactEditor & BaseEditor) {
    const marks = Editor.marks(editor);
    return marks ? marks.bold === true : false;
  },

  isItalicMarkActive(editor: ReactEditor & BaseEditor) {
    const marks = Editor.marks(editor);
    return marks ? marks.italic === true : false;
  },

  isUnderlineMarkActive(editor: ReactEditor & BaseEditor) {
    const marks = Editor.marks(editor);
    return marks ? marks.underline === true : false;
  },

  toggleBoldMark(editor: ReactEditor & BaseEditor) {
    const isActive = this.isBoldMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'bold');
    } else {
      Editor.addMark(editor, 'bold', true);
    }
  },

  toggleItalicMark(editor: ReactEditor & BaseEditor) {
    const isActive = this.isItalicMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'italic');
    } else {
      Editor.addMark(editor, 'italic', true);
    }
  },

  toggleUnderlineMark(editor: ReactEditor & BaseEditor) {
    const isActive = this.isUnderlineMarkActive(editor);
    if (isActive) {
      Editor.removeMark(editor, 'underline');
    } else {
      Editor.addMark(editor, 'underline', true);
    }
  },
};

// Add this at the top level after imports
const Editor = {
  ...ReactEditor,
  ...BaseEditor,
  marks: (editor: ReactEditor & BaseEditor) => {
    try {
      return editor.getFragment()[0].text;
    } catch (error) {
      return {};
    }
  },
  removeMark: (editor: ReactEditor & BaseEditor, key: string) => {
    editor.removeMark(key);
  },
  addMark: (editor: ReactEditor & BaseEditor, key: string, value: boolean) => {
    editor.addMark(key, value);
  }
};

// Block components for rendering different element types
const Element = ({ attributes, children, element }: RenderElementProps) => {
  const style = element.align ? { textAlign: element.align } : {};
  
  switch (element.type) {
    case 'heading-one':
      return <h1 style={style} {...attributes} className="text-2xl font-bold my-2">{children}</h1>;
    case 'heading-two':
      return <h2 style={style} {...attributes} className="text-xl font-bold my-2">{children}</h2>;
    case 'heading-three':
      return <h3 style={style} {...attributes} className="text-lg font-bold my-2">{children}</h3>;
    case 'bulleted-list':
      return <ul style={style} {...attributes} className="list-disc pl-5 my-2">{children}</ul>;
    case 'numbered-list':
      return <ol style={style} {...attributes} className="list-decimal pl-5 my-2">{children}</ol>;
    case 'list-item':
      return <li style={style} {...attributes}>{children}</li>;
    default:
      return <p style={style} {...attributes} className="my-1">{children}</p>;
  }
};

export function SlateEditor({ value = initialValue, onChange, className }: SlateEditorProps) {
  const editor = useMemo(() => withReact(createEditor()), []);

  const renderElement = useCallback((props: RenderElementProps) => {
    return <Element {...props} />;
  }, []);

  const renderLeaf = useCallback((props: RenderLeafProps) => {
    const { attributes, children, leaf } = props;
    const text = leaf as CustomText;
    
    let formattedElement = <>{children}</>;
    
    if (text.bold) {
      formattedElement = <strong>{formattedElement}</strong>;
    }
    
    if (text.italic) {
      formattedElement = <em>{formattedElement}</em>;
    }
    
    if (text.underline) {
      formattedElement = <u>{formattedElement}</u>;
    }
    
    return <span {...attributes}>{formattedElement}</span>;
  }, []);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1 bg-muted p-1 rounded-md">
        {/* Text formatting buttons */}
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

        <div className="h-6 w-px bg-muted-foreground/20 mx-1" />

        {/* Headings */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleBlock(editor, 'heading-one');
          }}
        >
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleBlock(editor, 'heading-two');
          }}
        >
          <Heading2 className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleBlock(editor, 'heading-three');
          }}
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <div className="h-6 w-px bg-muted-foreground/20 mx-1" />

        {/* Alignment */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleAlign(editor, 'left');
          }}
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleAlign(editor, 'center');
          }}
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleAlign(editor, 'right');
          }}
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
          onMouseDown={(event) => {
            event.preventDefault();
            toggleBlock(editor, 'numbered-list');
          }}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onMouseDown={(event) => {
            event.preventDefault();
            toggleBlock(editor, 'bulleted-list');
          }}
        >
          <ListUnordered className="h-4 w-4" />
        </Button>
      </div>
      
      <div className={className}>
        <Slate 
          editor={editor} 
          initialValue={value} 
          onChange={onChange}
        >
          <Editable
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            className="min-h-[300px] p-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="Digite o conteúdo do contrato..."
          />
        </Slate>
      </div>
    </div>
  );
}
