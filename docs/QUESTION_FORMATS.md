# AssignCraft – Supported Question Formats

This document details every question format supported by the detection system, with real examples and expected outputs.

> **Source**: Implementation in `src/utils/questionParser.js` and `src/utils/questionFormat.js`
> **Test**: Run `npm run test:parser -- file.pdf` to verify any format

---

## Format Detection Priority

The parser tries styles in this order, using the first that forms a valid 1,2,3... sequence:

1. **Explicit** (`Q1`, `Exercise 1`, `Question 3`)
2. **Numbered** (`1.`, `2)`, `10.`)
3. **Bracket** (`(1)`, `[2]`)
4. **Roman** (`I.`, `II)`)
5. **Letter** (`a)`, `(b)`)
6. **Fallback: Bullets** (`•`, `-`, `*`)
7. **Fallback: Smart** (task verbs: Write, Create, Explain...)

---

## Format 1: Simple Numbered Questions

### Supported
✅ **Fully Supported**

### Input Examples
```text
1. What is Java?
2. Explain OOP.
3. What is inheritance?
```

```text
1) What is HTML?
2) What is CSS?
3) What is JavaScript?
```

```text
10.Write a program to add two numbers.
11. Write a program to subtract.
```

### Detection Rules
- Pattern: `^(\d{1,3})\s*(?:\)|\.(?!\d)|[:-]\s)`
- Numbers 1-999
- Separators: `.`, `)`, `:`, `-` followed by space or end of line
- `10.` followed by digit (e.g., `10.5`) is **not** matched (prevents version numbers)

### Expected Output
```text
Question 1
What is Java?

Question 2
Explain OOP.

Question 3
What is inheritance?
```

### Variations Supported
| Style | Example | Works? |
|-------|---------|--------|
| `1.` | `1. Question` | ✅ |
| `1)` | `1) Question` | ✅ |
| `1:` | `1: Question` | ✅ |
| `1 -` | `1 - Question` | ✅ |
| `10.Text` | `10.Write a program` | ✅ |
| Bare `9.` | `9.\nQuestion text` | ✅ |

### Known Limitations
- `3.14` not recognized (decimal)
- `60-74` not recognized (page ranges)
- Numbers must be sequential (1,2,3...) or small skips (2,3 tolerated)

---

## Format 2: Explicit Question Labels

### Supported
✅ **Fully Supported** (Highest priority - tried first)

### Input Examples
```text
Q1. What is Java?
Q2. Explain OOP.
Q3. What is inheritance?
```

```text
Q-1 What is HTML?
Q-2 What is CSS?
Q-3 What is JavaScript?
```

```text
Question 1: Define a database.
Question 2: Explain SQL.
```

```text
Que 1: What is Python?
Que 2: Explain loops.
```

```text
Exercise 1: Write a program.
Experiment 2: Test the code.
Practical 3: Deploy the app.
```

### Detection Rules
| Pattern | Regex | Examples |
|---------|-------|----------|
| Q-label | `/^(?:q(?:uestion)?|que)\s*(?:no\.?\s*)?[-.:]?\s*(\d+)\s*[.)\-:]?\s*(.*)$/i` | `Q1`, `Q-2`, `Question 3`, `Que 4` |
| Activity | `/^(exercise|experiment|practical)\s*(?:no\.?\s*)?(\d+)\s*[.)\-:]?\s*(.*)$/i` | `Exercise 1`, `Experiment 2` |

### Expected Output
```text
Question 1
What is Java?

Question 2
Explain OOP.

Question 3
What is inheritance?
```

### Variations Supported
| Style | Example | Works? |
|-------|---------|--------|
| `Q1` | `Q1. Question` | ✅ |
| `Q-1` | `Q-1 Question` | ✅ |
| `Question 1` | `Question 1: Question` | ✅ |
| `Question 1:` | `Question 1: Question` | ✅ |
| `Que 1` | `Que 1. Question` | ✅ |
| `Exercise 1` | `Exercise 1: Question` | ✅ |
| `Experiment 2` | `Experiment 2. Question` | ✅ |
| `Practical 3` | `Practical 3 - Question` | ✅ |
| Bold | `**Q1.** Question` | ✅ |

---

## Format 3: Bracket Numbering

### Supported
✅ **Fully Supported** (3rd priority)

### Input Examples
```text
(1) What is HTML?
(2) What is CSS?
(3) What is JavaScript?
```

```text
[1] Define a class.
[2] Explain inheritance.
[3] What is polymorphism?
```

```text
(1.) First question.
(2.) Second question.
```

### Detection Rules
- Pattern: `/^[([](\d{1,3})[)\]]\s*[.:-]?\s*(.*)$/`
- Parentheses `()` or square brackets `[]`
- Optional separator after closing bracket

### Expected Output
```text
Question 1
What is HTML?

Question 2
What is CSS?

Question 3
What is JavaScript?
```

---

## Format 4: Roman Numerals

### Supported
✅ **Fully Supported** (4th priority)

### Input Examples
```text
I. What is Java?
II. Explain OOP.
III. What is inheritance?
IV. Explain polymorphism.
```

```text
I) First question.
II) Second question.
IV - Fourth question.
```

### Detection Rules
- Pattern: `/^([IVXLCDM]{1,7})\s*[.)\-:]\s+(.+)$/i`
- Up to 7 Roman characters (supports up to ~3888)
- Separator required: `.`, `)`, `-`, `:`

### Expected Output
```text
Question 1
What is Java?

Question 2
Explain OOP.

Question 3
What is inheritance?

Question 4
Explain polymorphism.
```

---

## Format 5: Letter Numbering

### Supported
✅ **Fully Supported** (5th priority)

### Input Examples
```text
a) First question.
b) Second question.
c) Third question.
```

```text
(a) First.
(b) Second.
(c) Third.
```

```text
A. First question.
B. Second question.
```

### Detection Rules
- Pattern: `/^\(?([A-Za-z])(?:\)|\.)(?:\s+(.*))?$/`
- Single letters a-z (case insensitive)
- Maps a=1, b=2, ... z=26
- Separators: `)` or `.`

### Expected Output
```text
Question 1
First question.

Question 2
Second question.

Question 3
Third question.
```

### Known Limitations
- Only single letters (aa, ab not supported)
- Uppercase and lowercase both work

---

## Format 6: Questions with Sub-Questions

### Supported
✅ **Fully Supported** (Sub-items filtered out)

### Input Example
```text
Q1. Explain OOP.
    a) Define encapsulation.
    b) Explain inheritance.
    c) What is polymorphism?

Q2. Explain exception handling.
    i) What is try?
    ii) What is catch?
```

```text
1. Explain database management systems.
   a. Primary key
   b. Foreign key
   c. Candidate key
```

### How It Works
1. Parser detects main questions (Q1, Q2 or 1, 2)
2. Sub-items (a, b, c or i, ii) detected as **sub-lists** because:
   - Main question intro ends with `:` ("Explain OOP:")
   - Sub-items run sequentially (a, b, c) with ≤2 line gaps
3. Sub-items get `subItem: true` → score 0.4 vs 1.0
4. Only main questions selected in final chain

### Expected Output
```text
Question 1
Explain OOP.
a) Define encapsulation.
b) Explain inheritance.
c) What is polymorphism?

Question 2
Explain exception handling.
i) What is try?
ii) What is catch?
```

### Menu/Steps Inside Questions (Also Protected)
```text
2. Write a menu-driven program with these options:
1. Add contact
2. Delete contact
3. Exit
```

The menu `1. 2. 3.` stays inside Question 2 because:
- Previous line ends with `:` ("with these options:")
- Menu numbers run 1,2,3 sequentially

---

## Format 7: Questions with Marks

### Supported
⚠️ **Partially Supported** (Marks preserved in text, not extracted separately)

### Input Examples
```text
Q1. Explain Java. [5 Marks]
Q2. What is inheritance? (5M)
Q3. Define polymorphism. [10 Marks]
```

```text
1. Question one. [10]
2. Question two. (5 Marks)
```

### How It Works
- Marks text (`[5 Marks]`, `(5M)`, `[10]`) stays in question statement
- No separate marks field in output
- Visible in generated document

### Expected Output
```text
Question 1
Explain Java. [5 Marks]

Question 2
What is inheritance? (5M)

Question 3
Define polymorphism. [10 Marks]
```

### Limitation
- Marks not extracted as metadata
- Not used for weighting or sorting
- Feature request: parse marks into separate field

---

## Format 8: Questions with Sections

### Supported
⚠️ **Partially Supported** (Section headers ignored, questions sequential)

### Input Example
```text
SECTION A
Answer all questions.

Q1. Define HTML.
Q2. Define CSS.

SECTION B
Answer any two questions.

Q3. Explain JavaScript.
Q4. Explain React.
```

### How It Works
- Section headers (`SECTION A`, `SECTION B`) match **if** in `config.ignoredHeadings`
- Python config ignores common section titles
- Without config, treated as regular text (may become fallback questions)
- Questions numbered sequentially across sections (1,2,3,4)

### Expected Output (with Python config)
```text
Question 1
Define HTML.

Question 2
Define CSS.

Question 3
Explain JavaScript.

Question 4
Explain React.
```

### Expected Output (without config)
```text
Question 1
SECTION A
Answer all questions.

Question 2
Define HTML.

Question 3
Define CSS.

Question 4
SECTION B
Answer any two questions.

Question 5
Explain JavaScript.

Question 6
Explain React.
```

---

## Format 9: Different Indentation & Spacing

### Supported
✅ **Fully Supported** (Normalization handles spacing)

### Input Examples
```text
1) Explain database management systems.

2) Explain the following:
   a. Primary key
   b. Foreign key
   c. Candidate key
```

```text
Q1.
What is Java?

Q2.
Explain OOP.
```

```text
  1.   Indented question.
  2.   Another.
```

### How It Works
- `normalizeLine()` trims, fixes bullets, collapses spaces
- Blank lines preserved as paragraph breaks
- Indentation doesn't affect numbering detection

### Expected Output
```text
Question 1
Explain database management systems.

Question 2
Explain the following:
a. Primary key
b. Foreign key
c. Candidate key
```

---

## Format 10: Sample Input / Expected Output

### Supported
✅ **Fully Supported** (Multiple formats)

### Table Format (PDF/DOCX)
```text
| Sample Input | Expected Output |
|--------------|-----------------|
| 5 10         | 15              |
| hello        | HELLO           |
```

Extracted by `pdfLayout.js` → split by column position → becomes:
```text
Sample Input:
5 10
hello

Expected Output:
15
HELLO
```

### Heading Format
```text
Sample Input:
Enter string: python

Expected Output:
Uppercase: PYTHON
Lowercase: python
```

### Alternative Headers (All Supported)
| In File | Recognized As |
|---------|---------------|
| `Sample Input:` | Sample Input |
| `Sample Output:` | Expected Output |
| `Expected Output:` | Expected Output |
| `Example Input:` | Sample Input |
| `Example Output:` | Expected Output |
| `Test Input:` | Sample Input |
| `Test Output:` | Expected Output |
| `Input:` | Sample Input |
| `Output:` | Expected Output |
| `Sample Input / Call:` | Sample Input / Call |
| `Sample Input / Action:` | Sample Input / Action |

### Combined Heading
```text
Sample Input / Expected Output:
Input: 5
Output: 10
```
Recognized as **both** kind → single "Sample Input / Expected Output" section

### Example/Test Case Blocks
```text
Example:
Input: 5
Output: 10

Test Case 1:
Input: hello
Output: HELLO
```
Recognized as `example` kind → kept as single block

### Expected Output Structure
```text
Question 1
Statement here.

Sample Input:
Enter string: python

Expected Output:
Uppercase: PYTHON
Lowercase: python
```

---

## Format 11: PDF/Word Extracted Text (Real-World)

### Supported
✅ **Fully Supported** (Handles extraction artifacts)

### Common Extraction Artifacts Handled

| Artifact | Handling |
|----------|----------|
| `Sampl` + `e Input` (kerning split) | `pdfLayout.toRuns()` rejoins by x-position |
| Repeated page headers | `removeRepeatedNoiseRows()` removes lines appearing on >60% pages |
| Page numbers | `PAGE_NOISE_PATTERNS` filters `Page 1`, `1/5` |
| Bold text | `markBoldItems()` wraps in `**` during PDF extraction |
| Table continuation across pages | `rowsToPageLines()` tracks table state across page breaks |
| Private-use bullets () | `normalizeLine()` converts to `•` |
| NBSP (`\u00a0`) | `normalizeLine()` converts to space |

### Real PDF Example (After Extraction)
```text
Practical Assignment-1
Instructions: Write and execute the following programs.

1. **Accept a string** from the user and convert it into Uppercase and Lowercase.
Sample Input:
Enter string: python
Expected Output:
Uppercase: PYTHON
Lowercase: python

2. Write a menu-driven program with these options:
1. Add contact
2. Delete contact
3. Exit
Sample Input:
Choice: 1
Sample Output:
Contact added.

3) Check whether a number is Prime.
```

### Expected Detection (3 questions)
```text
Question 1
**Accept a string** from the user and convert it into Uppercase and Lowercase.

Sample Input:
Enter string: python

Expected Output:
Uppercase: PYTHON
Lowercase: python

Question 2
Write a menu-driven program with these options:
1. Add contact
2. Delete contact
3. Exit

Sample Input:
Choice: 1

Sample Output:
Contact added.

Question 3
Check whether a number is Prime.
```

---

## Format 12: Bulleted Questions (Fallback)

### Supported
⚠️ **Fallback Only** (Used when no numbering detected)

### Input Example
```text
• Write a program to add two numbers.
• Explain the concept of OOP.
• Create a class for Student.
```

```text
- First question.
- Second question.
* Third question.
```

### Detection Rules
- ≥2 lines starting with `•●▪◦*-` (space after bullet)
- Confidence: 78 (lower than numbered)

### Expected Output
```text
Question 1
Write a program to add two numbers.

Question 2
Explain the concept of OOP.

Question 3
Create a class for Student.
```

---

## Format 13: Smart Fallback (Task Verbs)

### Supported
⚠️ **Last Resort Fallback**

### Input Example
```text
Write a Python program to calculate factorial.
Create a class named Student with attributes.
Explain the difference between list and tuple.
What is inheritance in Python?
```

### Detection Rules
- Lines starting with task verbs: Write, Create, Explain, Define, Calculate, Accept, Initialize, Design, Implement, Find, Display, Show, Access, Compare, Differentiate, Derive, Convert, Check, Print, Read, Enter, What, Why, How, Which, When, Where, Who, State, List, Give, Draw, Discuss, Prepare, Illustrate, Solve, Prove, Identify, Mention, Classify, Construct, Perform, Use, Store, Given
- Or lines ending with `?`
- Confidence: 65 (lowest)

### Expected Output
```text
Question 1
Write a Python program to calculate factorial.

Question 2
Create a class named Student with attributes.

Question 3
Explain the difference between list and tuple.

Question 4
What is inheritance in Python?
```

---

## Unsupported Formats

| Format | Example | Status | Reason |
|--------|---------|--------|--------|
| **DOC (Word 2003)** | `.doc` files | ❌ Not supported | Use Save As → DOCX |
| **ODT/RTF** | OpenDocument, Rich Text | ❌ Not supported | Convert to PDF/DOCX |
| **Images** | JPG, PNG of questions | ❌ Not supported | OCR only for scanned PDF |
| **PowerPoint** | PPT/PPTX | ❌ Not supported | Export as PDF |
| **Numbered `(1)`** | `(1) Question` | ⚠️ Bracket style works, but see note | Bracket style IS supported |
| **Letters `A.` `B.`** | `A. Question` | ✅ Letter style works | Single letters only |
| **Non-English digits** | `१.`, `۲.` | ❌ Not recognized | Only ASCII 0-9 |
| **Multi-letter** | `aa) Question` | ❌ Not recognized | Single letters only |
| **Decimal numbers** | `1.1. Question` | ❌ Not recognized | `1.1` looks like version |
| **Page ranges** | `60-74` | ❌ Not recognized | Explicitly excluded |

---

## Testing Your Format

```bash
# Create test file
cat > test.txt << 'EOF'
1. First question.
2. Second question with samples.
Sample Input:
input
Expected Output:
output
EOF

# Test
npm run test:parser -- test.txt

# Verbose
SHOW=1 npm run test:parser -- test.txt
```

## Format Comparison Table

| Feature | Numbered | Explicit | Bracket | Roman | Letter | Bullets | Smart |
|---------|----------|----------|---------|-------|--------|---------|-------|
| Priority | 2 | 1 | 3 | 4 | 5 | 6 | 7 |
| Confidence (perfect) | 94 | 98 | 94 | 94 | 94 | 78 | 65 |
| Sub-list protection | ✅ | ✅ | ✅ | ✅ | ✅ | N/A | N/A |
| Bold support | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Sample I/O extraction | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Works in TXT | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Works in PDF | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Works in DOCX | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |