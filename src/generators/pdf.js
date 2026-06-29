import puppeteer from "puppeteer";

/**
 * Renders an HTML string to a PDF buffer.
 * @param {string} html
 * @returns {Promise<Buffer>}
 */
export async function generate(html) {
  const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const pdf = await page.pdf({ format: "A4", margin: { top: "2cm", bottom: "2cm", left: "2cm", right: "2cm" } });
  await browser.close();
  return pdf;
}
