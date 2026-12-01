import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage navigation, project filters and calculator", async ({page,isMobile}) => {
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Built for the sun."})).toBeVisible();
  const menu = page.getByRole("button",{name:"Open menu"});
  if (isMobile) await menu.click();
  else await expect(menu).toBeHidden();
  await page.getByRole("navigation",{name:"Main"}).getByRole("link",{name:"Portfolio"}).click();
  await page.getByRole("button",{name:"Rooftop",exact:true}).click();
  await expect(page.getByRole("button",{name:"Rooftop",exact:true})).toHaveAttribute("aria-pressed","true");
  await page.locator("#savings").scrollIntoViewIfNeeded();
  await page.getByLabel("Proposed system size (kW)").fill("2");
  await expect(page.locator(".estimate")).toContainText("23,200");
  await page.getByText("Calculation and assumptions").click();
  await expect(page.getByText(/illustrative input/)).toBeVisible();
});

test("3D viewer has a keyboard-dismissible static fallback", async ({page}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype,"getContext",{value:function(this: HTMLCanvasElement,type:string,...args: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return Reflect.apply(original,this,[type,...args]);
    }});
  });
  await page.goto("/");
  const trigger = page.getByRole("button",{name:"Explore in 3D"});
  await trigger.click();
  const dialog = page.getByRole("dialog",{name:"Explore a solar module"});
  await expect(dialog.getByRole("img",{name:/static diagram/i})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("admin and request API reject unauthorized use", async ({page,request}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  const exportResponse=await request.get("/admin/export",{maxRedirects:0});
  expect(exportResponse.status()).toBe(307);
  expect(exportResponse.headers().location).toContain("/admin/login");
  const crossOrigin = await request.post("/api/requests",{headers:{origin:"https://example.org"},data:{}});
  expect(crossOrigin.status()).toBe(403);
  const malformed = await request.post("/api/requests",{headers:{origin:"http://localhost:3100"},data:{}});
  expect(malformed.status()).toBe(400);
});

test("appointment form validates and reports missing backend honestly", async ({page}) => {
  test.skip(!!process.env.SUPABASE_SERVICE_ROLE_KEY,"Run the unavailable-backend scenario with credentials absent.");
  await page.goto("/");
  await page.locator("#request").scrollIntoViewIfNeeded();
  await page.getByRole("button",{name:"Consultation or visit"}).click();
  await page.getByRole("button",{name:"Send request"}).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await page.getByLabel("Name",{exact:true}).fill("Test visitor");
  await page.getByLabel("Phone",{exact:true}).fill("9440316267");
  await page.getByLabel("Site location").fill("Eluru");
  await page.getByRole("checkbox",{name:/I agree/}).check();
  await page.getByRole("button",{name:"Send request"}).click();
  await expect(page.locator("#request").getByRole("alert")).toContainText("currently unavailable");
});

test("quotation recovers from network failure using the same reference", async ({page}) => {
  const keys: string[] = [];
  await page.route("**/api/requests", async route=>{
    keys.push(route.request().postDataJSON().requestKey);
    if (keys.length===1) await route.abort();
    else await route.fulfill({status:503,json:{message:"Offline test response"}});
  });
  await page.goto("/");
  await page.locator("#request").scrollIntoViewIfNeeded();
  await page.getByLabel("Name",{exact:true}).fill("Synthetic test");
  await page.getByLabel("Phone",{exact:true}).fill("0000000000");
  await page.getByLabel("Site location").fill("Synthetic location");
  await page.getByRole("checkbox",{name:/I agree/}).check();
  const send=page.getByRole("button",{name:"Send request"});
  await send.click();
  await expect(page.locator("#request").getByRole("alert")).toContainText("Connection interrupted");
  await send.click();
  await expect(page.locator("#request").getByRole("alert")).toContainText("Offline test response");
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
});

test("primary pages and mobile contact work at the requested widths", async ({page,isMobile}) => {
  test.skip(isMobile,"The desktop project checks each viewport width explicitly.");
  await page.goto("/");
  for (const width of [320,375,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:850});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const heading=page.getByRole("heading",{name:"Built for the sun."});
    await expect(heading).toBeVisible();
    const menu=page.getByRole("button",{name:"Open menu"});
    if (width<=850) await expect(menu).toBeVisible();
    else await expect(menu).toBeHidden();
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator("#process").scrollIntoViewIfNeeded();
  await expect(page.getByRole("navigation",{name:"Quick contact"})).toBeVisible();
  await page.getByRole("navigation",{name:"Quick contact"}).getByRole("link",{name:"Request a quote"}).click();
  await expect(page.getByRole("navigation",{name:"Quick contact"})).toBeHidden();
  await page.goto("/privacy");
  await expect(page.getByRole("heading",{name:"Request privacy"})).toBeVisible();
  const missing=await page.goto("/projects/synthetic-unpublished");
  expect(missing?.status()).toBe(404);
});

test("homepage accessibility scan", async ({page}) => {
  await page.route("https://maps.google.com/**", route => route.fulfill({body:"<!doctype html><title>Map placeholder</title>",contentType:"text/html"}));
  await page.goto("/");
  const scan = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
  expect(scan.violations).toEqual([]);
});
