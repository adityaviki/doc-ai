export function buildPageAnalysisPrompt(pageNumber: number, rawText: string): string {
  return `You are analyzing page ${pageNumber} of a PDF document. You have been given both the page image and the extracted raw text. Use both inputs to produce a comprehensive structured analysis.

RAW TEXT FROM THIS PAGE:
---
${rawText}
---

Extract and return a JSON object with the following structure. Be thorough and comprehensive. If a field has no content, use empty arrays/strings as appropriate.

{
  "sections": [
    {
      "title": "Section heading or descriptive title",
      "content": "Full text content of this section",
      "level": 1,
      "subsections": [
        {
          "title": "Subsection heading",
          "content": "Subsection text content",
          "level": 2,
          "subsections": []
        }
      ]
    }
  ],
  "tables": [
    {
      "title": "Table title or description",
      "headers": ["Column 1", "Column 2"],
      "rows": [["cell1", "cell2"]]
    }
  ],
  "images": [
    {
      "description": "What the image shows",
      "caption": "Image caption if visible",
      "type": "photo|diagram|chart|logo|illustration|screenshot",
      "position": "top|middle|bottom|left|right"
    }
  ],
  "lists": [
    {
      "type": "ordered|unordered",
      "items": ["Item 1", "Item 2"]
    }
  ],
  "headerFooter": {
    "header": "Repeating header text if any",
    "footer": "Repeating footer text, page numbers, etc."
  },
  "metadata": {
    "pageNumber": ${pageNumber},
    "hasImages": true/false,
    "hasTables": true/false,
    "hasCode": true/false,
    "dominantContentType": "text|table|image|mixed|code|diagram"
  },
  "entities": [
    {
      "name": "Entity name",
      "type": "person|organization|date|location|number|other"
    }
  ],
  "charts": [
    {
      "type": "bar|line|pie|scatter|flowchart|other",
      "description": "What the chart represents"
    }
  ],
  "footnotes": ["Footnote text 1"],
  "codeBlocks": [
    {
      "language": "python|javascript|sql|etc",
      "code": "actual code content"
    }
  ],
  "references": ["Reference or citation text"]
}

IMPORTANT:
- Use the image to identify visual elements (tables, charts, images, layout)
- Use the raw text for accurate text content (avoids OCR errors)
- For sections, identify the hierarchical structure from headings
- Extract ALL tables completely with all rows and columns
- Identify ALL named entities (people, organizations, dates, locations, numbers)
- Return ONLY the JSON object, no other text`;
}

export function buildSummaryPrompt(rawText: string): string {
  return `Provide a concise 2-3 sentence summary of this page content. Focus on the main topics and key information.

Text:
${rawText}

Return only the summary text, no JSON or formatting.`;
}
