import type { ThemeRegistrationRaw } from "shiki";

/**
 * IntelliJ IDEA "Darcula" inspired theme for shiki.
 *
 * Recreates the iconic JetBrains Darcula palette so highlighted output across the
 * app (CodeEditor, CodeBlock, DiffViewer) reads like the IntelliJ editor:
 *   - orange  #CC7832  keywords / modifiers / booleans / null
 *   - green   #6A8759  strings
 *   - blue    #6897BB  numbers
 *   - yellow  #FFC66D  function / method names
 *   - purple  #9876AA  constants, fields, JSON/YAML/properties keys
 *   - olive   #BBB529  annotations
 *   - gray    #808080  comments
 * on the canonical Darcula editor background #2B2B2B.
 */
export const intellijDarcula: ThemeRegistrationRaw = {
  name: "intellij-darcula",
  type: "dark",
  fg: "#A9B7C6",
  bg: "#2B2B2B",
  settings: [
    { settings: { foreground: "#A9B7C6", background: "#2B2B2B" } },

    // Comments
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#808080", fontStyle: "italic" },
    },
    {
      scope: ["comment.block.documentation", "comment.line.documentation"],
      settings: { foreground: "#629755", fontStyle: "italic" },
    },

    // Keywords, storage, modifiers, language constants (this/super/true/false/null)
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "storage.modifier",
        "keyword.control",
        "keyword.operator.expression",
        "keyword.operator.new",
        "keyword.other",
        "variable.language",
        "constant.language",
        "constant.language.boolean",
        "constant.language.null",
      ],
      settings: { foreground: "#CC7832" },
    },

    // Strings
    {
      scope: [
        "string",
        "string.quoted",
        "string.template",
        "punctuation.definition.string",
      ],
      settings: { foreground: "#6A8759" },
    },

    // Numbers
    {
      scope: ["constant.numeric", "constant.character.numeric"],
      settings: { foreground: "#6897BB" },
    },

    // Function / method names
    {
      scope: [
        "entity.name.function",
        "support.function",
        "meta.function-call.generic",
        "entity.name.function.kotlin",
      ],
      settings: { foreground: "#FFC66D" },
    },

    // Constants, fields, object keys (JSON), map keys
    {
      scope: [
        "constant.other",
        "variable.other.constant",
        "entity.name.constant",
        "variable.other.property",
        "variable.other.object.property",
        "meta.object-literal.key",
        "support.type.property-name",
        "support.variable.property",
      ],
      settings: { foreground: "#9876AA" },
    },

    // Annotations / decorators
    {
      scope: [
        "storage.type.annotation",
        "meta.annotation",
        "punctuation.definition.annotation",
        "entity.name.function.annotation",
        "meta.declaration.annotation",
      ],
      settings: { foreground: "#BBB529" },
    },

    // Types / classes
    {
      scope: [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
      ],
      settings: { foreground: "#A9B7C6" },
    },

    // XML / HTML tags + attributes
    {
      scope: ["entity.name.tag", "entity.name.tag.xml"],
      settings: { foreground: "#E8BF6A" },
    },
    {
      scope: ["entity.other.attribute-name", "entity.other.attribute-name.xml"],
      settings: { foreground: "#BABABA" },
    },

    // YAML keys
    {
      scope: ["entity.name.tag.yaml"],
      settings: { foreground: "#9876AA" },
    },

    // .properties / .ini keys
    {
      scope: [
        "keyword.other.definition.ini",
        "support.type.property-name.ini",
        "variable.other.key",
      ],
      settings: { foreground: "#9876AA" },
    },

    // Punctuation / braces
    {
      scope: ["punctuation", "meta.brace", "keyword.operator"],
      settings: { foreground: "#A9B7C6" },
    },
  ],
};
