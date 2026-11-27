"""
ScamQuest Adaption Intelligence & Cognitive Bayesian Knowledge Tracing Engine
=============================================================================
Integrates with Adaption Dataset `92b913ba-9078-4992-8ea6-0eb7c1c7b530`
Provides:
- Ingestion and indexing of 135 cyber-fraud threat intelligence scenarios
- Multi-dimensional Cognitive Bayesian Knowledge Tracing (CBKT)
- Psychological Manipulation Vector Vulnerability Profiling
- Impulsivity and Forensic Thoroughness Scoring
- Zone of Proximal Development (ZPD) Scenario Recommendation
- Personalized Post-Mission Remediation & Educational Takeaway Generation
- Fully offline-resilient with deterministic fallback
"""

import os
import json
import csv
import re
import math
import time
from typing import Dict, List, Optional, Any, Tuple

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SCENARIOS_JSON_PATH = os.path.join(BASE_DIR, "scenarios_clean.json")
ADAPTION_CSV_PATH = os.path.join(BASE_DIR, "adaption_dataset.csv")

# Standard psychological vectors in Indian cyber-fraud
PSYCHOLOGICAL_VECTORS = [
    "Urgency / Time Pressure",
    "Authority / Coercion",
    "Greed / Unrealistic Returns",
    "FOMO / Scarcity",
    "Inversion Confusion",
    "Impersonation / False Trust",
    "Isolation / Fear"
]

SCAM_CATEGORIES = [
    "UPI Fraud",
    "Phishing",
    "UPI Extortion",
    "Digital Arrest",
    "Impersonation"
]

class AdaptionScenarioRepository:
    """Loads, validates, and indexes all 135 scenarios with their Adaption threat intelligence."""
    
    def __init__(self):
        self.scenarios: Dict[int, Dict[str, Any]] = {}
        self.category_index: Dict[str, List[int]] = {cat: [] for cat in SCAM_CATEGORIES}
        self.difficulty_index: Dict[str, List[int]] = {"Beginner": [], "Medium": [], "Hard": []}
        self.vector_index: Dict[str, List[int]] = {vec: [] for vec in PSYCHOLOGICAL_VECTORS}
        self._load_datasets()

    def _extract_vectors_from_text(self, text: str) -> List[str]:
        """Detects psychological manipulation vectors from scenario text and metadata."""
        found = []
        lower = text.lower()
        if any(w in lower for w in ["urgent", "immediately", "within 1 hour", "limited time", "hurry", "expire"]):
            found.append("Urgency / Time Pressure")
        if any(w in lower for w in ["police", "cbi", "customs", "cyber cell", "arrest", "court", "law enforcement", "warrant"]):
            found.append("Authority / Coercion")
        if any(w in lower for w in ["double your", "guaranteed return", "100%", "lottery", "cashback", "lucky draw", "won"]):
            found.append("Greed / Unrealistic Returns")
        if any(w in lower for w in ["exclusive", "only 2 slots", "selected lucky", "offer ends"]):
            found.append("FOMO / Scarcity")
        if any(w in lower for w in ["collect request", "receive money", "pin to receive", "request money", "scan to receive"]):
            found.append("Inversion Confusion")
        if any(w in lower for w in ["official bank", "kyc update", "sbi", "hdfc", "microsoft", "apple support", "airtel"]):
            found.append("Impersonation / False Trust")
        if any(w in lower for w in ["do not tell anyone", "stay on call", "digital arrest", "secret investigation", "extortion"]):
            found.append("Isolation / Fear")
            
        if not found:
            found.append("Impersonation / False Trust")
        return found

    def _load_datasets(self):
        # 1. Load clean scenarios
        raw_scenarios = []
        if os.path.exists(SCENARIOS_JSON_PATH):
            with open(SCENARIOS_JSON_PATH, "r", encoding="utf-8") as f:
                raw_scenarios = json.load(f)

        # 2. Load Adaption deep dataset if available
        adaption_records = []
        if os.path.exists(ADAPTION_CSV_PATH):
            try:
                with open(ADAPTION_CSV_PATH, "r", encoding="utf-8") as f:
                    r = csv.reader(f)
                    next(r) # skip header
                    for row in r:
                        if len(row) >= 2:
                            adaption_records.append({"prompt": row[0], "completion": row[1]})
            except Exception as e:
                print(f"[Adaption Engine] CSV loading notice: {e}")

        # 3. Fuse into indexed scenario registry
        for idx, s in enumerate(raw_scenarios):
            sid = s.get("id", idx + 1)
            cat = s.get("cat", "UPI Fraud")
            diff = s.get("diff", "Medium")
            title = s.get("t", f"Mission #{sid}")
            
            # Combine content for vector extraction
            full_text = f"{title} {s.get('sit', '')} {s.get('msg', '')} {' '.join(s.get('ec', []))} {s.get('exp', '')}"
            vectors = self._extract_vectors_from_text(full_text)
            
            adaption_intel = {}
            if idx < len(adaption_records):
                adaption_intel = {
                    "expert_prompt": adaption_records[idx]["prompt"],
                    "threat_completion": adaption_records[idx]["completion"]
                }
            
            scenario_entry = {
                "id": sid,
                "sid": s.get("sid", f"SQ-{sid:03d}"),
                "title": title,
                "category": cat,
                "difficulty": diff,
                "channel": s.get("ch", "SMS / WhatsApp"),
                "language": s.get("lang", "English"),
                "situation": s.get("sit", ""),
                "message": s.get("msg", ""),
                "evidence_clues": s.get("ec", []),
                "choices": s.get("cho", []),
                "correct_choice": s.get("cor", 0),
                "safe_actions": s.get("sa", []),
                "unsafe_actions": s.get("ua", []),
                "explanation": s.get("exp", ""),
                "failure_explanation": s.get("expf", s.get("exp", "")),
                "learning_objective": s.get("lo", ""),
                "vectors": vectors,
                "adaption_intel": adaption_intel
            }
            
            self.scenarios[sid] = scenario_entry
            
            # Indexing
            if cat in self.category_index:
                self.category_index[cat].append(sid)
            else:
                self.category_index[cat] = [sid]
                
            if diff in self.difficulty_index:
                self.difficulty_index[diff].append(sid)
                
            for v in vectors:
                if v in self.vector_index:
                    self.vector_index[v].append(sid)

        print(f"[Adaption Engine] Successfully indexed {len(self.scenarios)} scenarios across {len(self.category_index)} categories and {len(self.vector_index)} psychological vectors.")

    def get_scenario(self, sid: int) -> Optional[Dict[str, Any]]:
        return self.scenarios.get(sid)

    def get_all(self) -> List[Dict[str, Any]]:
        return list(self.scenarios.values())


class CognitiveBayesianModel:
    """
    Implements multi-dimensional Cognitive Bayesian Knowledge Tracing (CBKT).
    Calculates category mastery, psychological vector vulnerability, impulsivity,
    and forensic thoroughness.
    """
    
    # BKT Parameters: P(Slip) and P(Guess)
    P_SLIP = 0.15
    P_GUESS = 0.20
    P_TRANSIT = 0.10
    
    @classmethod
    def calculate_bkt_update(cls, prior_mastery: float, is_correct: bool, evidence_ratio: float, time_spent: float) -> float:
        """
        Bayesian update conditioned on decision correctness, forensic evidence inspection,
        and response time.
        """
        # Adjust guess probability based on evidence inspected
        # If player found 0 evidence and guessed correctly, effective guess probability is much higher
        effective_guess = cls.P_GUESS + (1.0 - evidence_ratio) * 0.25
        effective_slip = cls.P_SLIP
        
        # Penalize if answered extremely quickly (< 5s) on wrong decision (impulsive rush)
        if not is_correct and time_spent < 5.0:
            effective_slip = 0.05 # high confidence this was a real trap compromise, not a slip
            
        if is_correct:
            numerator = prior_mastery * (1.0 - effective_slip)
            denominator = numerator + (1.0 - prior_mastery) * effective_guess
        else:
            numerator = prior_mastery * effective_slip
            denominator = numerator + (1.0 - prior_mastery) * (1.0 - effective_guess)
            
        posterior = numerator / max(1e-6, denominator)
        # Apply learning transition
        new_mastery = posterior + (1.0 - posterior) * cls.P_TRANSIT
        return max(0.05, min(0.98, new_mastery))

    @classmethod
    def evaluate_impulsivity(cls, time_spent: float, text_length: int, is_correct: bool) -> Tuple[float, str]:
        """
        Calculates an impulsivity index from 0.0 (disciplined) to 1.0 (highly impulsive).
        Considers reading time needed for text_length (average reading speed: 4 words/sec ~ 20 chars/sec).
        """
        expected_read_time = max(4.0, text_length / 25.0)
        ratio = time_spent / max(1.0, expected_read_time)
        
        if ratio < 0.4 and not is_correct:
            return 0.95, "Critical Impulsivity: Decision made in panic before reading forensic details."
        elif ratio < 0.6 and not is_correct:
            return 0.75, "High Impulsivity: Rushed response under perceived time pressure."
        elif ratio < 0.6 and is_correct:
            return 0.45, "Rapid Intuition: Quick correct identification."
        elif ratio > 2.0:
            return 0.20, "High Cognitive Hesitation: Took significant time to evaluate evidence."
        else:
            return 0.10, "Methodical Analytical: Healthy pacing and thorough verification."

    @classmethod
    def evaluate_forensic_thoroughness(cls, evidence_found: int, total_evidence: int) -> Tuple[float, str]:
        """Calculates forensic inspection thoroughness."""
        if total_evidence <= 0:
            return 1.0, "Complete"
        ratio = min(1.0, evidence_found / total_evidence)
        if ratio >= 0.8:
            desc = "Forensically Rigorous: Inspected nearly all red-flag indicators."
        elif ratio >= 0.5:
            desc = "Partially Forensically Mindful: Identified key red-flags before acting."
        else:
            desc = "Low Forensic Inspection: Acted without verifying hidden security indicators."
        return round(ratio, 2), desc


class AdaptionRecommender:
    """
    Selects the optimal next mission within the player's Zone of Proximal Development (ZPD),
    targeting weakest category and vulnerable psychological vectors without repetitive fatigue.
    """
    
    def __init__(self, repo: AdaptionScenarioRepository):
        self.repo = repo

    def recommend(self, 
                  user_id: Any, 
                  completed_ids: List[int], 
                  category_mastery: Dict[str, float],
                  vector_vulnerabilities: Dict[str, float],
                  streak: int,
                  recent_ids: List[int]) -> Dict[str, Any]:
        """
        Produces an intelligent, pedagogical mission recommendation.
        """
        all_scenarios = self.repo.get_all()
        completed_set = set(completed_ids)
        recent_set = set(recent_ids[-5:] if recent_ids else [])

        # Diagnostic Onboarding Trilogy (First 3 Missions for fresh operative)
        if len(completed_ids) == 0:
            return {
                "recommended_scenario_id": 34,
                "focus_category": "UPI Fraud",
                "category_mastery": category_mastery,
                "target_difficulty": "Beginner",
                "targeted_vector": "Inversion Confusion",
                "vector_vulnerability": 0.65,
                "pedagogical_reasoning": "Diagnostic Mission 1 of 3: Calibrating baseline defenses against UPI Collect & Inversion Confusion deception.",
                "adaptive_scaffold": "Inversion Trap Warning: Entering your UPI PIN authorizes a DEBIT, never a credit or refund.",
                "adaptive_distractor": "Approve incoming UPI collect request and enter PIN to authenticate receipt of funds"
            }
        elif len(completed_ids) == 1:
            return {
                "recommended_scenario_id": 12,
                "focus_category": "Digital Arrest",
                "category_mastery": category_mastery,
                "target_difficulty": "Medium",
                "targeted_vector": "Authority Compliance / Intimidation",
                "vector_vulnerability": 0.70,
                "pedagogical_reasoning": "Diagnostic Mission 2 of 3: Calibrating baseline defenses against Fake Law Enforcement Coercion & Digital Arrest.",
                "adaptive_scaffold": "Law Enforcement Protocol: Indian police and CBI NEVER place citizens under 'digital arrest' or demand money via video calls.",
                "adaptive_distractor": "Agree to transfer ₹2,00,000 clearance bond under official protest"
            }
        elif len(completed_ids) == 2:
            return {
                "recommended_scenario_id": 37,
                "focus_category": "Phishing",
                "category_mastery": category_mastery,
                "target_difficulty": "Medium",
                "targeted_vector": "Urgency / Domain Spoofing",
                "vector_vulnerability": 0.60,
                "pedagogical_reasoning": "Diagnostic Mission 3 of 3: Calibrating baseline defenses on Phishing Link Verification vs Genuine Banking URLs.",
                "adaptive_scaffold": "Domain Inspection Rule: Always check the top-level domain. Legitimate bank domains end in .sbi or official registered TLDs, not lookalike third-party domains.",
                "adaptive_distractor": "Click the account verification link and enter NetBanking credentials"
            }

        # 1. Identify weakest scam category
        weakest_cat = min(SCAM_CATEGORIES, key=lambda c: category_mastery.get(c, 0.5))
        weakest_cat_mastery = category_mastery.get(weakest_cat, 0.5)

        # 2. Identify highest psychological vector vulnerability
        highest_vulnerable_vector = max(PSYCHOLOGICAL_VECTORS, key=lambda v: vector_vulnerabilities.get(v, 0.3))
        vulnerability_score = vector_vulnerabilities.get(highest_vulnerable_vector, 0.3)

        # 3. Determine target difficulty pacing (ZPD)
        if streak >= 5 or weakest_cat_mastery > 0.80:
            target_diff = "Hard"
            target_level = 3
        elif streak >= 2 or weakest_cat_mastery > 0.55:
            target_diff = "Medium"
            target_level = 2
        else:
            target_diff = "Beginner"
            target_level = 1

        # 4. Multi-factor candidate scoring
        candidates = []
        for s in all_scenarios:
            sid = s["id"]
            if sid in recent_set:
                continue # strictly avoid immediate repeats
                
            is_unplayed = sid not in completed_set
            
            # Category relevance score
            cat_score = 40.0 if s["category"] == weakest_cat else 10.0
            
            # Vector targeting score
            vector_match = highest_vulnerable_vector in s["vectors"]
            vec_score = 30.0 if vector_match else 5.0
            
            # Difficulty fit score
            diff_score = 0.0
            if s["difficulty"] == target_diff:
                diff_score = 25.0
            elif target_diff == "Medium" and s["difficulty"] in ["Beginner", "Hard"]:
                diff_score = 12.0
            elif target_diff == "Hard" and s["difficulty"] == "Medium":
                diff_score = 15.0
            elif target_diff == "Beginner" and s["difficulty"] == "Medium":
                diff_score = 10.0
                
            # Unplayed bonus
            novelty_score = 25.0 if is_unplayed else 0.0
            
            # Flagship experiential priority boost:
            # Hands-on interactive decision graphs (#34, #37, #12, #92, #42) build muscle memory
            # and take pedagogical precedence over static text when targeting an uncompleted weak category/vector
            pilot_boost = 0.0
            if sid in [34, 37, 12, 92, 42] and is_unplayed:
                if s["category"] == weakest_cat:
                    pilot_boost = 20.0
                else:
                    pilot_boost = 10.0

            total_weight = cat_score + vec_score + diff_score + novelty_score + pilot_boost
            candidates.append((total_weight, s))

        # Sort descending
        candidates.sort(key=lambda x: x[0], reverse=True)
        
        selected = candidates[0][1] if candidates else self.repo.get_scenario(34)
        
        # Build transparent pedagogical reasoning
        pedagogical_reasoning = (
            f"Adaption AI targeted your lowest-mastery domain '{weakest_cat}' ({round(weakest_cat_mastery*100)}% mastery) "
            f"and recognized heightened vulnerability to '{highest_vulnerable_vector}' manipulation. "
            f"Mission #{selected['id']} ({selected['title']}) was selected with {target_diff} pacing "
            f"to strengthen cognitive defenses against deceptive {selected['channel']} vectors."
        )

        scaffold_hints = {
            "UPI Fraud": "Pay close attention to who is initiating the transfer. Remember: you NEVER enter a PIN to receive funds or claim rewards.",
            "Phishing": "Scrutinize domain URLs and credentials requested. Official services never ask for PINs, OTPs, or passwords on unverified domains.",
            "Digital Arrest": "Verify law enforcement protocol: Indian police, CBI, and courts never conduct arrests or demand money transfers over video calls.",
            "UPI Extortion": "Recognize psychological coercion: fraudsters create panic with artificial deadlines. Cut communication immediately and report to 1930.",
            "Impersonation": "Always verify independent channels. Incoming calls claiming to be from customer care or known acquaintances must be independently confirmed."
        }
        vector_hints = {
            "Inversion Confusion": "Inversion Trap Warning: Fraudsters invert the transaction roles. Entering your UPI PIN authorises a DEBIT from your account, never a CREDIT or refund.",
            "Authority / Coercion": "Authority Coercion Alert: Government agencies, Police, and Courts NEVER conduct legal interrogations, issue warrants, or demand fund transfers over video calls.",
            "Urgency / Time Pressure": "Artificial Urgency Warning: Scammers impose severe deadlines ('within 10 minutes', 'account suspended today') to induce panic and bypass logical scrutiny.",
            "Greed / Unrealistic Returns": "Greed Trap Alert: Genuine investments cannot guarantee 100% or astronomical returns in hours. Unregistered high-yield offers are classic Ponzi schemes.",
            "Impersonation / False Trust": "False Trust Alert: Scammers spoof logos, sender names (e.g. SBI, Airtel, Netflix), and caller IDs. Always independently verify via official channels.",
            "FOMO / Scarcity": "Scarcity Manipulation Alert: Fraudsters claim 'only 2 slots left' or 'lucky draw winner' to force hasty decisions without research.",
            "Isolation / Fear": "Isolation Coercion Warning: Perpetrators threaten you and demand you 'tell no one' to keep you from consulting family or cybersecurity authorities."
        }
        adaptive_scaffold = vector_hints.get(highest_vulnerable_vector) or scaffold_hints.get(weakest_cat, "Inspect all message indicators methodically before selecting your response.")

        vector_trap_distractors = {
            "Inversion Confusion": "Approve the incoming UPI request and enter PIN to authenticate receipt of funds",
            "Authority / Coercion": "Comply with the enforcement agency's directive to transfer funds to the verified security account",
            "Urgency / Time Pressure": "Act immediately within the deadline to prevent permanent account termination",
            "Greed / Unrealistic Returns": "Send payment to secure the guaranteed 2x return on investment",
            "Impersonation / False Trust": "Call back the customer service phone number provided in the SMS alert",
            "FOMO / Scarcity": "Claim the exclusive reward slot immediately before it expires",
            "Isolation / Fear": "Keep the line open and follow the secret investigation procedures in private"
        }
        adaptive_distractor = vector_trap_distractors.get(highest_vulnerable_vector, "Proceed with the requested action")

        return {
            "recommended_scenario_id": selected["id"],
            "scenario": {
                "id": selected["id"],
                "sid": selected["sid"],
                "title": selected["title"],
                "category": selected["category"],
                "difficulty": selected["difficulty"],
                "channel": selected["channel"]
            },
            "focus_category": weakest_cat,
            "category_mastery": {k: round(v, 2) for k, v in category_mastery.items()},
            "target_difficulty": target_diff,
            "targeted_vector": highest_vulnerable_vector,
            "vector_vulnerability": round(vulnerability_score, 2),
            "pedagogical_reasoning": pedagogical_reasoning,
            "adaptive_scaffold": adaptive_scaffold,
            "adaptive_distractor": adaptive_distractor,
            "engine": "adaption_bayesian_cognitive_v2"
        }


class AdaptionRemediationEngine:
    """
    Generates tailored post-mission remediation based on player decision, missed clues,
    time taken, and Adaption threat intelligence.
    """
    
    def __init__(self, repo: AdaptionScenarioRepository):
        self.repo = repo

    def generate_explanation(self, 
                             scenario_id: int, 
                             is_correct: bool, 
                             time_taken: float, 
                             evidence_found: List[str], 
                             terminal_action: Optional[str] = None) -> Dict[str, Any]:
        """
        Creates personalized forensic explanation from Adaption dataset.
        """
        s = self.repo.get_scenario(scenario_id)
        if not s:
            return {"error": "Scenario not found"}

        total_clues = s.get("evidence_clues", [])
        found_set = set(evidence_found)
        missed_clues = [c for c in total_clues if c not in found_set]
        
        # Analyze latency
        text_len = len(s.get("title", "")) + len(s.get("situation", "")) + len(s.get("message", ""))
        impulsivity_score, impulsivity_desc = CognitiveBayesianModel.evaluate_impulsivity(time_taken, text_len, is_correct)
        thoroughness_score, thoroughness_desc = CognitiveBayesianModel.evaluate_forensic_thoroughness(len(evidence_found), len(total_clues))

        # Build personalized takeaways
        if is_correct:
            status_title = "Defensive Victory: Cyber Threat Successfully Neutralized"
            core_feedback = (
                f"Outstanding judgment! You identified this as a fraudulent {s['category']} attack. "
                f"Your response time ({time_taken:.1f}s) demonstrated {impulsivity_desc.lower()}"
            )
        else:
            status_title = "Security Alert: Cognitive Trap Sprung"
            core_feedback = (
                f"You fell for this {s['category']} deception. Fraudsters successfully exploited {', '.join(s['vectors'])}. "
                f"At {time_taken:.1f}s, {impulsivity_desc}"
            )

        # Extract Adaption deep forensic guidance
        adaption_takeaway = s.get("learning_objective") or s.get("explanation")
        
        return {
            "scenario_id": scenario_id,
            "title": s["title"],
            "category": s["category"],
            "difficulty": s["difficulty"],
            "is_correct": is_correct,
            "status_title": status_title,
            "core_feedback": core_feedback,
            "impulsivity_analysis": {
                "score": impulsivity_score,
                "description": impulsivity_desc,
                "time_taken_seconds": round(time_taken, 1)
            },
            "forensic_inspection": {
                "thoroughness_score": thoroughness_score,
                "description": thoroughness_desc,
                "discovered_clues": evidence_found,
                "missed_clues": missed_clues
            },
            "safe_countermeasures": s.get("safe_actions", []),
            "unsafe_actions_to_avoid": s.get("unsafe_actions", []),
            "educational_takeaway": adaption_takeaway,
            "compliance_advisory": "Report suspected cyber-frauds immediately to the National Cyber Crime Portal (1930 / cybercrime.gov.in) and notify your bank's fraud desk.",
            "engine": "adaption_forensic_remediation_v2"
        }

# Global singleton repository
GLOBAL_ADAPTION_REPO = AdaptionScenarioRepository()
GLOBAL_ADAPTION_RECOMMENDER = AdaptionRecommender(GLOBAL_ADAPTION_REPO)
GLOBAL_ADAPTION_REMEDIATION = AdaptionRemediationEngine(GLOBAL_ADAPTION_REPO)
