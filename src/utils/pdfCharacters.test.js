import { describe, expect, it } from "vitest";
import { describeUnsupportedPdfCharacters, findUnsupportedPdfCharacters } from "./pdfCharacters";

describe("findUnsupportedPdfCharacters", () => {
  it("accepts plain English, accents and Windows-1252 punctuation", () => {
    expect(findUnsupportedPdfCharacters("Hello, world! Café naïve Zoë — “quoted” € ©")).toEqual([]);
  });
  it("reports characters the standard PDF fonts cannot draw, once each", () => {
    expect(findUnsupportedPdfCharacters("日本語 नमस्ते 🙂🙂 ✓")).toEqual(
      expect.arrayContaining(["日", "न", "🙂", "✓"]),
    );
    expect(findUnsupportedPdfCharacters("🙂🙂🙂")).toHaveLength(1);
  });
  it("copes with null and undefined", () => {
    expect(findUnsupportedPdfCharacters(undefined)).toEqual([]);
    expect(findUnsupportedPdfCharacters(null)).toEqual([]);
  });
});

describe("describeUnsupportedPdfCharacters", () => {
  it("returns an empty string when every character can be drawn", () => {
    expect(describeUnsupportedPdfCharacters({ details: { fullName: "Asha" }, questions: ["What is 2 + 2?"] })).toBe("");
  });
  it("points the student to the Word download when characters would be lost", () => {
    const message = describeUnsupportedPdfCharacters({ details: { fullName: "Asha" }, questions: ["नमस्ते क्या है?"] });
    expect(message).toMatch(/Download Word/);
    expect(message).toMatch(/न/);
  });
  it("checks a detail that is shown in the details table", () => {
    const message = describeUnsupportedPdfCharacters({
      details: { fullName: "日本" },
      questions: ["Plain question"],
      options: { showDetailsTable: true, tableFields: { fullName: true }, tableFieldOrder: ["fullName"] },
    });
    expect(message).not.toBe("");
  });
  it("ignores a detail the student has switched off (it is not printed)", () => {
    const message = describeUnsupportedPdfCharacters({
      details: { fullName: "Asha", courseName: "BCA ✓" },
      questions: ["Plain question"],
      options: { showDetailsTable: true, tableFields: { fullName: true, courseName: false }, tableFieldOrder: ["fullName", "courseName"] },
    });
    expect(message).toBe("");
  });
});
