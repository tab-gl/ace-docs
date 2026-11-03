import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root=path.dirname(fileURLToPath(import.meta.url)); const styles=path.join(root,"theme/styles"); const files=readdirSync(styles).filter((f)=>f.endsWith(".css"));
test("palette literals and alpha colors stay in tokens.css",()=>{for(const file of files.filter((f)=>f!=="tokens.css")){const css=readFileSync(path.join(styles,file),"utf8");assert.equal(css.includes("#"),false,`${file} contains a hex color`);assert.equal(css.includes("rgba("),false,`${file} contains rgba()`);}});
test("theme layers load in explicit cascade order",()=>{const entry=readFileSync(path.join(root,"theme/index.js"),"utf8");const names=["tokens","base","layout","content","components","footer","responsive","a11y"];const positions=names.map((n)=>entry.indexOf(`./styles/${n}.css`));assert.ok(positions.every((p)=>p>=0));assert.deepEqual(positions,[...positions].sort((a,b)=>a-b));});
test("font stylesheets are loaded from document head",()=>{for(const file of files)assert.equal(readFileSync(path.join(styles,file),"utf8").includes("@import url"),false);const config=readFileSync(path.join(root,"config.js"),"utf8");assert.ok(config.includes("rel: \"preconnect\""));assert.ok(config.includes("TYPOGRAPHY_FONT_URL"));assert.ok(config.includes("DISPLAY_FONT_URL"));});
