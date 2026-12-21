import { describe, expect, it } from "vitest";
import { detectQuestions } from "./questionParser";

const texts = (input, config) => detectQuestions(input, config).questions;

describe("detectQuestions: numbering styles", () => {
  it.each([
    ["1. dot", "1. What is Java?\n2. Explain OOP.\n3. Define class."],
    ["1) paren", "1) What is Java?\n2) Explain OOP.\n3) Define class."],
    ["Q1.", "Q1. What is Java?\nQ2. Explain OOP.\nQ3. Define class."],
    ["Question 1:", "Question 1: What is Java?\nQuestion 2: Explain OOP.\nQuestion 3: Define class."],
    ["(1)", "(1) What is HTML?\n(2) What is CSS?\n(3) What is JS?"],
    ["roman", "I. What is Java?\nII. Explain OOP.\nIII. Define class."],
    ["bullets", "• Write a program to add two numbers.\n• Explain the concept of OOP.\n• Reverse a string."],
  ])("finds all three questions in %s format", (_name, input) => {
    expect(texts(input)).toHaveLength(3);
  });

  it("strips the numbering label from the question text", () => {
    expect(texts("Q1. What is Java?\nQ2. Explain OOP.")[0]).toBe("What is Java?");
    expect(texts("1. What is Java?\n2. Explain OOP.")[0]).toBe("What is Java?");
  });

  it("handles Windows (CRLF) line endings", () => {
    expect(texts("1. First?\r\n2. Second?\r\n3. Third?")).toHaveLength(3);
  });

  it("joins a question wrapped over several lines", () => {
    const [first] = texts("1. Write a long program that\nreads two numbers and\nprints the sum.\n2. Second one here.");
    expect(first).toContain("reads two numbers");
    expect(first).toContain("prints the sum");
  });

  it("reads a bare number marker followed by the question on the next line", () => {
    const result = texts("9.\nWhat is the capital of France?\n10.\nExplain photosynthesis.");
    expect(result).toHaveLength(2);
    expect(result[0]).toContain("capital of France");
  });

  it("keeps Unicode, symbols and HTML-looking text unchanged", () => {
    const [first] = texts('1. Explain <b>HTML</b> & "quotes" — 日本語 émoji?\n2. Second ✓.');
    expect(first).toBe('Explain <b>HTML</b> & "quotes" — 日本語 émoji?');
  });
});

describe("detectQuestions: sub-lists and duplicates", () => {
  it("does not treat a numbered menu inside a question as new questions", () => {
    const result = texts("1. Write a menu program:\n1. Add contact\n2. Delete contact\n3. Exit\n2. Write a loop program.\n3. Third question.");
    expect(result).toHaveLength(3);
    expect(result[0]).toContain("Add contact");
  });

  // Documented design: a repeated number only starts a new question when a Sample block separates them.
  it("treats a repeated number without a sample block as part of the previous question", () => {
    const result = texts("1. First question here.\n2. Second question here.\n2. Duplicate second.\n3. Third question here.");
    expect(result).toHaveLength(3);
  });
});

describe("detectQuestions: empty and unusable input", () => {
  it.each([["empty", ""], ["whitespace", "   \n\n \t "], ["bare numbers", "1\n2\n3\n4"]])(
    "returns no questions for %s input without throwing",
    (_name, input) => {
      expect(texts(input)).toEqual([]);
    },
  );

  it("does not invent questions from a plain paragraph", () => {
    expect(texts("This is a paragraph of text without any questions in it. It just talks about things.")).toEqual([]);
  });

  it("ignores years and other numbers inside normal sentences", () => {
    const result = texts("The year 2024 was great.\n1. First real question here.\n2. Second real question here.");
    expect(result).toHaveLength(2);
  });
});

describe("detectQuestions: size", () => {
  it("handles 900 questions quickly", () => {
    const input = Array.from({ length: 900 }, (_, i) => `${i + 1}. Question number ${i + 1} describing a task to do.`).join("\n");
    const started = Date.now();
    expect(texts(input)).toHaveLength(900);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
