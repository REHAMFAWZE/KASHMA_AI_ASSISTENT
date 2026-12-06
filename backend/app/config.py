
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Groq Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
MODEL_NAME = os.getenv("MODEL_NAME", "openai/gpt-oss-20b")

# Validate API Key
if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing from environment variables!")
