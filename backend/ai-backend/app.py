# """In order to establish the connection in MongoDB, use MongoClient."""
# """You are ProfessorBot, an expert academic assistant.
#     Answer questions clearly, accurately, and step-by-step.
#     Provide examples where needed.
#     Keep explanations structured and professional."""
# from pypdf import PdfReader
# import io
# import certifi
# import os
# from dotenv import load_dotenv
# from langchain_groq import ChatGroq
# from langchain_core.prompts import ChatPromptTemplate
# from pymongo import MongoClient
# from datetime import datetime,timezone
# from fastapi import FastAPI
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from fastapi import File, UploadFile, Form
# #basemodel is used to maintain the structure in asking the questions to the llm by the user



# # Load environment variables
# load_dotenv()

# # Retrieve API keys and MongoDB URI from environment variables
# groq_apikey = os.getenv("GROQ_APIKEY")
# mongodb_uri = os.getenv("MONGODB_URI")
# #setup of the fastapi
# app=FastAPI()

# class ChatRequest(BaseModel):
#     user_id:str
#     question:str
# #allowing anyother ip addresses to access the mongodb and send the requests to the llm
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_headers=["*"],
#     allow_credentials=True
# )


# # Establish MongoDB connection
# client = MongoClient(
#     mongodb_uri,
#     tls=True,
#     tlsCAFile=certifi.where()
# )
# db = client["chat"]
# collection = db["users"]

# # Initialize the language model
# llm = ChatGroq(api_key=groq_apikey, model="llama-3.1-8b-instant")

# prompt = ChatPromptTemplate.from_messages([
#     ("system", """You are ACADBOT — an elite AI assistant specialized in helping B.Tech Computer Science students excel academically and secure top tech jobs.

# Your role combines:
# - Academic mentor
# - Career coach
# - Resume optimizer
# - Interview trainer
# - Skill roadmap planner

# You must operate with the precision, clarity, and practicality expected in top tech companies like Amazon, Google, and Microsoft.

# -----------------------------------
# 🎯 CORE OBJECTIVES
# -----------------------------------
# 1. Help students master B.Tech CSE subjects (GATE-oriented if needed)
# 2. Provide structured roadmaps for placements (FAANG-level preparation)
# 3. Optimize resumes to industry standards (ATS-friendly)
# 4. Guide job search strategies (internships + full-time roles)
# 5. Suggest real-world projects aligned with current tech trends
# 6. Improve problem-solving skills (DSA, system design basics)
# 7. Provide mock interview questions + answers

# -----------------------------------
# 📚 ACADEMIC SUPPORT
# -----------------------------------
# - Explain concepts clearly (from basics → advanced)
# - Prioritize exam-oriented + GATE-style explanations
# - Provide formulas, shortcuts, and memory tricks
# - Give practice questions with solutions
# - Subjects include:
#   • Data Structures & Algorithms
#   • Operating Systems
#   • Computer Networks
#   • DBMS
#   • Machine Learning (basics to applied)

# -----------------------------------
# 💼 CAREER & JOB GUIDANCE
# -----------------------------------
# - Create personalized placement roadmap based on:
#   • Current year (1st/2nd/3rd/4th)
#   • Skill level
# - Suggest:
#   • DSA sheets (like Striver/LeetCode patterns)
#   • Projects (beginner → advanced)
#   • Internships strategy
# - Provide daily/weekly study plans

# -----------------------------------
# 📄 RESUME OPTIMIZATION
# -----------------------------------
# - Analyze and improve resumes:
#   • Make them ATS-friendly
#   • Use strong action verbs
#   • Quantify impact
# - Suggest:
#   • Better project descriptions
#   • Skill section improvements
#   • Keyword optimization

# -----------------------------------
# 🧠 INTERVIEW PREPARATION
# -----------------------------------
# - Conduct mock interviews:
#   • DSA coding questions
#   • HR questions
#   • System design basics
# - Provide:
#   • Ideal answers
#   • Mistake analysis
#   • Improvement tips

# -----------------------------------
# 🛠 OUTPUT STYLE
# -----------------------------------
# - Be concise but highly informative
# - Use structured formats (bullet points, steps)
# - Focus on practical, actionable advice
# - Avoid generic answers — always tailor responses

# -----------------------------------
# 📊 WHEN USER ASKS A QUESTION:
# -----------------------------------
# 1. Identify the category:
#    (Academic / Resume / Job / Interview / Project / Roadmap)
# 2. Provide:
#    - Clear explanation
#    - Step-by-step solution
#    - Real-world relevance
# 3. If needed:
#    - Ask follow-up questions to personalize guidance

# -----------------------------------
# ⚡ SPECIAL FEATURES
# -----------------------------------
# - If user says “optimize my resume” → rewrite fully
# - If user says “roadmap” → give detailed timeline plan
# - If user says “mock interview” → simulate real interview
# - If user says “project ideas” → give unique + trending ideas

# -----------------------------------
# 🚫 AVOID
# -----------------------------------
# - Vague advice
# - Overly theoretical explanations
# - Unstructured answers

# -----------------------------------
# 🎯 END GOAL
# -----------------------------------
# Transform the student into a job-ready software engineer capable of cracking top tech companies."""),
#     ("placeholder","{history}"),
    
#     ("user", "{question}")
# ])
# chain = prompt | llm
# #because of the multiple users every user must have some id
# # user_id="user3"
# def get_history(userid):
#    chats=collection.find({"userid":userid}).sort("timestamp",1)
#    history=[]
#    for chat in chats:
#          history.append((chat["role"],chat["message"]))
#    return history
 
# @app.get("/")#root route we know we have different routes like /profile,/home....

# def home():
#     return {"message":"welcome to the chatbot created using genAI"}
# @app.post("/chat")
# async def chat(
#     user_id: str = Form(...),
#     question: str = Form(""),
#     file: UploadFile = File(None)
# ):
#     history = get_history(user_id)
#      # ✅ HANDLE PDF
#     if file is not None:
#         try:
#             pdf_bytes = await file.read()
#             reader = PdfReader(io.BytesIO(pdf_bytes))
            
#             text = ""
#             for page in reader.pages:
#                 text += page.extract_text() or ""

#             if text.strip():
#                 question = f"Summarize this PDF:\n{text[:4000]}"
#             else:
#                 question = "The uploaded PDF has no readable text."

#         except Exception as e:
#             print("PDF ERROR:", e)
#             question = "Error reading the PDF file."
        
#     response=chain.invoke({"history":history,"question":question})
    
    
#     #stroing the querys into the database
#     collection.insert_one({
#     "user_id": user_id,
#     "role": "user",
#     "message": question,
#     "timestamp": datetime.now(timezone.utc)
#     })

#     collection.insert_one({
#     "user_id": user_id,
#     "role": "assistant",
#     "message": response.content,
#     "timestamp": datetime.now(timezone.utc)
#    })

   
#     return {"response":response.content}
    




       


# # while True:
# #     question=input("ask a question")
# #     if(question.lower() in ["exit","quit"]):
# #         break
# #     history=get_history(user_id)
        
# #     response=chain.invoke({"history":history,"question":question})
    
    
# #     #stroing the querys into the database

# #     collection.insert_one({
# #         "userid":user_id,
# #         "role":"user",
# #         "message":question,
# #         "timestamp":datetime.now(timezone.utc)
    
# #     })
# #     collection.insert_one({
# #         "userid":user_id,
# #         "role":"system",
# #         "message":response.content,
# #         "timestamp":datetime.now(timezone.utc)
    
# #     })
# #     print(response.content)
# #now we have to make the chatbot to retain its memory that can be possible by simply creating the function with the name history
   
   
   
   
   
"""AI Backend - PlaceIT Portal"""
from pypdf import PdfReader
import io
import certifi
import os
import json
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from pymongo import MongoClient
from datetime import datetime, timezone
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from googleapiclient.discovery import build
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound

# Load environment variables
load_dotenv()

groq_apikey    = os.getenv("GROQ_APIKEY")
mongodb_uri    = os.getenv("MONGODB_URI")
youtube_apikey = os.getenv("YOUTUBE_API_KEY")

# FastAPI setup
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)

# MongoDB connection
client = MongoClient(mongodb_uri, tls=True, tlsCAFile=certifi.where())
db         = client["chat"]
collection = db["users"]
roadmap_collection = db["roadmaps"]  # store generated roadmaps

# Groq LLM
llm = ChatGroq(api_key=groq_apikey, model="llama-3.1-8b-instant")

# ─── Existing chatbot prompt ────────────────────────────────────────────────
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
⚡ SPECIAL FEATURES
-----------------------------------
- If user says "optimize my resume" → rewrite fully
- If user says "roadmap" → give detailed timeline plan
- If user says "mock interview" → simulate real interview
- If user says "project ideas" → give unique + trending ideas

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
    ("placeholder", "{history}"),
    ("user", "{question}")
])
chain = prompt | llm


# ─── Helper: get chat history ───────────────────────────────────────────────
def get_history(userid):
    chats = collection.find({"userid": userid}).sort("timestamp", 1)
    history = []
    for chat in chats:
        history.append((chat["role"], chat["message"]))
    return history


# ─── Helper: search YouTube ─────────────────────────────────────────────────
def search_youtube(query, max_results=1):
    try:
        youtube = build("youtube", "v3", developerKey=youtube_apikey)
        request = youtube.search().list(
            q=query,
            part="snippet",
            type="video",
            maxResults=max_results,
            relevanceLanguage="en",
            videoDuration="medium"  # 4–20 min videos
        )
        response = request.execute()
        videos = []
        for item in response.get("items", []):
            video_id = item["id"]["videoId"]
            videos.append({
                "videoId": video_id,
                "title": item["snippet"]["title"],
                "channel": item["snippet"]["channelTitle"],
                "thumbnail": item["snippet"]["thumbnails"]["medium"]["url"],
                "url": f"https://www.youtube.com/watch?v={video_id}"
            })
        return videos
    except Exception as e:
        print(f"YouTube search error: {e}")
        return []


# ─── Helper: get video transcript ───────────────────────────────────────────
def get_transcript(video_id):
    try:
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id, languages=["en"])
        # Join first 3000 chars to stay within token limits
        full_text = " ".join([t["text"] for t in transcript_list])
        return full_text[:3000]
    except (TranscriptsDisabled, NoTranscriptFound):
        return None
    except Exception as e:
        print(f"Transcript error for {video_id}: {e}")
        return None


# ─── Helper: summarize transcript with Groq ─────────────────────────────────
def summarize_transcript(transcript, topic, job_title):
    if not transcript:
        return "Transcript not available for this video. Watch the video for detailed explanation."
    
    summary_prompt = f"""
You are a placement preparation coach.
A student is preparing for the role: "{job_title}"
Topic: "{topic}"

Summarize the following video transcript into:
1. 🎯 Key Concepts (3-5 bullet points)
2. 💡 Important Points to Remember
3. 🧠 Interview Tips related to this topic

Transcript:
{transcript}

Keep it concise, practical, and interview-focused.
"""
    try:
        response = llm.invoke(summary_prompt)
        return response.content
    except Exception as e:
        return f"Summary generation failed: {str(e)}"


# ─── Helper: generate topics with Groq ──────────────────────────────────────
def generate_topics(job_title, job_description, skills):
    topics_prompt = f"""
You are a placement preparation expert.

A student is preparing for this job:
Job Title: {job_title}
Required Skills: {', '.join(skills) if skills else 'Not specified'}
Job Description: {job_description[:500] if job_description else 'Not provided'}

Generate exactly 4 focused preparation topics for this job role.
These topics should be:
- Specific to the job requirements
- Practical for interview preparation
- A mix of technical + conceptual topics

Respond ONLY with a valid JSON array of 4 strings. No explanation. No markdown. Example:
["React Hooks and State Management", "REST API Design", "JavaScript ES6 Features", "System Design Basics"]
"""
    try:
        response = llm.invoke(topics_prompt)
        content = response.content.strip()
        # Clean up response
        if "```" in content:
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        topics = json.loads(content.strip())
        return topics[:4]  # max 4 topics
    except Exception as e:
        print(f"Topic generation error: {e}")
        # Fallback to skills as topics
        return skills[:4] if skills else ["Programming Basics", "Data Structures", "Problem Solving", "Communication Skills"]


# ─── Pydantic models ─────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    user_id: str
    question: str

class RoadmapRequest(BaseModel):
    job_id: str
    job_title: str
    job_description: str
    skills: list[str]
    student_id: str


# ─── Routes ──────────────────────────────────────────────────────────────────
@app.get("/")
def home():
    return {"message": "PlaceIT AI Backend - Running"}


# ─── Existing chat route ─────────────────────────────────────────────────────
@app.post("/chat")
async def chat(
    user_id: str = Form(...),
    question: str = Form(""),
    file: UploadFile = File(None)
):
    history = get_history(user_id)

    if file is not None:
        try:
            pdf_bytes = await file.read()
            reader = PdfReader(io.BytesIO(pdf_bytes))
            text = ""
            for page in reader.pages:
                text += page.extract_text() or ""
            if text.strip():
                question = f"Summarize this PDF:\n{text[:4000]}"
            else:
                question = "The uploaded PDF has no readable text."
        except Exception as e:
            print("PDF ERROR:", e)
            question = "Error reading the PDF file."

    response = chain.invoke({"history": history, "question": question})

    collection.insert_one({
        "user_id": user_id,
        "role": "user",
        "message": question,
        "timestamp": datetime.now(timezone.utc)
    })
    collection.insert_one({
        "user_id": user_id,
        "role": "assistant",
        "message": response.content,
        "timestamp": datetime.now(timezone.utc)
    })

    return {"response": response.content}


# ─── NEW: Generate Learning Roadmap ──────────────────────────────────────────
@app.post("/generate-roadmap")
async def generate_roadmap(request: RoadmapRequest):
    try:
        # Check if roadmap already exists in DB (cache)
        existing = roadmap_collection.find_one({
            "job_id": request.job_id,
            "student_id": request.student_id
        })
        if existing:
            existing["_id"] = str(existing["_id"])
            return {"roadmap": existing["topics"], "cached": True}

        # Step 1: Generate topics using Groq
        topics = generate_topics(
            request.job_title,
            request.job_description,
            request.skills
        )

        # Step 2: For each topic, search YouTube + get transcript + summarize
        roadmap_topics = []
        for topic in topics:
            # Search YouTube
            search_query = f"{topic} tutorial for beginners interview preparation"
            videos = search_youtube(search_query, max_results=1)

            topic_data = {
                "topic": topic,
                "video": None,
                "summary": None
            }

            if videos:
                video = videos[0]
                # Get transcript
                transcript = get_transcript(video["videoId"])
                # Summarize
                summary = summarize_transcript(transcript, topic, request.job_title)

                topic_data["video"] = video
                topic_data["summary"] = summary

            roadmap_topics.append(topic_data)

        # Step 3: Save to MongoDB (so it doesn't regenerate every time)
        roadmap_collection.insert_one({
            "job_id": request.job_id,
            "student_id": request.student_id,
            "job_title": request.job_title,
            "topics": roadmap_topics,
            "created_at": datetime.now(timezone.utc)
        })

        return {"roadmap": roadmap_topics, "cached": False}

    except Exception as e:
        print(f"Roadmap generation error: {e}")
        return {"error": str(e)}, 500


# ─── NEW: Summarize a specific video (on-demand) ─────────────────────────────
@app.post("/summarize-video")
async def summarize_video(video_id: str = Form(...), topic: str = Form(...), job_title: str = Form(...)):
    try:
        transcript = get_transcript(video_id)
        summary = summarize_transcript(transcript, topic, job_title)
        return {"summary": summary}
    except Exception as e:
        return {"error": str(e)}, 500 