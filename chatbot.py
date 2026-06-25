#!/usr/bin/env python3
"""
Paul Mwendwa Portfolio — Python AI Chatbot
Stack: Python 3 · Flask · NLP (keyword intent classification)
Run:   pip install flask flask-cors && python chatbot.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import re, json, datetime

app = Flask(__name__)
CORS(app)

# ── Knowledge Base ───────────────────────────────────────────
KB = {
    "greet": {
        "patterns": [r"\b(hi|hello|hey|howdy|good (morning|afternoon|evening))\b"],
        "reply": "Hi! I am Paul Mwendwa\'s AI assistant. Ask me about his projects, skills, or experience!"
    },
    "projects": {
        "patterns": [r"\b(project|built|made|created|developed|portfolio|work)\b"],
        "reply": ("Paul has built 4 key projects:\n"
                  "1. AI Chatbot (Python, NLP, Flask)\n"
                  "2. Student Management System (MySQL, Node.js, PHP)\n"
                  "3. Enterprise Network (Cisco Packet Tracer, OSPF, VLANs)\n"
                  "4. GitHub Portfolio (github.com/mwendwapaul)")
    },
    "skills": {
        "patterns": [r"\b(skill|technology|language|tech stack|expert|proficient|know)\b"],
        "reply": ("Paul\'s skills include:\n"
                  "- Languages: Python, JavaScript, PHP, HTML/CSS, SQL\n"
                  "- Backend: Node.js, Express, Flask\n"
                  "- Database: MySQL, SQL schema design\n"
                  "- Networking: Cisco, OSPF, VLANs, ACLs, TCP/IP\n"
                  "- Tools: Git, Linux, VS Code, Cisco Packet Tracer")
    },
    "network": {
        "patterns": [r"\b(network|cisco|router|switch|vlan|ospf|firewall|acl|packet tracer|infrastructure)\b"],
        "reply": ("Paul designed a secure enterprise network with:\n"
                  "- Cisco ASA Firewall (ACLs, NAT, Stateful inspection)\n"
                  "- 2 OSPF Routers (Area 0, inter-VLAN routing)\n"
                  "- 4 L2 Switches (802.1q, STP, port security)\n"
                  "- VLAN 10 and VLAN 20 segmentation\n"
                  "Simulated in Cisco Packet Tracer.")
    },
    "database": {
        "patterns": [r"\b(database|mysql|sql|student|crud|schema|table|query)\b"],
        "reply": ("The Student Management System uses MySQL with tables:\n"
                  "- students (CRUD: id, name, email, course, GPA, status)\n"
                  "- courses (code, name, credits, department)\n"
                  "- enrollments (junction table)\n"
                  "- chat_logs (AI conversation history)\n"
                  "- contact_messages (portfolio contact form)")
    },
    "ai": {
        "patterns": [r"\b(ai|artificial intelligence|machine learning|ml|nlp|chatbot|neural|bot)\b"],
        "reply": ("Paul\'s AI Chatbot uses NLP with:\n"
                  "- Keyword intent classification (pattern matching)\n"
                  "- Regex-based tokenisation\n"
                  "- Session-based conversation memory\n"
                  "- Flask REST API backend\n"
                  "- Conversation logging to MySQL")
    },
    "github": {
        "patterns": [r"\b(github|git|repo|repository|code|open source|commit)\b"],
        "reply": "Paul\'s GitHub: github.com/mwendwapaul — all projects with clean commit history and READMEs."
    },
    "hire": {
        "patterns": [r"\b(hire|job|internship|freelance|available|collaborate|opportunity|employ)\b"],
        "reply": "Paul is open to internships, collaborations, and full-time roles in software engineering, AI, and networking. Use the contact form on his portfolio to reach him."
    },
    "contact": {
        "patterns": [r"\b(contact|reach|email|message|talk)\b"],
        "reply": "Visit github.com/mwendwapaul or use the contact form on Paul\'s portfolio website."
    },
}

FALLBACKS = [
    "Great question! Paul\'s portfolio covers AI, databases, and networking. Ask me anything specific!",
    "Try asking: \'What projects has Paul built?\' or \'What are his skills?\'",
    "I can answer about Paul\'s chatbot, student system, network design, or GitHub.",
]
fb_idx = [0]

def classify(text: str):
    t = text.lower()
    best, best_len = None, 0
    for intent, data in KB.items():
        for pattern in data["patterns"]:
            match = re.search(pattern, t)
            if match and len(match.group()) > best_len:
                best_len = len(match.group())
                best = intent
    return best

# In-memory session store (use Redis in production)
sessions: dict = {}

@app.route("/api/chat", methods=["POST"])
def chat():
    body = request.get_json(force=True)
    message    = (body.get("message") or "").strip()
    session_id = body.get("session_id") or "default"

    if not message:
        return jsonify({"success": False, "error": "message is required"}), 400

    if session_id not in sessions:
        sessions[session_id] = []
    sessions[session_id].append({"role": "user", "text": message, "ts": str(datetime.datetime.now())})

    intent = classify(message)
    reply  = KB[intent]["reply"] if intent else FALLBACKS[fb_idx[0] % len(FALLBACKS)]
    if not intent:
        fb_idx[0] += 1

    sessions[session_id].append({"role": "bot", "text": reply, "intent": intent, "ts": str(datetime.datetime.now())})

    return jsonify({
        "success": True,
        "reply":   reply,
        "intent":  intent or "unknown",
        "history_length": len(sessions[session_id])
    })

@app.route("/api/chat/history/<session_id>", methods=["GET"])
def history(session_id):
    return jsonify({"success": True, "data": sessions.get(session_id, [])})

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "Paul Mwendwa Chatbot API", "timestamp": str(datetime.datetime.now())})

if __name__ == "__main__":
    print("Paul Mwendwa Chatbot API running on http://localhost:5000")
    app.run(debug=True, port=5000)
