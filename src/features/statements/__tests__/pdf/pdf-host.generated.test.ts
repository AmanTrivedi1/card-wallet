import { version as installedVersion } from "pdfjs-dist/package.json";
import { PDF_ENGINE_VERSION, PDF_HOST_HTML } from "@/features/statements/pdf/pdf-host.generated";

describe("generated PDF host", () => {
  it("was built from the installed pdfjs-dist version", () => {
    expect(PDF_ENGINE_VERSION).toBe(installedVersion);
  });

  it("forbids network access in the page policy", () => {
    expect(PDF_HOST_HTML).toContain("default-src 'none'");
  });
});
