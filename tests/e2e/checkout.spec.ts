import { expect, test } from "@playwright/test";

test("adds a corn dog to the cart and validates empty checkout fields", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.removeItem("han-dog-cart");
  });
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Elegí tu base" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /^Salchicha Clásica y jugosa/ })
    .click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("button", { name: "Clásico" }).click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await page.getByRole("button", { name: "Agregar a la bandeja" }).click();

  const trayButton = page.getByRole("button", { name: "Ver bandeja" });
  await expect(
    page
      .getByRole("complementary", { name: "Resumen de la bandeja" })
      .getByText("1"),
  ).toBeVisible();
  await trayButton.click();
  await expect(
    page.locator("article").filter({ hasText: "Corn Dog" }),
  ).toHaveCount(1);
  await page.getByRole("link", { name: "Ir a pagar" }).click();

  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  await page.getByRole("button", { name: /Confirmar pedido/ }).click();
  await expect(page.getByText("Ingresá tu nombre")).toBeVisible();
  await expect(page.getByText("Ingresá un teléfono válido")).toBeVisible();
});
