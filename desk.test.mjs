import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lookup, inspect} from "./docs/desk.mjs";
const model = JSON.parse(readFileSync("docs/model.json"));
const question = "When does it ship?";
const fake = product => async () => Response.json(product);

test("one product request, no ticket text or reviewer data in the saved record", async () => {
  const run = await lookup(model, 2, question, async url => {
    assert.equal(url, "https://dummyjson.com/products/2");
    return Response.json({id:2, title:"Sample", reviews:["private"], shippingInformation:"Tomorrow"});
  });
  assert.equal(run.answer, "Tomorrow");
  assert.ok(!("reviews" in run.product));
});
test("reject mismatched or missing records", async () => {
  await assert.rejects(lookup(model, 2, question, fake({id:3,title:"Other"})), /Unexpected/);
  await assert.rejects(lookup(model, 2, question, async () => new Response(null,{status:404})), /not found/);
});
test("missing field, transfer and destination questions need a person", () => {
  assert.equal(inspect(model, question, {}).field, "review");
  for (const q of ["Can I transfer the guarantee?", "Does it ship to Delhi?"]) {
    assert.equal(inspect(model, q, {warrantyInformation:"30 days", shippingInformation:"Tomorrow"}).field,"review");
  }
});
