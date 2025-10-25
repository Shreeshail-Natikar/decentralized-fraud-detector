import pandas as pd
try:
    from sklearn.model_selection import train_test_split
except Exception:
    import numpy as np
    def train_test_split(X, y, test_size=0.25, random_state=None):
        """Minimal fallback compatible with pandas DataFrame/Series.
        test_size: float (proportion) or int (count).
        """
        if random_state is not None:
            np.random.seed(random_state)
        n = len(X)
        if isinstance(test_size, float):
            test_count = int(n * test_size)
        else:
            test_count = int(test_size)
        idx = np.arange(n)
        np.random.shuffle(idx)
        test_idx = idx[:test_count]
        train_idx = idx[test_count:]
        return X.iloc[train_idx], X.iloc[test_idx], y.iloc[train_idx], y.iloc[test_idx]
from sklearn.linear_model import LogisticRegression
import pickle
import os

def train_and_save_model():
    """Loads data, trains a Logistic Regression model, and saves the serialized model."""
    
    # Construct the path to the CSV relative to this script's location
    # Assumes we run from the project root: `python agent-backend/ml_model/train_model.py`
    data_path = os.path.join(os.path.dirname(__file__), '../data/fraud_dataset.csv')
    
    try:
        # 1. Load Data
        df = pd.read_csv(data_path)
    except FileNotFoundError:
        print(f"❌ Error: Training data not found at {data_path}. Please create and fill 'fraud_dataset.csv'.")
        return
    except ImportError:
        print("❌ Error: 'pandas' is not installed. Please run 'pip install pandas scikit-learn'.")
        return
    
    features = ['amount', 'time_since_last_tx']
    X = df[features]
    y = df['is_fraud']
    
    # 2. Train Model
    # Note: Using a small test size for this minimal dataset
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)
    
    # Using Logistic Regression
    model = LogisticRegression(solver='liblinear')
    model.fit(X_train, y_train)
    
    # 3. FIX APPLIED HERE: Use the built-in round(value, decimal_places) function
    score = model.score(X_test, y_test)
    print("Model trained. Score:", round(score, 4))
    
    # 4. Save the trained model to a file
    model_path = os.path.join(os.path.dirname(__file__), 'model_checkpoint.pkl')
    with open(model_path, 'wb') as file:
        pickle.dump(model, file)
        
    print(f"✅ Model successfully saved to: {model_path}")

if __name__ == "__main__":
    train_and_save_model()