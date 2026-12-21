import { afterEach, describe, expect, it } from "vitest";
import { clearDraft, loadDraft, saveDraft } from "./draftStorage";

afterEach(() => sessionStorage.clear());

describe("draftStorage", () => {
  it("saves and restores the question list and file chips", () => {
    saveDraft(["Q one here?", "Q two here?"], [{ id: "f1", name: "a.pdf", questionCount: 2 }]);
    expect(loadDraft()).toEqual({ questions: ["Q one here?", "Q two here?"], uploadedFiles: [{ id: "f1", name: "a.pdf", questionCount: 2 }] });
  });
  it("forgets the draft when the list becomes empty", () => {
    saveDraft(["x question"]);
    saveDraft([]);
    expect(loadDraft()).toBeNull();
  });
  it("returns null for missing, corrupt or wrongly shaped data instead of throwing", () => {
    expect(loadDraft()).toBeNull();
    sessionStorage.setItem("assigncraft-draft-v1", "{not json");
    expect(loadDraft()).toBeNull();
    sessionStorage.setItem("assigncraft-draft-v1", JSON.stringify({ questions: "nope" }));
    expect(loadDraft()).toBeNull();
    sessionStorage.setItem("assigncraft-draft-v1", JSON.stringify({ questions: [1, {}, "ok question"] }));
    expect(loadDraft().questions).toEqual(["ok question"]);
  });
  it("uses sessionStorage only (nothing in localStorage)", () => {
    saveDraft(["a question here"]);
    expect(sessionStorage.getItem("assigncraft-draft-v1")).not.toBeNull();
    expect(localStorage.getItem("assigncraft-draft-v1")).toBeFalsy();
  });
  it("refuses a draft that is too big instead of failing", () => {
    expect(saveDraft(["x".repeat(2.5 * 1024 * 1024)])).toBe(false);
  });
  it("clearDraft removes it", () => {
    saveDraft(["a question here"]);
    clearDraft();
    expect(loadDraft()).toBeNull();
  });
});
