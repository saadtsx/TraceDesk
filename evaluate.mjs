import {readFileSync, writeFileSync} from "node:fs";
import {classify, lookup} from "./docs/desk.mjs";
const model = JSON.parse(readFileSync("docs/model.json"));
const cases = {
  returnPolicy: ["Can I send this back?", "Do you allow returns?", "What is the return deadline?", "Can I get my money back?"],
  shippingInformation: ["How quickly will this ship?", "How long before dispatch?", "What's the shipping time?", "When does this item ship out?"],
  warrantyInformation: ["Is there a warranty?", "How long is coverage?", "Does this come with a guarantee?", "What is the warranty length?"],
  minimumOrderQuantity: ["What's the minimum order?", "What's the smallest batch?", "How many units must I buy?", "Is there a purchase minimum?"],
  availabilityStatus: ["Is this available today?", "Do you have this in stock?", "Is it sold out already?", "Can I check availability?"],
  review: ["My refund is pending", "Is shipping free?", "Track my shipment", "When will it arrive?", "What colors are there?", "Is the warranty transferable?", "Do you ship to Goa?", "Shipping and returns?", "How heavy is it?", "Where is my package?"]
};
const rows = Object.entries(cases).flatMap(([expected, questions]) =>
  questions.map(question => ({question, expected, actual: classify(model, question)})));
const correct = rows.filter(r => r.expected === r.actual).length;
console.log(correct, "/", rows.length, rows.filter(r => r.expected !== r.actual));
if (process.argv.includes("--record")) {
  const runs = [];
  for (const [i, questions] of Object.values(cases).entries()) {
    runs.push(await lookup(model, i + 1, questions[0]));
  }
  writeFileSync("results.json", JSON.stringify({correct, total: rows.length, rows, runs}, null, 2) + "\n");
} else {
  const saved = JSON.parse(readFileSync("results.json"));
  if (JSON.stringify(rows) !== JSON.stringify(saved.rows)) throw Error("Inspect changed predictions");
}
