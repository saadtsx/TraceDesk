import {lookup} from "./desk.mjs";
const $ = selector => document.querySelector(selector);
const message = text => $("#status").textContent = text;
const key = "tracedesk-v1";
let history = [];
try { history = JSON.parse(localStorage.getItem(key)) || []; } catch { message("Local history unavailable."); }

function show(run) {
  $("article").hidden = false;
  $("#stamp").textContent = "#" + run.product.id + " · " + new Date(run.at).toLocaleString() + " · " + run.elapsedMs + " ms";
  $("#title").textContent = run.product.title;
  $("#asked").textContent = run.question;
  $("#answer").textContent = run.answer;
  $("#source").href = "https://dummyjson.com/products/" + Number(run.product.id);
  $("#field").textContent = "Saved fields / " + run.field;
  $("pre").textContent = JSON.stringify(run.product, null, 2);
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText([run.product.title, run.question, run.answer, run.url, run.at].join("\n"));
      message("Finding copied.");
    } catch { message("Clipboard unavailable. Select the finding to copy it."); }
  };
}

function render() {
  $("#history").replaceChildren();
  $("#clear").hidden = !history.length;
  for (const run of history) {
    const button = document.createElement("button");
    button.textContent = "#" + run.product.id + "   " + run.question + "   /   " + run.field;
    button.onclick = () => {
      $("#sku").value = run.product.id;
      $("#question").value = run.question;
      message("Saved check. Look up again for a fresh record.");
      show(run);
      $("article").scrollIntoView({block:"nearest"});
    };
    $("#history").append(button);
  }
}
function save() {
  render();
  try { localStorage.setItem(key, JSON.stringify(history)); }
  catch { message("Could not update browser storage."); }
}
render();
$("#clear").onclick = () => {
  history = [];
  $("article").hidden = true;
  message("");
  save();
};
let model;
try {
  model = await (await fetch("./model.json")).json();
  $("#go").disabled = false;
} catch { message("Model unavailable. Reload this page to try again."); }
for (const button of document.querySelectorAll("#examples button")) {
  button.onclick = () => {
    $("#question").value = button.textContent;
    if (!$("#go").disabled) $("form").requestSubmit();
  };
}
$("form").onsubmit = async event => {
  event.preventDefault();
  if ($("#go").disabled) return;
  $("#go").disabled = true;
  $("article").hidden = true;
  message("Checking DummyJSON…");
  try {
    const run = await lookup(model, Number($("#sku").value), $("#question").value.trim());
    history = [run, ...history].slice(0,20);
    message("");
    show(run);
    save();
  } catch (error) { message(error.message + " No new result saved."); }
  finally { $("#go").disabled = false; }
};
