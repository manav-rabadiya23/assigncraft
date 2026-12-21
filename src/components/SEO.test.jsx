import { render, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import SEO from "./SEO";

// The same static tags that index.html ships with.
function seedStaticHead() {
  document.head.innerHTML = `
    <meta name="description" content="static description" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="https://assigncraft.vercel.app/" />
    <meta property="og:title" content="static title" />
    <meta property="og:url" content="https://assigncraft.vercel.app/" />`;
}
const count = (selector) => document.head.querySelectorAll(selector).length;

describe("<SEO> head tags", () => {
  beforeEach(seedStaticHead);
  afterEach(() => {
    cleanup();
    document.head.innerHTML = "";
  });

  it("updates the existing tags instead of adding a second copy (one canonical per page)", () => {
    render(<SEO title="About" description="About page" path="/about" />);
    expect(count('link[rel="canonical"]')).toBe(1);
    expect(document.head.querySelector('link[rel="canonical"]').href).toBe("https://assigncraft.vercel.app/about");
    expect(count('meta[name="description"]')).toBe(1);
    expect(document.head.querySelector('meta[name="description"]').content).toBe("About page");
    expect(count('meta[property="og:title"]')).toBe(1);
    expect(count('meta[property="og:url"]')).toBe(1);
    expect(count('meta[name="robots"]')).toBe(1);
  });

  it("stays at one tag after the page changes", () => {
    const { rerender } = render(<SEO title="A" description="a" path="/a" />);
    rerender(<SEO title="B" description="b" path="/b" />);
    expect(count('link[rel="canonical"]')).toBe(1);
    expect(document.head.querySelector('link[rel="canonical"]').href).toMatch(/\/b$/);
    expect(document.title).toBe("B");
  });

  it("still creates a tag that index.html does not have", () => {
    render(<SEO title="T" description="d" path="/" keywords="one, two" />);
    expect(count('meta[name="keywords"]')).toBe(1);
  });
});
