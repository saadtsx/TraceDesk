# TraceDesk

[Try the support desk](https://saadtsx.github.io/TraceDesk/) · [View saved lookups](results.json)

“Ships in 2 weeks” is easy to misread as “you’ll have it in 2 weeks.” TraceDesk lets a support rep check the exact wording before replying.

Leave product **2** selected and click **Look up**. Expand the saved fields to see where the dispatch estimate came from. Then try **Where is my order?** A catalog has no tracking history, so the desk leaves that question for a person.

## What runs

Python trains a logistic regression model on short English questions. The browser adds the learned weights for each distinct known word and picks a field if the top two scores differ by at least 1.25. That cutoff is a heuristic. A few rules catch questions outside the catalog’s scope.

Each check fetches one product from [DummyJSON](https://github.com/Ovi/DummyJSON), an open source mock API. Only the product ID goes to the catalog. The answer quotes the matching field for returns, dispatch, warranty or availability, or adds units to the minimum quantity. No generated replies or customer messages are sent.

The last 20 checks stay in this browser’s local storage until cleared or evicted. A saved check preserves the fields at lookup time. Run it again to check for changes. Use sample questions on shared machines.

## Two mistakes worth seeing

The [first pass](first-run.json) matched 28 of 30 hand-written labels. “Do you ship to Goa?” returned a dispatch time. “Is the warranty transferable?” returned a duration. Both are plausible-looking answers to different questions.

After adding destination and transfer checks, [the same 30 cases](results.json) pass. This is a regression set used during development. It cannot estimate accuracy on unseen tickets. The word model still misses context. For example, a question about warranty exclusions can bring up the warranty length. Review the field before using it.

Each report also stores six actual HTTP lookups against mock products, with the selected fields, UTC timestamps and elapsed milliseconds. Timings include the network and vary by location. No customer data or production benchmarks.

## Run locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory docs` and open [localhost](http://127.0.0.1:8000). The model is included. Live lookups require internet access.

With Node 22+ and Python 3.12 via uv, run these commands from the root.

```sh
node --test
node evaluate.mjs
# Optional retraining after changing examples
uv run --with scikit-learn==1.10.0 python train.py
# Refresh results.json with six live requests after reviewing changes
node evaluate.mjs --record
```

To use another catalog, adapt `lookup` in [desk.mjs](docs/desk.mjs) and the source link in [app.mjs](docs/app.mjs). Keep private API credentials on a server. This static demo has no login or shared ticket store.

[DummyJSON license](DummyJSON-LICENSE)
