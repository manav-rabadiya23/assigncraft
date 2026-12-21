import { describe, expect, it } from "vitest";
import { mergeQuestions, questionKey } from "./questionDedupe";

describe("questionKey", () => {
  it("treats case, spacing, numbering and end punctuation as the same question", () => {
    const keys = [
      "Write a program to add two numbers?",
      "  write   a program to add two numbers  ",
      "1. Write a program to add two numbers.",
      "Q2) Write a program to add two numbers",
      "Question 3: WRITE A PROGRAM TO ADD TWO NUMBERS?!",
    ].map(questionKey);
    expect(new Set(keys).size).toBe(1);
  });
  it("keeps genuinely different questions different", () => {
    expect(questionKey("Add two numbers")).not.toBe(questionKey("Subtract two numbers"));
  });
  it("copes with empty values", () => {
    expect(questionKey(undefined)).toBe("");
    expect(questionKey(null)).toBe("");
  });
});

describe("mergeQuestions", () => {
  it("skips questions that are already in the list and reports how many", () => {
    const existing = ["First question?", "Second question?"];
    const { merged, added, skipped } = mergeQuestions(existing, ["1. First question?", "Third question?", "SECOND QUESTION"]);
    expect(merged).toEqual(["First question?", "Second question?", "Third question?"]);
    expect(added).toEqual(["Third question?"]);
    expect(skipped).toBe(2);
  });
  it("adds everything to an empty list", () => {
    expect(mergeQuestions([], ["a one", "b two"]).skipped).toBe(0);
    expect(mergeQuestions(undefined, ["a one"]).merged).toEqual(["a one"]);
  });
  it("keeps a question repeated inside the SAME incoming batch", () => {
    const { added, skipped } = mergeQuestions([], ["Same text here?", "Same text here?"]);
    expect(added).toHaveLength(2);
    expect(skipped).toBe(0);
  });
  it("is stable when everything is a duplicate", () => {
    const list = ["Only question?"];
    const { merged, skipped } = mergeQuestions(list, ["Only question?"]);
    expect(merged).toEqual(list);
    expect(skipped).toBe(1);
  });
});
