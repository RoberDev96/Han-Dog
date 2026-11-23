import { describe, expect, it } from "vitest";
import { checkoutSchema } from "@/lib/validations/checkout";
import { loginSchema } from "@/lib/validations/login";
import { cn, formatCurrency, formatDate, slugify } from "@/lib/utils";

describe("checkout validation", () => {
  it("rejects an invalid phone number", () => {
    const result = checkoutSchema.safeParse({
      customerName: "Roberto",
      customerPhone: "123abc",
      paymentMethod: "cash",
      notes: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["customerPhone"]);
    }
  });

  it("accepts a valid Argentine phone number", () => {
    expect(
      checkoutSchema.safeParse({
        customerName: "Roberto",
        customerPhone: "+54 9 11 1234-5678",
        paymentMethod: "cash",
        notes: "",
      }).success,
    ).toBe(true);
  });
});

describe("authentication validation", () => {
  it("rejects invalid email and an empty password", () => {
    expect(
      loginSchema.safeParse({ email: "invalid", password: "" }).success,
    ).toBe(false);
  });
});

describe("format utilities", () => {
  it("formats ARS without fractional digits", () => {
    expect(formatCurrency(1234)).toContain("1.234");
  });

  it("formats dates in the Buenos Aires timezone", () => {
    const formatted = formatDate("2026-11-23T15:00:00.000Z");
    expect(formatted).toContain("23/11/26");
    expect(formatted).toContain("12:00");
  });

  it("merges conflicting Tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("creates slugs without accents", () => {
    expect(slugify("Perros Calientes")).toBe("perros-calientes");
  });
});
