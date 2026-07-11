import sys
import re

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    print("Scikit-learn is successfully imported!")
except ImportError:
    print("WARNING: scikit-learn is not installed.")
    sys.exit(1)

text1 = "AI Project Management System for students to track tasks and collaborate using Machine Learning."
text2 = "AI Smart Classroom System for teachers to monitor student attendance and behavior using Machine Learning."

# Test New TF-IDF Logic
vectorizer = TfidfVectorizer(stop_words='english')
tfidf_matrix = vectorizer.fit_transform([text1, text2])
similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]

print(f"\n--- NEW TF-IDF HYBRID LOGIC ---")
print(f"Similarity Score: {similarity:.4f}")

# Test Old Jaccard Logic
def get_words(text):
    return set(re.findall(r'\w+', text.lower()))

words1 = get_words(text1)
words2 = get_words(text2)
intersection = words1.intersection(words2)
union = words1.union(words2)
old_score = len(intersection) / len(union)

print(f"\n--- OLD JACCARD LOGIC ---")
print(f"Similarity Score: {old_score:.4f}")
print("\nShared terms inflating old score:", intersection)
