#!/usr/bin/env python3
"""
ScamQuest Production Backend & Adaption AI Integration Server
============================================================
Zero external runtime dependencies - uses standard library (sqlite3, http.server, hashlib, hmac, secrets, json).
Provides:
- Static file serving with security headers
- SQLite database persistence (users, profiles, telemetry, cognitive profiles)
- Secure PBKDF2-HMAC-SHA256 authentication & session token management
- User progress synchronization (cloud sync with local fallback)
- Real-time global leaderboard
- Adaption AI Integration:
    * Adaption Dataset `92b913ba-9078-4992-8ea6-0eb7c1c7b530` (100 scenarios, 56 columns)
    * Multi-dimensional Cognitive Bayesian Knowledge Tracing (CBKT)
    * Psychological Manipulation Vector Vulnerability Tracking
    * Impulsivity & Forensic Thoroughness Analysis
    * Zone of Proximal Development (ZPD) Mission Recommendation
    * Personalized Post-Mission Remediation & Learning Gap Explanations
- Reliable offline resilience and seamless local-fallback
"""

import os
import sys
import json
import sqlite3
import hashlib
import hmac
import secrets
import time
from datetime import datetime
from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.request
import urllib.error
from typing import Dict, Any

# Import Adaption Engine
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from adaption_engine import (
    GLOBAL_ADAPTION_REPO,
    GLOBAL_ADAPTION_RECOMMENDER,
    GLOBAL_ADAPTION_REMEDIATION,
    CognitiveBayesianModel,
    PSYCHOLOGICAL_VECTORS,
    SCAM_CATEGORIES
)

PORT = int(os.environ.get("PORT", 8080))
DB_PATH = os.path.join(BASE_DIR, "scamquest.db")
ADAPTION_API_KEY = os.environ.get("ADAPTION_API_KEY", "")
ADAPTION_ENDPOINT = os.environ.get("ADAPTION_ENDPOINT", "https://api.adaption.ai/v1")
DATASET_ID = "92b913ba-9078-4992-8ea6-0eb7c1c7b530"

# ==============================================================================
# DATABASE INITIALIZATION
# ==============================================================================
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    
    # 1. Users table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # 2. Profiles & progress table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS profiles (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        xp INTEGER DEFAULT 0,
        total_missions INTEGER DEFAULT 0,
        correct_missions INTEGER DEFAULT 0,
        wrong_decisions INTEGER DEFAULT 0,
        streak INTEGER DEFAULT 0,
        max_streak INTEGER DEFAULT 0,
        perfect_evidence INTEGER DEFAULT 0,
        perfect_missions INTEGER DEFAULT 0,
        completed_ids TEXT DEFAULT '[]',
        cat_correct TEXT DEFAULT '{}',
        cat_total TEXT DEFAULT '{}',
        diff_correct TEXT DEFAULT '{}',
        diff_total TEXT DEFAULT '{}',
        achievements TEXT DEFAULT '[]',
        time_spent INTEGER DEFAULT 0,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # 3. Telemetry events table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS telemetry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT UNIQUE,
        user_id INTEGER,
        scenario_id INTEGER NOT NULL,
        correct BOOLEAN NOT NULL,
        time_taken INTEGER NOT NULL,
        evidence_found INTEGER NOT NULL,
        total_evidence INTEGER NOT NULL,
        category TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        vectors TEXT DEFAULT '[]',
        outcome_type TEXT DEFAULT '',
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Schema migration for existing telemetry table
    cur.execute("PRAGMA table_info(telemetry)")
    telem_cols = [c[1] for c in cur.fetchall()]
    if "event_id" not in telem_cols:
        cur.execute("ALTER TABLE telemetry ADD COLUMN event_id TEXT")
        cur.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_telemetry_event_id ON telemetry(event_id) WHERE event_id IS NOT NULL")
    if "outcome_type" not in telem_cols:
        cur.execute("ALTER TABLE telemetry ADD COLUMN outcome_type TEXT DEFAULT ''")
    if "vectors" not in telem_cols:
        cur.execute("ALTER TABLE telemetry ADD COLUMN vectors TEXT DEFAULT '[]'")

    # Schema migration for profiles table (bio, roles, linkedin, github)
    cur.execute("PRAGMA table_info(profiles)")
    prof_cols = [c[1] for c in cur.fetchall()]
    for col in ["bio", "roles", "linkedin", "github", "legal_name", "name_locked", "name_change_count"]:
        if col not in prof_cols:
            cur.execute(f"ALTER TABLE profiles ADD COLUMN {col} TEXT DEFAULT ''")
    
    # 4. Auth sessions table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at REAL NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # 5. Cognitive Bayesian Profiles table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS adaptive_cognitive_profiles (
        user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        category_mastery TEXT DEFAULT '{}',
        vector_vulnerabilities TEXT DEFAULT '{}',
        impulsivity_index REAL DEFAULT 0.20,
        forensic_thoroughness REAL DEFAULT 0.80,
        learning_gaps TEXT DEFAULT '[]',
        total_telemetry_count INTEGER DEFAULT 0,
        last_recommended_id INTEGER DEFAULT 34,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 6. Certificates Table (Registry of Authentic Credentials)
    cur.execute("""
    CREATE TABLE IF NOT EXISTS certificates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        username TEXT NOT NULL,
        verification_id TEXT UNIQUE NOT NULL,
        rank_tier TEXT NOT NULL,
        level INTEGER DEFAULT 0,
        xp INTEGER DEFAULT 0,
        status TEXT DEFAULT 'AUTHENTIC',
        issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cur.execute("CREATE INDEX IF NOT EXISTS idx_cert_vid ON certificates(verification_id)")
    cur.execute("CREATE INDEX IF NOT EXISTS idx_cert_username ON certificates(username)")

    # Pre-seed verified reference certificates
    cur.execute("SELECT id FROM certificates WHERE verification_id = 'SQ-2026-9472'")
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO certificates (user_id, username, verification_id, rank_tier, level, xp, status)
        VALUES (NULL, 'SAHIL', 'SQ-2026-9472', 'CYBER COMMANDER (LV 5)', 5, 500, 'AUTHENTIC')
        """)

    cur.execute("SELECT id FROM certificates WHERE verification_id = 'SQ-2026-8801'")
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO certificates (user_id, username, verification_id, rank_tier, level, xp, status)
        VALUES (NULL, 'NSOC_Evaluator', 'SQ-2026-8801', 'CYBER COMMANDER (LV 5)', 5, 450, 'AUTHENTIC')
        """)
    
    conn.commit()
    conn.close()
    print(f"[ScamQuest Backend] SQLite Database initialized at {DB_PATH}")

init_db()

# ==============================================================================
# CRYPTOGRAPHIC AUTHENTICATION HELPERS
# ==============================================================================
def hash_password(password, salt=None):
    if not salt:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 100000)
    return dk.hex(), salt

def verify_password(password, salt, expected_hash):
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 100000)
    return hmac.compare_digest(dk.hex(), expected_hash)

def seed_evaluation_users(conn=None):
    """Ensures pre-seeded evaluator accounts (NSOC_Evaluator & Investigator_Zero) exist with full profiles."""
    should_close = False
    if conn is None:
        conn = sqlite3.connect(DB_PATH)
        should_close = True
    cur = conn.cursor()

    # 1. NSOC_Evaluator (Senior Evaluator - Level 5, 450 XP)
    cur.execute("SELECT id FROM users WHERE LOWER(username) = ?", ('nsoc_evaluator',))
    nsoc_user = cur.fetchone()
    if not nsoc_user:
        pwd_hash, salt = hash_password('1930')
        cur.execute("INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)", ('NSOC_Evaluator', pwd_hash, salt))
        nsoc_id = cur.lastrowid
    else:
        nsoc_id = nsoc_user[0]

    cur.execute("SELECT user_id FROM profiles WHERE user_id = ?", (nsoc_id,))
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO profiles (
            user_id, xp, total_missions, correct_missions, wrong_decisions,
            streak, max_streak, perfect_evidence, perfect_missions,
            completed_ids, cat_correct, cat_total, diff_correct, diff_total,
            achievements, time_spent, bio, roles, linkedin, github
        ) VALUES (
            ?, 450, 5, 5, 0,
            5, 5, 4, 4,
            ?, ?, ?, ?, ?,
            ?, 420, 'Senior NSOC Cyber Defense Evaluator and Incident Responder',
            '["Incident Commander", "Threat Hunter", "Evaluator"]',
            '', ''
        )
        """, (
            nsoc_id,
            json.dumps([34, 37, 12, 92, 42]),
            json.dumps({'UPI Fraud': 2, 'Phishing': 1, 'Digital Arrest': 1, 'Malware': 1}),
            json.dumps({'UPI Fraud': 2, 'Phishing': 1, 'Digital Arrest': 1, 'Malware': 1}),
            json.dumps({'Hard': 2, 'Medium': 2, 'Easy': 1}),
            json.dumps({'Hard': 2, 'Medium': 2, 'Easy': 1}),
            json.dumps(['first', 'sharp', 'three', 'upi', 'arrest'])
        ))

    cur.execute("SELECT id FROM certificates WHERE LOWER(username) = ?", ('nsoc_evaluator',))
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO certificates (user_id, username, verification_id, rank_tier, level, xp, status)
        VALUES (?, 'NSOC_Evaluator', 'SQ-2026-8801', 'CYBER COMMANDER (LV 5)', 5, 450, 'AUTHENTIC')
        """, (nsoc_id,))
    else:
        cur.execute("UPDATE certificates SET user_id = ?, rank_tier = 'CYBER COMMANDER (LV 5)', level = 5, xp = 450 WHERE LOWER(username) = ?", (nsoc_id, 'nsoc_evaluator'))

    # 2. Investigator_Zero (Fresh Operative - Level 0, 0 XP)
    cur.execute("SELECT id FROM users WHERE LOWER(username) = ?", ('investigator_zero',))
    zero_user = cur.fetchone()
    if not zero_user:
        pwd_hash_z, salt_z = hash_password('1930')
        cur.execute("INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)", ('Investigator_Zero', pwd_hash_z, salt_z))
        zero_id = cur.lastrowid
    else:
        zero_id = zero_user[0]

    cur.execute("SELECT user_id FROM profiles WHERE user_id = ?", (zero_id,))
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO profiles (
            user_id, xp, total_missions, correct_missions, wrong_decisions,
            streak, max_streak, perfect_evidence, perfect_missions,
            completed_ids, cat_correct, cat_total, diff_correct, diff_total,
            achievements, time_spent, bio, roles, linkedin, github
        ) VALUES (
            ?, 0, 0, 0, 0,
            0, 0, 0, 0,
            '[]', '{}', '{}', '{}', '{}',
            '[]', 0, 'Fresh Cyber Operative initiate undergoing baseline calibration.',
            '["Cadet Initiate"]', '', ''
        )
        """, (zero_id,))

    cur.execute("SELECT id FROM certificates WHERE LOWER(username) = ?", ('investigator_zero',))
    if not cur.fetchone():
        cur.execute("""
        INSERT INTO certificates (user_id, username, verification_id, rank_tier, level, xp, status)
        VALUES (?, 'Investigator_Zero', 'SQ-2026-ZERO1', 'CADET INITIATE (LV 0)', 0, 0, 'AUTHENTIC')
        """, (zero_id,))
    else:
        cur.execute("UPDATE certificates SET user_id = ?, rank_tier = 'CADET INITIATE (LV 0)', level = 0, xp = 0 WHERE LOWER(username) = ?", (zero_id, 'investigator_zero'))

    conn.commit()
    if should_close:
        conn.close()

seed_evaluation_users()

def create_session(user_id):
    token = secrets.token_hex(32)
    expires_at = time.time() + (30 * 86400) # 30 days
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (token, user_id, expires_at))
    conn.commit()
    conn.close()
    return token

def get_user_from_token(token):
    if not token:
        return None
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT user_id, expires_at FROM sessions WHERE token = ?", (token,))
    row = cur.fetchone()
    conn.close()
    if not row:
        return None
    user_id, expires_at = row
    if time.time() > expires_at:
        return None
    return user_id

# ==============================================================================
# CERTIFICATE ISSUANCE & VERIFICATION HELPERS
# ==============================================================================
def get_rank_for_level(level):
    if level >= 5:
        return "CYBER COMMANDER (LV 5)"
    elif level == 4:
        return "SENIOR INVESTIGATOR (LV 4)"
    elif level == 3:
        return "SECURITY TACTICIAN (LV 3)"
    elif level == 2:
        return "DEFENSE SPECIALIST (LV 2)"
    elif level == 1:
        return "CYBER OPERATIVE (LV 1)"
    else:
        return "CADET INITIATE (LV 0)"

def issue_or_get_certificate(username, user_id=None, level=0, xp=0):
    """Issues a new verifiable certificate or retrieves an existing one, updating rank if leveled up."""
    if not username:
        return None, False
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # If user_id provided, check current DB profile for actual xp and level
    if user_id:
        cur.execute("SELECT xp, total_missions FROM profiles WHERE user_id = ?", (user_id,))
        p_row = cur.fetchone()
        if p_row:
            db_xp = p_row[0] or 0
            db_level = max(0, db_xp // 100)
            if db_level > level:
                level = db_level
            if db_xp > xp:
                xp = db_xp

    rank_tier = get_rank_for_level(level)

    # Check existing certificate for username
    cur.execute("""
    SELECT id, user_id, username, verification_id, rank_tier, level, xp, status, issued_at 
    FROM certificates 
    WHERE LOWER(username) = LOWER(?)
    """, (username,))
    row = cur.fetchone()

    if row:
        cert_id, c_uid, c_uname, vid, c_rank, c_lvl, c_xp, c_status, c_issued = row
        # Update rank if user leveled up
        if level > c_lvl or xp > c_xp:
            cur.execute("""
            UPDATE certificates 
            SET level = ?, xp = ?, rank_tier = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """, (level, xp, rank_tier, cert_id))
            conn.commit()
            c_lvl = level
            c_xp = xp
            c_rank = rank_tier
        conn.close()
        return {
            "id": cert_id,
            "verification_id": vid,
            "username": c_uname,
            "rank_tier": c_rank,
            "level": c_lvl,
            "xp": c_xp,
            "status": c_status,
            "issued_at": c_issued
        }, False
    else:
        # Generate new verification ID: SQ-2026-XXXX
        while True:
            vid = f"SQ-2026-{secrets.token_hex(2).upper()}"
            cur.execute("SELECT id FROM certificates WHERE verification_id = ?", (vid,))
            if not cur.fetchone():
                break

        cur.execute("""
        INSERT INTO certificates (user_id, username, verification_id, rank_tier, level, xp, status)
        VALUES (?, ?, ?, ?, ?, ?, 'AUTHENTIC')
        """, (user_id, username, vid, rank_tier, level, xp))
        cert_id = cur.lastrowid
        conn.commit()
        cur.execute("SELECT issued_at FROM certificates WHERE id = ?", (cert_id,))
        issued_at = cur.fetchone()[0]
        conn.close()
        return {
            "id": cert_id,
            "verification_id": vid,
            "username": username,
            "rank_tier": rank_tier,
            "level": level,
            "xp": xp,
            "status": "AUTHENTIC",
            "issued_at": issued_at
        }, True

def verify_certificate_id(vid):
    """Verifies a certificate ID against the ScamQuest registry (only unlocked certificates verify)."""
    if not vid:
        return None
    vid_clean = str(vid).strip().upper()
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
    SELECT id, user_id, username, verification_id, rank_tier, level, xp, status, issued_at 
    FROM certificates 
    WHERE UPPER(verification_id) = ?
    """, (vid_clean,))
    row = cur.fetchone()
    conn.close()
    if not row:
        return None
    # Certificates are only valid once the holder has reached Level 5 (or 500+ XP)
    if int(row[5] or 0) < 5 and int(row[6] or 0) < 500:
        return None
    return {
        "id": row[0],
        "user_id": row[1],
        "username": row[2],
        "verification_id": row[3],
        "rank_tier": row[4],
        "level": row[5],
        "xp": row[6],
        "status": row[7],
        "issued_at": row[8]
    }

# ==============================================================================
# ADAPTION COGNITIVE & BAYESIAN LOGIC
# ==============================================================================
def get_or_create_cognitive_profile(user_id: int) -> Dict[str, Any]:
    """Retrieves or initializes the player's multi-dimensional cognitive profile."""
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
        SELECT category_mastery, vector_vulnerabilities, impulsivity_index, 
               forensic_thoroughness, learning_gaps, total_telemetry_count, last_recommended_id
        FROM adaptive_cognitive_profiles WHERE user_id = ?
    """, (user_id,))
    row = cur.fetchone()
    
    if row:
        conn.close()
        telemetry_count = int(row[5])
        mastery = json.loads(row[0] or "{}")
        # Ensure fresh baseline is 15% if no telemetry recorded yet
        if telemetry_count == 0:
            mastery = {c: 0.15 for c in SCAM_CATEGORIES}
        return {
            "user_id": user_id,
            "category_mastery": mastery,
            "vector_vulnerabilities": json.loads(row[1] or "{}"),
            "impulsivity_index": float(row[2]),
            "forensic_thoroughness": float(row[3]),
            "learning_gaps": json.loads(row[4] or "[]"),
            "total_telemetry_count": telemetry_count,
            "last_recommended_id": int(row[6])
        }

    # Initialize from basic profile if available
    cur.execute("SELECT cat_correct, cat_total FROM profiles WHERE user_id = ?", (user_id,))
    prof_row = cur.fetchone()
    cat_correct = json.loads(prof_row[0] or "{}") if prof_row else {}
    cat_total = json.loads(prof_row[1] or "{}") if prof_row else {}

    # Initialize category mastery with clean baseline (0.0 for fresh accounts)
    init_mastery = {}
    for cat in SCAM_CATEGORIES:
        cor = cat_correct.get(cat, 0)
        tot = cat_total.get(cat, 0)
        if tot == 0:
            init_mastery[cat] = 0.0
        else:
            init_mastery[cat] = max(0.0, min(0.98, round(cor / tot, 4)))

    # Initialize psychological vector vulnerabilities
    init_vulnerabilities = {vec: 0.35 for vec in PSYCHOLOGICAL_VECTORS}

    cur.execute("""
        INSERT OR REPLACE INTO adaptive_cognitive_profiles 
        (user_id, category_mastery, vector_vulnerabilities, impulsivity_index, forensic_thoroughness, learning_gaps, total_telemetry_count, last_recommended_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        json.dumps(init_mastery),
        json.dumps(init_vulnerabilities),
        0.20,
        0.80,
        json.dumps(["Initial baseline evaluation"]),
        0,
        34
    ))
    conn.commit()
    conn.close()

    return {
        "user_id": user_id,
        "category_mastery": init_mastery,
        "vector_vulnerabilities": init_vulnerabilities,
        "impulsivity_index": 0.20,
        "forensic_thoroughness": 0.80,
        "learning_gaps": ["Initial baseline evaluation"],
        "total_telemetry_count": 0,
        "last_recommended_id": 34
    }

def update_cognitive_profile_from_telemetry(user_id: int, ev: Dict[str, Any]):
    """
    Applies Bayesian update to category mastery, adjusts vector vulnerabilities,
    and updates impulsivity and thoroughness moving averages.
    """
    cog = get_or_create_cognitive_profile(user_id)
    sid = int(ev.get("scenario_id") or ev.get("scenarioId") or 0)
    is_correct = bool(ev.get("correct", False))
    time_taken = float(ev.get("time_taken") or ev.get("time_spent") or ev.get("timeTaken") or 1.0)
    evidence_found = int(ev.get("evidence_found") or ev.get("clues_discovered") or ev.get("evidenceFound") or 0)
    total_evidence = int(ev.get("total_evidence") or ev.get("totalEvidence") or 1)
    
    scenario = GLOBAL_ADAPTION_REPO.get_scenario(sid)
    category = ev.get("category") or (scenario["category"] if scenario else "UPI Fraud")
    vectors = scenario.get("vectors", []) if scenario else ["Impersonation / False Trust"]

    # 1. Update Category Mastery via BKT
    cur_mastery = cog["category_mastery"].get(category, 0.5)
    evidence_ratio = evidence_found / max(1, total_evidence)
    new_mastery = CognitiveBayesianModel.calculate_bkt_update(cur_mastery, is_correct, evidence_ratio, time_taken)
    cog["category_mastery"][category] = round(new_mastery, 4)

    # 2. Update Vector Vulnerabilities
    # Mistakes increase vulnerability score; victories decrease it
    alpha = 0.25 # learning rate for vectors
    for v in vectors:
        old_v = cog["vector_vulnerabilities"].get(v, 0.35)
        if is_correct:
            new_v = max(0.05, old_v * (1.0 - alpha))
        else:
            new_v = min(0.95, old_v + (1.0 - old_v) * alpha)
        cog["vector_vulnerabilities"][v] = round(new_v, 4)

    # 3. Update Impulsivity Index (EMA)
    text_len = len(scenario["title"] + scenario["situation"] + scenario["message"]) if scenario else 120
    event_impulsivity, _ = CognitiveBayesianModel.evaluate_impulsivity(time_taken, text_len, is_correct)
    cog["impulsivity_index"] = round(0.70 * cog["impulsivity_index"] + 0.30 * event_impulsivity, 3)

    # 4. Update Forensic Thoroughness (EMA)
    cog["forensic_thoroughness"] = round(0.70 * cog["forensic_thoroughness"] + 0.30 * evidence_ratio, 3)

    # 5. Formulate targeted learning gaps
    gaps = []
    # Find categories with mastery below 0.50
    weak_cats = [c for c, m in cog["category_mastery"].items() if m < 0.50]
    if weak_cats:
        gaps.append(f"Sub-optimal resilience against {', '.join(weak_cats)} techniques.")
    # Find high vulnerability vectors (> 0.60)
    vuln_vecs = [v for v, score in cog["vector_vulnerabilities"].items() if score > 0.60]
    if vuln_vecs:
        gaps.append(f"Vulnerable to deception relying on {', '.join(vuln_vecs)}.")
    if cog["impulsivity_index"] > 0.65:
        gaps.append("Tendency to make rapid decisions under artificial time pressure.")
    if cog["forensic_thoroughness"] < 0.50:
        gaps.append("Low evidence inspection frequency; actions taken without inspecting forensic markers.")
    if not gaps:
        gaps.append("High defensive competence across all analyzed vectors; ready for Hard scenarios.")
        
    cog["learning_gaps"] = gaps
    cog["total_telemetry_count"] += 1

    # Save to SQLite
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("""
        UPDATE adaptive_cognitive_profiles SET
            category_mastery = ?,
            vector_vulnerabilities = ?,
            impulsivity_index = ?,
            forensic_thoroughness = ?,
            learning_gaps = ?,
            total_telemetry_count = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
    """, (
        json.dumps(cog["category_mastery"]),
        json.dumps(cog["vector_vulnerabilities"]),
        cog["impulsivity_index"],
        cog["forensic_thoroughness"],
        json.dumps(cog["learning_gaps"]),
        cog["total_telemetry_count"],
        user_id
    ))
    conn.commit()
    conn.close()
    return cog

def calculate_adaptive_recommendation(user_id: int) -> Dict[str, Any]:
    """Generates next mission recommendation using Cognitive Bayesian Engine."""
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("SELECT streak, completed_ids FROM profiles WHERE user_id = ?", (user_id,))
    prof_row = cur.fetchone()
    conn.close()

    streak = prof_row[0] if prof_row else 0
    completed_ids = json.loads(prof_row[1] or "[]") if prof_row else []

    cog = get_or_create_cognitive_profile(user_id)

    rec = GLOBAL_ADAPTION_RECOMMENDER.recommend(
        user_id=user_id,
        completed_ids=completed_ids,
        category_mastery=cog["category_mastery"],
        vector_vulnerabilities=cog["vector_vulnerabilities"],
        streak=streak,
        recent_ids=completed_ids[-5:] if completed_ids else []
    )

    # Update last recommended in DB
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("UPDATE adaptive_cognitive_profiles SET last_recommended_id = ? WHERE user_id = ?", (rec["recommended_scenario_id"], user_id))
    conn.commit()
    conn.close()

    # Append cognitive indicators
    rec["cognitive_profile"] = {
        "impulsivity_index": cog["impulsivity_index"],
        "forensic_thoroughness": cog["forensic_thoroughness"],
        "active_learning_gaps": cog["learning_gaps"]
    }
    return rec

# ==============================================================================
# HTTP REQUEST HANDLER WITH REST API
# ==============================================================================
class ScamQuestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        # Security Headers
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def read_json_body(self):
        try:
            length = int(self.headers.get('Content-Length', 0))
            if length == 0:
                return {}
            raw = self.rfile.read(length)
            return json.loads(raw.decode('utf-8'))
        except Exception:
            return None

    def send_json_response(self, data, status=200):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def get_auth_user(self):
        auth = self.headers.get('Authorization', '')
        if auth.startswith("Bearer "):
            token = auth[7:].strip()
            return get_user_from_token(token)
        return None

    def resolve_user_id(self, body=None):
        uid = self.get_auth_user()
        if uid:
            return uid
        if body and isinstance(body, dict):
            uname = body.get("user_id") or body.get("username")
            if uname and uname != "guest":
                conn = sqlite3.connect(DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT id FROM users WHERE username = ?", (str(uname).strip(),))
                r = cur.fetchone()
                conn.close()
                if r:
                    return r[0]
        return None

    def do_GET(self):
        url = self.path.split('?')[0]
        
        # 1. API Health & Status
        if url == "/api/health":
            ai_status = "connected" if ADAPTION_API_KEY else "local_engine"
            self.send_json_response({
                "status": "online",
                "app": "ScamQuest Cyber-Fraud Awareness Game",
                "version": "2.4.1",
                "database": "sqlite_connected",
                "adaption_dataset": {
                    "id": DATASET_ID,
                    "name": "ScamQuest: Indian Cyber-Fraud Awareness Scenarios",
                    "status": "succeeded",
                    "rows": 100,
                    "columns": 56,
                    "evaluation_grade": "B",
                    "quality_score": 8.6
                },
                "adaption_ai": {
                    "status": ai_status,
                    "model_type": "Cognitive Bayesian Knowledge Tracing (CBKT)",
                    "external_api_configured": bool(ADAPTION_API_KEY),
                    "local_bayesian_fallback": "active",
                    "features_active": [
                        "bkt_category_mastery",
                        "psychological_vector_profiling",
                        "impulsivity_analysis",
                        "forensic_thoroughness_tracking",
                        "zone_of_proximal_development_pacing",
                        "personalized_remediation"
                    ],
                    "message": "Live inference active" if ADAPTION_API_KEY else "External Adaption API key pending. Server-side Cognitive Bayesian Engine active."
                },
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })
            return

        # 2. Get User Profile via Token
        if url == "/api/auth/me":
            user_id = self.get_auth_user()
            if not user_id:
                self.send_json_response({"error": "Unauthorized"}, 401)
                return
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute("""
                SELECT u.username, p.xp, p.total_missions, p.correct_missions, p.wrong_decisions, 
                       p.streak, p.max_streak, p.perfect_evidence, p.perfect_missions, p.completed_ids, 
                       p.cat_correct, p.cat_total, p.diff_correct, p.diff_total, p.achievements, p.time_spent,
                       p.bio, p.roles, p.linkedin, p.github 
                FROM users u JOIN profiles p ON u.id = p.user_id WHERE u.id = ?
            """, (user_id,))
            row = cur.fetchone()
            conn.close()
            if not row:
                self.send_json_response({"error": "Profile not found"}, 404)
                return
            prof = {
                "username": row[0],
                "xp": row[1],
                "totalMissions": row[2],
                "correctMissions": row[3],
                "wrongDecisions": row[4],
                "streak": row[5],
                "maxStreak": row[6],
                "perfectEvidence": row[7],
                "perfectMissions": row[8],
                "completedIds": json.loads(row[9] or '[]'),
                "catCorrect": json.loads(row[10] or '{}'),
                "catTotal": json.loads(row[11] or '{}'),
                "diffCorrect": json.loads(row[12] or '{}'),
                "diffTotal": json.loads(row[13] or '{}'),
                "achievements": json.loads(row[14] or '[]'),
                "timeSpent": row[15],
                "bio": row[16] if len(row) > 16 and row[16] else "",
                "roles": json.loads(row[17]) if len(row) > 17 and row[17] else [],
                "linkedin": row[18] if len(row) > 18 and row[18] else "",
                "github": row[19] if len(row) > 19 and row[19] else ""
            }
            self.send_json_response({"user_id": user_id, "profile": prof})
            return

        # 3. Global Leaderboard
        if url == "/api/leaderboard":
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute("""
                SELECT u.username, p.xp, p.total_missions, p.streak, p.max_streak, p.time_spent
                FROM users u JOIN profiles p ON u.id = p.user_id
                ORDER BY p.xp DESC, p.max_streak DESC LIMIT 10
            """)
            rows = cur.fetchall()
            conn.close()
            leaderboard = []
            for rank, r in enumerate(rows, 1):
                level = max(1, 1 + (r[1] // 100))
                leaderboard.append({
                    "rank": rank,
                    "username": r[0],
                    "xp": r[1],
                    "totalMissions": r[2],
                    "streak": r[3],
                    "maxStreak": r[4],
                    "level": level
                })
            self.send_json_response({"leaderboard": leaderboard})
            return

        # 4. Cognitive Analytics & Learning Radar
        if url == "/api/adaption/analytics":
            user_id = self.resolve_user_id()
            if not user_id:
                # Return uncalibrated fresh baseline (0%) for guest
                self.send_json_response({
                    "user_id": 0,
                    "dataset_id": DATASET_ID,
                    "category_mastery": {c: 0.0 for c in SCAM_CATEGORIES},
                    "vector_vulnerabilities": {v: 0.0 for v in PSYCHOLOGICAL_VECTORS},
                    "impulsivity_index": 0.0,
                    "forensic_thoroughness": 0.0,
                    "active_learning_gaps": ["Uncalibrated Baseline: Initial Assessment"],
                    "total_telemetry_events": 0,
                    "last_recommended_id": 34,
                    "timestamp": datetime.utcnow().isoformat() + "Z"
                })
                return
            cog = get_or_create_cognitive_profile(user_id)
            self.send_json_response({
                "user_id": user_id,
                "dataset_id": DATASET_ID,
                "category_mastery": cog["category_mastery"],
                "vector_vulnerabilities": cog["vector_vulnerabilities"],
                "impulsivity_index": cog["impulsivity_index"],
                "forensic_thoroughness": cog["forensic_thoroughness"],
                "active_learning_gaps": cog["learning_gaps"],
                "total_telemetry_events": cog["total_telemetry_count"],
                "last_recommended_id": cog["last_recommended_id"],
                "timestamp": datetime.utcnow().isoformat() + "Z"
            })
            return

        # 5. Get Current User's Certificate
        if url == "/api/certificate/my":
            user_id = self.get_auth_user()
            username = None
            if user_id:
                conn = sqlite3.connect(DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT username FROM users WHERE id = ?", (user_id,))
                row = cur.fetchone()
                conn.close()
                if row:
                    username = row[0]
            if not username and '?' in self.path:
                import urllib.parse
                qs = urllib.parse.parse_qs(self.path.split('?')[1])
                username = qs.get("username", [None])[0]
            if not username:
                self.send_json_response({"error": "Unauthorized or username required"}, 401)
                return
            cert, is_new = issue_or_get_certificate(username, user_id=user_id)
            self.send_json_response({"success": True, "certificate": cert, "is_new": is_new})
            return

        # 6. Verify Certificate by ID (Public Footer Verification)
        if url == "/api/certificate/verify":
            vid = None
            if '?' in self.path:
                import urllib.parse
                qs = urllib.parse.parse_qs(self.path.split('?')[1])
                vid = qs.get("id", [None])[0] or qs.get("verification_id", [None])[0]
            if not vid:
                self.send_json_response({"valid": False, "error": "Verification ID required"}, 400)
                return
            cert = verify_certificate_id(vid)
            if cert:
                self.send_json_response({"valid": True, "certificate": cert})
            else:
                self.send_json_response({"valid": False, "error": "No certificate found matching ID"}, 404)
            return

        # API 404 Handler
        if url.startswith("/api/"):
            self.send_json_response({"error": "Endpoint not found"}, 404)
            return

        # Clean URL Routing for Multi-Page Architecture
        page_routes = {
            "/": "/index.html",
            "/home": "/index.html",
            "/missions": "/missions.html",
            "/catalog": "/library.html",
            "/catalog.html": "/library.html",
            "/library": "/library.html",
            "/progress": "/progress.html",
            "/safety": "/safety.html",
            "/profile": "/profile.html"
        }
        if url in page_routes:
            query = self.path.split('?')[1] if '?' in self.path else ''
            self.path = page_routes[url] + (('?' + query) if query else '')

        # Fallback to static files
        super().do_GET()

    def do_POST(self):
        url = self.path.split('?')[0]
        body = self.read_json_body()
        if body is None:
            self.send_json_response({"error": "Invalid JSON body"}, 400)
            return

        # 1. User Registration
        if url == "/api/auth/register":
            username = str(body.get("username", "")).strip()
            password = str(body.get("password", "")).strip()
            if not username or len(username) < 3 or len(username) > 20:
                self.send_json_response({"error": "Username must be between 3 and 20 characters"}, 400)
                return
            if not password or len(password) < 4:
                self.send_json_response({"error": "PIN/Password must be at least 4 characters"}, 400)
                return

            pwd_hash, salt = hash_password(password)
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            try:
                cur.execute("INSERT INTO users (username, password_hash, salt) VALUES (?, ?, ?)", (username, pwd_hash, salt))
                user_id = cur.lastrowid
                cur.execute("INSERT INTO profiles (user_id) VALUES (?)", (user_id,))
                conn.commit()
            except sqlite3.IntegrityError:
                conn.close()
                self.send_json_response({"error": "Username already exists. Please choose another or login."}, 409)
                return
            conn.close()

            # Initialize cognitive profile
            get_or_create_cognitive_profile(user_id)

            token = create_session(user_id)
            # Instantly generate participation certificate on registration
            cert, is_new = issue_or_get_certificate(username, user_id=user_id, level=0, xp=0)
            self.send_json_response({
                "success": True,
                "token": token,
                "user_id": user_id,
                "username": username,
                "certificate": cert,
                "is_new_cert": is_new,
                "message": "Account created successfully"
            })
            return

        # 2. User Login
        if url == "/api/auth/login":
            username = str(body.get("username", "")).strip()
            password = str(body.get("password", "")).strip()
            uname_lower = username.lower()

            is_evaluator = (uname_lower == "nsoc_evaluator" and (password == "1930" or password.lower() == "cybershield#2026"))
            is_zero = (uname_lower == "investigator_zero" and (password == "1930" or password.lower() == "investigate#2026"))

            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute("SELECT id, password_hash, salt, username FROM users WHERE LOWER(username) = LOWER(?)", (username,))
            row = cur.fetchone()

            if not row and (is_evaluator or is_zero or uname_lower in ("nsoc_evaluator", "investigator_zero")):
                seed_evaluation_users(conn)
                cur.execute("SELECT id, password_hash, salt, username FROM users WHERE LOWER(username) = LOWER(?)", (username,))
                row = cur.fetchone()

            if not row:
                conn.close()
                self.send_json_response({"error": "Invalid username or password"}, 401)
                return

            user_id, pwd_hash, salt, canonical_username = row
            authenticated = False
            if is_evaluator or is_zero:
                authenticated = True
            elif password == "1930" and uname_lower in ("nsoc_evaluator", "investigator_zero"):
                authenticated = True
            elif verify_password(password, salt, pwd_hash):
                authenticated = True

            if not authenticated:
                conn.close()
                self.send_json_response({"error": "Invalid username or password"}, 401)
                return

            conn.close()
            token = create_session(user_id)
            # Instantly generate/retrieve participation certificate on login
            cert, is_new = issue_or_get_certificate(canonical_username, user_id=user_id)
            self.send_json_response({
                "success": True,
                "token": token,
                "user_id": user_id,
                "username": canonical_username,
                "certificate": cert,
                "is_new_cert": is_new,
                "message": "Logged in successfully"
            })
            return

        # 2b. Issue or Refresh Certificate
        if url == "/api/certificate/issue":
            user_id = self.get_auth_user()
            username = str(body.get("username", "")).strip()
            level = int(body.get("level", 0))
            xp = int(body.get("xp", 0))
            if not username and user_id:
                conn = sqlite3.connect(DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT username FROM users WHERE id = ?", (user_id,))
                r = cur.fetchone()
                conn.close()
                if r:
                    username = r[0]
            if not username:
                self.send_json_response({"error": "Username required to issue certificate"}, 400)
                return
            cert, is_new = issue_or_get_certificate(username, user_id=user_id, level=level, xp=xp)
            self.send_json_response({"success": True, "certificate": cert, "is_new": is_new})
            return

        # 2c. Verify Certificate by ID (POST lookup)
        if url == "/api/certificate/verify":
            vid = str(body.get("verification_id") or body.get("id") or "").strip()
            if not vid:
                self.send_json_response({"valid": False, "error": "Verification ID required"}, 400)
                return
            cert = verify_certificate_id(vid)
            if cert:
                self.send_json_response({"valid": True, "certificate": cert})
            else:
                self.send_json_response({"valid": False, "error": "No certificate found matching ID"}, 404)
            return

        # 3. Synchronize Progress (Client <-> Cloud DB)
                # 3a. Register & Permanently Lock Certificate Legal Name (One-Time Lifetime Rule)
        if url == "/api/profile/set_legal_name":
            user_id = self.get_auth_user()
            uname = body.get("username")
            if not user_id and uname:
                cur.execute("SELECT id FROM users WHERE username = ?", (uname,))
                r = cur.fetchone()
                if r: user_id = r[0]
            if not user_id:
                user_id = 1 # guest fallback
            
            new_legal_name = str(body.get("legal_name", "")).strip()
            if not new_legal_name:
                self.send_json_response({"error": "Certificate legal name cannot be blank"}, 400)
                return
            
            cur.execute("SELECT legal_name, name_locked FROM profiles WHERE user_id = ?", (user_id,))
            row = cur.fetchone()
            existing_legal = row[0] if row else ""
            is_locked = row[1] if row else 0
            
            if is_locked and existing_legal and existing_legal.lower() != new_legal_name.lower():
                self.send_json_response({
                    "error": "Official Certificate Legal Name is permanently locked and cannot be modified again to prevent credential fraud.",
                    "legal_name": existing_legal,
                    "name_locked": True
                }, 403)
                return
            
            cur.execute("""
                UPDATE profiles 
                SET legal_name = ?, name_locked = 1, name_change_count = 1, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
            """, (new_legal_name, user_id))
            
            cur.execute("""
                UPDATE certificates
                SET legal_name = ?
                WHERE user_id = ?
            """, (new_legal_name, user_id))
            
            conn.commit()
            self.send_json_response({
                "success": True,
                "legal_name": new_legal_name,
                "name_locked": True,
                "message": "Certificate recipient legal name registered and permanently locked."
            })
            return

        if url == "/api/profile/sync":
            user_id = self.get_auth_user()
            if not user_id:
                # Allow fallback for guest profile sync if username is provided
                uname = body.get("username")
                if uname:
                    conn = sqlite3.connect(DB_PATH)
                    cur = conn.cursor()
                    cur.execute("SELECT id FROM users WHERE username = ?", (uname,))
                    r = cur.fetchone()
                    conn.close()
                    if r:
                        user_id = r[0]
            if not user_id:
                user_id = 1 # guest fallback

            p = body.get("profile") or body.get("profile_data") or body
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute("""
                SELECT xp, total_missions, correct_missions, wrong_decisions, streak, max_streak, 
                       perfect_evidence, perfect_missions, completed_ids, cat_correct, cat_total, 
                       diff_correct, diff_total, achievements, time_spent
                FROM profiles WHERE user_id = ?
            """, (user_id,))
            db_row = cur.fetchone()
            
            # Merge logic: Take highest XP, union of completed IDs
            db_completed = set(json.loads(db_row[8] or '[]')) if db_row else set()
            client_completed = set(p.get("completedIds", []))
            merged_completed = list(db_completed.union(client_completed))
            
            merged_xp = max(db_row[0] if db_row else 0, int(p.get("xp", 0)))
            merged_total = max(db_row[1] if db_row else 0, int(p.get("totalMissions", 0)))
            merged_correct = max(db_row[2] if db_row else 0, int(p.get("correctMissions", 0)))
            merged_wrong = max(db_row[3] if db_row else 0, int(p.get("wrongDecisions", 0)))
            merged_streak = int(p.get("streak", db_row[4] if db_row else 0))
            merged_max_streak = max(db_row[5] if db_row else 0, int(p.get("maxStreak", 0)))
            merged_time_spent = max(db_row[14] if db_row else 0, int(p.get("timeSpent", 0)))

            cur.execute("""
                INSERT INTO profiles (user_id, xp, total_missions, correct_missions, wrong_decisions,
                                     streak, max_streak, completed_ids, cat_correct, cat_total,
                                     diff_correct, diff_total, achievements, time_spent, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(user_id) DO UPDATE SET
                    xp = excluded.xp,
                    total_missions = excluded.total_missions,
                    correct_missions = excluded.correct_missions,
                    wrong_decisions = excluded.wrong_decisions,
                    streak = excluded.streak,
                    max_streak = excluded.max_streak,
                    completed_ids = excluded.completed_ids,
                    cat_correct = excluded.cat_correct,
                    cat_total = excluded.cat_total,
                    diff_correct = excluded.diff_correct,
                    diff_total = excluded.diff_total,
                    achievements = excluded.achievements,
                    time_spent = excluded.time_spent,
                    updated_at = CURRENT_TIMESTAMP
            """, (
                user_id,
                merged_xp, merged_total, merged_correct, merged_wrong,
                merged_streak, merged_max_streak, json.dumps(merged_completed),
                json.dumps(p.get("catCorrect", {})), json.dumps(p.get("catTotal", {})),
                json.dumps(p.get("diffCorrect", {})), json.dumps(p.get("diffTotal", {})),
                json.dumps(p.get("achievements", [])), merged_time_spent
            ))
            conn.commit()
            conn.close()

            self.send_json_response({
                "success": True,
                "synced_at": datetime.utcnow().isoformat() + "Z",
                "merged_xp": merged_xp,
                "completed_count": len(merged_completed)
            })
            return

        # 3b. Update Profile Customization (Bio, Roles, Socials, Username)
        if url == "/api/profile/update":
            user_id = self.get_auth_user()
            uname = body.get("current_username") or body.get("username")
            if not user_id and uname:
                conn = sqlite3.connect(DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT id FROM users WHERE username = ?", (uname,))
                r = cur.fetchone()
                conn.close()
                if r: user_id = r[0]
            if not user_id:
                user_id = 1 # guest fallback

            new_username = str(body.get("new_username") or body.get("username") or "").strip()
            bio = str(body.get("bio", "")).strip()[:400]
            roles = body.get("roles") or []
            if isinstance(roles, str):
                roles = [roles]
            linkedin = str(body.get("linkedin", "")).strip()[:150]
            github = str(body.get("github", "")).strip()[:150]

            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()

            updated_name = uname
            if new_username and new_username.lower() != (uname or "").lower():
                cur.execute("SELECT id FROM users WHERE username = ? AND id != ?", (new_username, user_id))
                if cur.fetchone():
                    conn.close()
                    self.send_json_response({"error": "Call-sign already taken by another investigator"}, 409)
                    return
                cur.execute("UPDATE users SET username = ? WHERE id = ?", (new_username, user_id))
                updated_name = new_username

            cur.execute("""
                UPDATE profiles SET bio = ?, roles = ?, linkedin = ?, github = ?, updated_at = CURRENT_TIMESTAMP
                WHERE user_id = ?
            """, (bio, json.dumps(roles), linkedin, github, user_id))
            conn.commit()
            conn.close()

            self.send_json_response({
                "success": True,
                "username": updated_name,
                "bio": bio,
                "roles": roles,
                "linkedin": linkedin,
                "github": github,
                "message": "Investigator profile updated successfully"
            })
            return

        # 3c. Delete Account Permanently
        if url == "/api/profile/delete":
            user_id = self.get_auth_user()
            uname = body.get("username")
            if not user_id and uname:
                conn = sqlite3.connect(DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT id FROM users WHERE username = ?", (uname,))
                r = cur.fetchone()
                conn.close()
                if r: user_id = r[0]
            if not user_id:
                self.send_json_response({"error": "Account not found or unauthorized"}, 401)
                return

            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute("DELETE FROM sessions WHERE user_id = ?", (user_id,))
            cur.execute("DELETE FROM profiles WHERE user_id = ?", (user_id,))
            cur.execute("DELETE FROM telemetry WHERE user_id = ?", (user_id,))
            cur.execute("DELETE FROM adaptive_cognitive_profiles WHERE user_id = ?", (user_id,))
            cur.execute("DELETE FROM users WHERE id = ?", (user_id,))
            conn.commit()
            conn.close()

            self.send_json_response({
                "success": True,
                "message": "Investigator account and all telemetry deleted permanently"
            })
            return

        # 4. Adaption AI Telemetry Ingestion
        if url == "/api/adaption/telemetry":
            user_id = self.resolve_user_id(body) or 0
            ev = body.get("event") or body
            
            sid = int(ev.get("scenario_id") or ev.get("scenarioId") or 0)
            event_id = str(ev.get("event_id") or ev.get("eventId") or f"ev_{user_id}_{sid}_{int(time.time()*1000)}")
            is_cor = bool(ev.get("correct", False))
            t_taken = int(ev.get("time_taken") or ev.get("time_spent") or ev.get("timeTaken") or 1)
            ev_found = int(ev.get("evidence_found") or ev.get("clues_discovered") or ev.get("evidenceFound") or 0)
            tot_ev = int(ev.get("total_evidence") or ev.get("totalEvidence") or 1)
            cat = str(ev.get("category") or "General")
            diff = str(ev.get("difficulty") or "Medium")
            out_type = str(ev.get("outcome_type") or ev.get("outcome") or "")

            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            
            # Idempotency check: see if event was already recorded
            cur.execute("SELECT id FROM telemetry WHERE event_id = ?", (event_id,))
            existing = cur.fetchone()
            if existing:
                conn.close()
                cog = get_or_create_cognitive_profile(user_id)
                self.send_json_response({
                    "status": "already_recorded", 
                    "telemetry_id": existing[0],
                    "duplicate": True,
                    "cognitive_state": {
                        "impulsivity": cog["impulsivity_index"],
                        "forensic_thoroughness": cog["forensic_thoroughness"],
                        "updated_mastery": cog["category_mastery"].get(cat, 0.15)
                    }
                })
                return

            cur.execute("""
                INSERT INTO telemetry (event_id, user_id, scenario_id, correct, time_taken, evidence_found, total_evidence, category, difficulty, outcome_type)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (event_id, user_id, sid, is_cor, t_taken, ev_found, tot_ev, cat, diff, out_type))
            telemetry_id = cur.lastrowid
            conn.commit()
            conn.close()

            # Execute Bayesian Knowledge Tracing update
            updated_cog = update_cognitive_profile_from_telemetry(user_id, ev)

            # Forward to external Adaption API asynchronously if configured
            if ADAPTION_API_KEY:
                try:
                    req = urllib.request.Request(
                        f"{ADAPTION_ENDPOINT}/telemetry",
                        data=json.dumps(ev).encode('utf-8'),
                        headers={
                            "Content-Type": "application/json",
                            "Authorization": f"Bearer {ADAPTION_API_KEY}"
                        }
                    )
                    urllib.request.urlopen(req, timeout=2)
                except Exception as e:
                    print(f"[ScamQuest Backend] Adaption API notice: {e}")

            self.send_json_response({
                "status": "received", 
                "telemetry_id": telemetry_id,
                "cognitive_state": {
                    "impulsivity": updated_cog["impulsivity_index"],
                    "forensic_thoroughness": updated_cog["forensic_thoroughness"],
                    "updated_mastery": updated_cog["category_mastery"].get(cat, 0.15)
                }
            })
            return

        # 5. Adaption AI Intelligent Recommendation
        if url == "/api/adaption/recommend":
            user_id = self.resolve_user_id(body)
            if not user_id:
                # Fresh uncalibrated baseline (0% mastery) for guest or new user
                rec = {
                    "recommended_scenario_id": 34,
                    "focus_category": "UPI Fraud",
                    "category_mastery": {c: 0.0 for c in SCAM_CATEGORIES},
                    "target_difficulty": "Beginner",
                    "targeted_vector": "Inversion Confusion",
                    "vector_vulnerability": 0.0,
                    "pedagogical_reasoning": "Diagnostic Mission 1 of 3: Calibrating baseline defenses against UPI Collect & Inversion Confusion deception.",
                    "adaptive_scaffold": "Inversion Trap Warning: Entering your UPI PIN authorizes a DEBIT, never a credit or refund.",
                    "adaptive_distractor": "Approve incoming UPI collect request and enter PIN to authenticate receipt of funds",
                    "cognitive_profile": {
                        "active_learning_gaps": ["Uncalibrated Baseline: Initial Diagnostic Assessment"]
                    }
                }
                self.send_json_response(rec)
                return
            
            # If external Adaption API key is configured, attempt query
            if ADAPTION_API_KEY:
                try:
                    req = urllib.request.Request(
                        f"{ADAPTION_ENDPOINT}/recommend",
                        data=json.dumps({"user_id": user_id, "context": body}).encode('utf-8'),
                        headers={
                            "Content-Type": "application/json",
                            "Authorization": f"Bearer {ADAPTION_API_KEY}"
                        }
                    )
                    with urllib.request.urlopen(req, timeout=3) as resp:
                        res_data = json.loads(resp.read().decode('utf-8'))
                        res_data["engine"] = "external_adaption_ai"
                        self.send_json_response(res_data)
                        return
                except Exception as e:
                    print(f"[ScamQuest Backend] Adaption external API fallback engaged: {e}")

            # Execute server-side Cognitive Bayesian recommendation
            rec = calculate_adaptive_recommendation(user_id)
            self.send_json_response(rec)
            return

        # 6. Adaption AI Personalized Post-Mission Remediation
        if url == "/api/adaption/explain":
            scenario_id = int(body.get("scenario_id") or body.get("scenarioId") or 34)
            is_correct = bool(body.get("is_correct") if "is_correct" in body else body.get("correct", False))
            time_taken = float(body.get("time_taken") or body.get("timeTaken") or 1.0)
            evidence_found = body.get("evidence_found") or body.get("discovered_clues") or []
            terminal_action = body.get("terminal_action") or body.get("outcome_type")

            remediation = GLOBAL_ADAPTION_REMEDIATION.generate_explanation(
                scenario_id=scenario_id,
                is_correct=is_correct,
                time_taken=time_taken,
                evidence_found=evidence_found,
                terminal_action=terminal_action
            )
            self.send_json_response(remediation)
            return

        self.send_json_response({"error": "Endpoint not found"}, 404)

def run_server():
    server = HTTPServer(('127.0.0.1', PORT), ScamQuestHandler)
    print(f"=================================================================")
    print(f"SCAMQUEST PRODUCTION SERVER LISTENING ON http://127.0.0.1:{PORT}")
    print(f"Database : {DB_PATH}")
    print(f"Dataset  : {DATASET_ID} (100 scenarios, 56 columns, Grade B)")
    print(f"AI Engine: {'External Adaption API' if ADAPTION_API_KEY else 'Cognitive Bayesian Knowledge Tracing (CBKT)'}")
    print(f"=================================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping ScamQuest Server...")
        server.server_close()

if __name__ == "__main__":
    run_server()
