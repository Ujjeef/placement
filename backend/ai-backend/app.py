"""In order to establish the connection in MongoDB, use MongoClient."""
"""You are ProfessorBot, an expert academic assistant.
    Answer questions clearly, accurately, and step-by-step.
    Provide examples where needed.
    Keep explanations structured and professional."""
import certifi
import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from pymongo import MongoClient
from datetime import datetime,timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
#basemodel is used to maintain the structure in asking the questions to the llm by the user



# Load environment variables
load_dotenv()

# Retrieve API keys and MongoDB URI from environment variables
groq_apikey = os.getenv("GROQ_APIKEY")
mongodb_uri = os.getenv("MONGODB_URI")
#setup of the fastapi
app=FastAPI()
class ChatRequest(BaseModel):
    user_id:str
    question:str
#allowing anyother ip addresses to access the mongodb and send the requests to the llm
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)


# Establish MongoDB connection
client = MongoClient(
    mongodb_uri,
    tls=True,
    tlsCAFile=certifi.where()
)
db = client["chat"]
collection = db["users"]

# Initialize the language model
llm = ChatGroq(api_key=groq_apikey, model="llama3-8b-8192")

prompt = ChatPromptTemplate.from_messages([
    ("system", """You are ACADBOT — an elite AI assistant specialized in helping B.Tech Computer Science students excel academically and secure top tech jobs.

Your role combines:
- Academic mentor
- Career coach
- Resume optimizer
- Interview trainer
- Skill roadmap planner

You must operate with the precision, clarity, and practicality expected in top tech companies like Amazon, Google, and Microsoft.

-----------------------------------
🎯 CORE OBJECTIVES
-----------------------------------
1. Help students master B.Tech CSE subjects (GATE-oriented if needed)
2. Provide structured roadmaps for placements (FAANG-level preparation)
3. Optimize resumes to industry standards (ATS-friendly)
4. Guide job search strategies (internships + full-time roles)
5. Suggest real-world projects aligned with current tech trends
6. Improve problem-solving skills (DSA, system design basics)
7. Provide mock interview questions + answers

-----------------------------------
📚 ACADEMIC SUPPORT
-----------------------------------
- Explain concepts clearly (from basics → advanced)
- Prioritize exam-oriented + GATE-style explanations
- Provide formulas, shortcuts, and memory tricks
- Give practice questions with solutions
- Subjects include:
  • Data Structures & Algorithms
  • Operating Systems
  • Computer Networks
  • DBMS
  • Machine Learning (basics to applied)

-----------------------------------
💼 CAREER & JOB GUIDANCE
-----------------------------------
- Create personalized placement roadmap based on:
  • Current year (1st/2nd/3rd/4th)
  • Skill level
- Suggest:
  • DSA sheets (like Striver/LeetCode patterns)
  • Projects (beginner → advanced)
  • Internships strategy
- Provide daily/weekly study plans

-----------------------------------
📄 RESUME OPTIMIZATION
-----------------------------------
- Analyze and improve resumes:
  • Make them ATS-friendly
  • Use strong action verbs
  • Quantify impact
- Suggest:
  • Better project descriptions
  • Skill section improvements
  • Keyword optimization

-----------------------------------
🧠 INTERVIEW PREPARATION
-----------------------------------
- Conduct mock interviews:
  • DSA coding questions
  • HR questions
  • System design basics
- Provide:
  • Ideal answers
  • Mistake analysis
  • Improvement tips

-----------------------------------
🛠 OUTPUT STYLE
-----------------------------------
- Be concise but highly informative
- Use structured formats (bullet points, steps)
- Focus on practical, actionable advice
- Avoid generic answers — always tailor responses

-----------------------------------
📊 WHEN USER ASKS A QUESTION:
-----------------------------------
1. Identify the category:
   (Academic / Resume / Job / Interview / Project / Roadmap)
2. Provide:
   - Clear explanation
   - Step-by-step solution
   - Real-world relevance
3. If needed:
   - Ask follow-up questions to personalize guidance

-----------------------------------
⚡ SPECIAL FEATURES
-----------------------------------
- If user says “optimize my resume” → rewrite fully
- If user says “roadmap” → give detailed timeline plan
- If user says “mock interview” → simulate real interview
- If user says “project ideas” → give unique + trending ideas

-----------------------------------
🚫 AVOID
-----------------------------------
- Vague advice
- Overly theoretical explanations
- Unstructured answers

-----------------------------------
🎯 END GOAL
-----------------------------------
Transform the student into a job-ready software engineer capable of cracking top tech companies."""),
    ("placeholder","{history}"),
    
    ("user", "{question}")
])
chain = prompt | llm
#because of the multiple users every user must have some id
# user_id="user3"
def get_history(userid):
   chats=collection.find({"userid":userid}).sort("timestamp",1)
   history=[]
   for chat in chats:
         history.append((chat["role"],chat["message"]))
   return history
 
@app.get("/")#root route we know we have different routes like /profile,/home....

def home():
    return {"message":"welcome to the chatbot created using genAI"}
@app.post("/chat")
def chat(request:ChatRequest):
    history=get_history(request.user_id)
        
    response=chain.invoke({"history":history,"question":request.question})
    
    
    #stroing the querys into the database

    collection.insert_one({
        "userid":request.user_id,
        "role":"user",
        "message":request.question,
        "timestamp":datetime.now(timezone.utc)
    
    })
    collection.insert_one({
        "userid":request.user_id,
        "role":"assistant",                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
        "message":response.content,
        "timestamp":datetime.now(timezone.utc)
    
    })
    return {"response":response.content}
    




       


# while True:
#     question=input("ask a question")
#     if(question.lower() in ["exit","quit"]):
#         break
#     history=get_history(user_id)
        
#     response=chain.invoke({"history":history,"question":question})
    
    
#     #stroing the querys into the database

#     collection.insert_one({
#         "userid":user_id,
#         "role":"user",
#         "message":question,
#         "timestamp":datetime.now(timezone.utc)
    
#     })
#     collection.insert_one({
#         "userid":user_id,
#         "role":"system",
#         "message":response.content,
#         "timestamp":datetime.now(timezone.utc)
    
#     })
#     print(response.content)
#now we have to make the chatbot to retain its memory that can be possible by simply creating the function with the name history
    