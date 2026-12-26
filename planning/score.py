"""Scoring rule prototype. No model or inference service is provided."""
def combine_score(image, text):
    if not 0 <= text <= 1 or (image is not None and not 0 <= image <= 1):
        raise ValueError("Similarity must be normalized")
    return round(text * 100 if image is None else image * 60 + text * 40, 2)