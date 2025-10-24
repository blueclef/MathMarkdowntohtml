import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';

// Custom handlers to restore TeX delimiters for client-side MathJax as raw nodes.
// This ensures that MathJax can find and typeset the math expressions.
const mathHandlers = {
  inlineMath(h, node) {
    return { type: 'raw', value: `$${node.value}$` };
  },
  math(h, node) {
    return { type: 'raw', value: `$$${node.value}$$` };
  },
};

const processor = unified()
  .use(remarkParse)
  .use(remarkMath)
  .use(remarkRehype, {
    allowDangerousHtml: true,
    handlers: mathHandlers,
  })
  .use(rehypeStringify, { allowDangerousHtml: true });

export const processMarkdown = async (markdown: string): Promise<string> => {
  const file = await processor.process(markdown);
  // unified processor can leave a trailing newline, which we remove.
  return String(file).trim();
};

export const generateStandaloneHtml = (content: string): string => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MathMark Export</title>
  <style>
    body { 
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    code {
      font-family: monospace;
      background-color: #f4f4f4;
      padding: 0.2em 0.4em;
      border-radius: 3px;
    }
    pre code {
      display: block;
      padding: 1em;
    }
  </style>
  <script>
    window.MathJax = {
      tex: {
        inlineMath: [['$', '$'], ['\\(', '\\)']],
        displayMath: [['$$', '$$'], ['\\[', '\\]']]
      },
      svg: {
        fontCache: 'global'
      }
    };
  </script>
  <script id="MathJax-script" async src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js"></script>
</head>
<body>
  ${content}
</body>
</html>`;
};
