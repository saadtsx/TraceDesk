"""Export a small linear intent classifier for use in the browser."""
import json
from pathlib import Path

from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression

examples = {
    "returnPolicy": [
        "can i return this", "returns policy", "send it back", "return window",
        "how long for returns", "eligible for a refund", "return period",
        "days to return", "changed my mind", "money back", "do you accept returns",
    ],
    "shippingInformation": [
        "when does it ship", "shipping time", "how soon is dispatch",
        "how long to ship", "ships when", "shipping speed", "dispatch time",
        "how fast is shipping", "when will you dispatch", "ready to ship", "shipment time",
    ],
    "warrantyInformation": [
        "warranty duration", "how long is the warranty", "covered for defects",
        "is there a guarantee", "manufacturer coverage", "what warranty applies",
        "how long am i covered", "warranty period", "product guarantee", "has warranty",
        "warranty information",
    ],
    "minimumOrderQuantity": [
        "minimum order", "fewest units", "minimum quantity", "how many must i buy",
        "minimum purchase", "smallest order", "minimum units", "is there a minimum",
        "smallest quantity", "minimum batch", "minimum order size",
    ],
    "availabilityStatus": [
        "available now", "availability", "is this in stock", "in stock today",
        "out of stock", "sold out", "is it available", "stock status",
        "still available", "do you have stock", "available to buy",
    ],
    "review": [
        "track my order", "where is my package", "cancel order", "refund status",
        "order number", "where is my refund", "shipping cost", "lost package",
        "when will it arrive", "delivery date", "payment failed", "wrong address",
        "tracking number", "price", "discount", "refund pending", "shipping fee",
    ],
}

if __name__ == "__main__":
    texts = [text for group in examples.values() for text in group]
    labels = [key for key, group in examples.items() for _ in group]
    vectorizer = CountVectorizer(binary=True, stop_words="english", token_pattern=r"[a-z]+")
    features = vectorizer.fit_transform(texts)
    model = LogisticRegression(alpha=0.125, class_weight="balanced").fit(features, labels)
    weights = {
        "labels": model.classes_.tolist(),
        "bias": model.intercept_.round(6).tolist(),
        "words": dict(zip(vectorizer.get_feature_names_out(), model.coef_.T.round(6).tolist())),
    }
    Path("docs/model.json").write_text(json.dumps(weights, indent=2) + "\n", encoding="utf8")
