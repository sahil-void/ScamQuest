/**
 * adaptiveEngine.js - ScamQuest Deterministic & Explainable Adaptive Learning Engine
 * Implements calibration, dynamic Elo-based cognitive tracing, pacing detection,
 * spaced repetition, and real-time question personalization.
 */

(function(root, factory){
  if(typeof module !== 'undefined' && module.exports){
    var config = require('./adaptiveConfig.js');
    module.exports = factory(config);
  } else {
    root.AdaptiveEngine = factory(root.AdaptiveConfig || {});
  }
})(typeof self !== 'undefined' ? self : this, function(Config){

  var DEFAULT_STATE = {
    username: 'Guest_Operative',
    skillRating: (Config.SKILL_RATING && Config.SKILL_RATING.INITIAL_RATING) || 1000,
    sessionCount: 0,
    streaks: {
      currentCorrect: 0,
      currentWrong: 0,
      maxCorrect: 0
    },
    hintsUsed: 0,
    skips: 0,
    history: [], // [{ qid, cat, fmt, diff, correct, timeTaken, velocity, eloDelta, timestamp }]
    categoryStats: {},
    formatStats: {},
    spacedRepetitionQueue: [], // [{ cat, qid, dueAtCount }]
    lastReason: (Config.REASONS && Config.REASONS.CALIBRATING) || "Calibration Phase Active",
    lastReasonCode: "CALIBRATING"
  };

  var AdaptiveEngine = {
    state: JSON.parse(JSON.stringify(DEFAULT_STATE)),

    init: function(username){
      var u = username || 'Guest_Operative';
      this.load(u);
      return this;
    },

    getStorageKey: function(u){
      var user = (u || this.state.username || 'guest').toLowerCase();
      return 'scamquest_adaptive_v2_' + user;
    },

    load: function(u){
      var uname = u || 'Guest_Operative';
      this.state.username = uname;
      try {
        var raw = localStorage.getItem(this.getStorageKey(uname));
        if(raw){
          this.state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
          return;
        }
      } catch(e){}
      // Reset fresh
      this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      this.state.username = uname;
    },

    save: function(){
      try {
        localStorage.setItem(this.getStorageKey(this.state.username), JSON.stringify(this.state));
      } catch(e){}
    },

    reset: function(u){
      var uname = u || this.state.username || 'Guest_Operative';
      this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      this.state.username = uname;
      try {
        localStorage.removeItem(this.getStorageKey(uname));
      } catch(e){}
    },

    // --- CURRENT PHASE ---
    getPhase: function(){
      var calibThreshold = (Config.CALIBRATION_QUESTIONS) || 4;
      if(this.state.sessionCount < calibThreshold){
        return { phase: 'calibration', step: this.state.sessionCount + 1, total: calibThreshold, label: "Phase 1: Calibrating Baseline" };
      } else if(this.state.sessionCount < 15){
        return { phase: 'adaptation', step: this.state.sessionCount + 1, label: "Phase 2: Dynamic Adaptation" };
      }
      return { phase: 'personalized', step: this.state.sessionCount + 1, label: "Phase 3: Personalized Mastery" };
    },

    // --- SKILL LEVEL RESOLVER ---
    getSkillTier: function(rating){
      var r = rating !== undefined ? rating : this.state.skillRating;
      var tiers = (Config.SKILL_RATING && Config.SKILL_RATING.TIERS) || [
        { level: 1, name: "Beginner", minRating: 400, maxRating: 850, label: "Cadet Initiate" },
        { level: 2, name: "Elementary", minRating: 851, maxRating: 1100, label: "Field Analyst" },
        { level: 3, name: "Intermediate", minRating: 1101, maxRating: 1350, label: "Special Agent" },
        { level: 4, name: "Advanced", minRating: 1351, maxRating: 1600, label: "Senior Investigator" },
        { level: 5, name: "Expert", minRating: 1601, maxRating: 2000, label: "Cyber Commander" }
      ];
      for(var i = 0; i < tiers.length; i++){
        if(r <= tiers[i].maxRating){
          return tiers[i];
        }
      }
      return tiers[tiers.length - 1];
    },

    // --- ANSWER INGESTION & SKILL TRACING ---
    recordAnswer: function(q, isCorrect, timeTakenSec, hintUsed){
      var timeSec = Math.max(0.5, parseFloat(timeTakenSec) || 4.0);
      var correct = !!isCorrect;
      var qid = q.id;
      var cat = q.cat || q.category || "General Threat";
      var fmt = q.format || "mcq";
      var diff = parseInt(q.diff || q.difficulty || 2, 10);
      if(isNaN(diff) || diff < 1) diff = 2;

      // Pacing detection
      var velocity = 'normal';
      var fastLimit = (Config.PACING && Config.PACING.FAST_THRESHOLD) || 4.0;
      var slowLimit = (Config.PACING && Config.PACING.SLOW_THRESHOLD) || 12.0;

      if(timeSec < fastLimit){
        velocity = 'fast';
      } else if(timeSec > slowLimit){
        velocity = 'slow';
      }

      this.state.sessionCount++;
      if(hintUsed) this.state.hintsUsed++;

      // Streaks
      if(correct){
        this.state.streaks.currentCorrect++;
        this.state.streaks.currentWrong = 0;
        if(this.state.streaks.currentCorrect > this.state.streaks.maxCorrect){
          this.state.streaks.maxCorrect = this.state.streaks.currentCorrect;
        }
      } else {
        this.state.streaks.currentWrong++;
        this.state.streaks.currentCorrect = 0;
      }

      // Category stats
      if(!this.state.categoryStats[cat]){
        this.state.categoryStats[cat] = { attempts: 0, correct: 0, totalTime: 0, mastery: 0.0 };
      }
      var cs = this.state.categoryStats[cat];
      cs.attempts++;
      if(correct) cs.correct++;
      cs.totalTime += timeSec;
      cs.mastery = Math.round((cs.correct / cs.attempts) * 100) / 100;

      // Format stats
      if(!this.state.formatStats[fmt]){
        this.state.formatStats[fmt] = { attempts: 0, correct: 0, totalTime: 0 };
      }
      var fs = this.state.formatStats[fmt];
      fs.attempts++;
      if(correct) fs.correct++;
      fs.totalTime += timeSec;

      // Elo Rating Calculation
      var itemExpectedElo = 600 + (diff * 200); // Level 1=800, 2=1000, 3=1200, 4=1400, 5=1600
      var userElo = this.state.skillRating;
      var expectedScore = 1.0 / (1.0 + Math.pow(10, (itemExpectedElo - userElo) / 400.0));
      var actualScore = correct ? 1.0 : 0.0;

      var kFactor = this.state.sessionCount <= (Config.CALIBRATION_QUESTIONS || 4)
        ? (Config.SKILL_RATING.K_FACTOR_CALIBRATION || 36)
        : (Config.SKILL_RATING.K_FACTOR_STABILIZED || 18);

      // Pacing multiplier for Elo
      if(correct && velocity === 'fast') kFactor *= 1.25; // Bonus for rapid confidence
      if(!correct && velocity === 'fast') kFactor *= 1.15; // Penalty for hasty careless guess

      var eloDelta = Math.round(kFactor * (actualScore - expectedScore));
      this.state.skillRating = Math.max(
        (Config.SKILL_RATING.MIN_RATING || 400),
        Math.min((Config.SKILL_RATING.MAX_RATING || 2000), this.state.skillRating + eloDelta)
      );

      // Pedagogical Adaptation Decision
      var reason = "";
      var reasonCode = "";
      var calibThreshold = (Config.CALIBRATION_QUESTIONS || 4);

      if(this.state.sessionCount < calibThreshold){
        reason = "Phase 1: Calibrating baseline (" + this.state.sessionCount + "/" + calibThreshold + "). Observing response patterns.";
        reasonCode = "CALIBRATING";
      } else if(this.state.streaks.currentWrong >= (Config.STREAKS.WRONG_DROP_THRESHOLD || 2)){
        reason = "You missed " + this.state.streaks.currentWrong + " questions in a row. Dropping difficulty and switching to familiar formats to reinforce fundamentals.";
        reasonCode = "DROPPED_DIFFICULTY";
        // Queue spaced repetition for this missed category in 3 questions
        this.state.spacedRepetitionQueue.push({
          cat: cat,
          qid: qid,
          dueAtCount: this.state.sessionCount + 3
        });
      } else if(correct && velocity === 'fast' && this.state.streaks.currentCorrect >= 2){
        reason = "Fast and accurate (<4s) twice in a row! Escalating difficulty with realistic deceptive disguises.";
        reasonCode = "FAST_ESCALATION";
      } else if(correct && velocity === 'slow'){
        reason = "Accurate but deliberate inspection (" + Math.round(timeSec) + "s). Holding current difficulty and serving clear forensic indicators.";
        reasonCode = "SLOW_DELIBERATE";
      } else if(correct){
        reason = "Accurate response logged. Updating " + cat + " mastery (" + Math.round(cs.mastery*100) + "%).";
        reasonCode = "CORRECT_ADAPT";
      } else {
        reason = "Miss logged in " + cat + ". Re-routing cognitive practice to eliminate this vulnerability.";
        reasonCode = "WRONG_REMEDIATE";
      }

      this.state.lastReason = reason;
      this.state.lastReasonCode = reasonCode;

      var entry = {
        sessionStep: this.state.sessionCount,
        qid: qid,
        cat: cat,
        fmt: fmt,
        diff: diff,
        correct: correct,
        timeTaken: timeSec,
        velocity: velocity,
        eloDelta: eloDelta,
        newRating: this.state.skillRating,
        reasonCode: reasonCode,
        timestamp: Date.now()
      };
      this.state.history.push(entry);
      this.save();

      return {
        step: this.state.sessionCount,
        correct: correct,
        velocity: velocity,
        eloDelta: eloDelta,
        newRating: this.state.skillRating,
        tier: this.getSkillTier(),
        reason: reason,
        reasonCode: reasonCode
      };
    },

    // --- NEXT QUESTION SELECTION (TASK 2) ---
    selectNextQuestion: function(pool, completedIds){
      var allScenarios = pool || [];
      if(allScenarios.length === 0) return null;

      var completed = completedIds || [];
      var calibThreshold = (Config.CALIBRATION_QUESTIONS || 4);
      var currentStep = this.state.sessionCount;

      // Filter unplayed scenarios
      var available = allScenarios.filter(function(s){ return completed.indexOf(s.id) === -1; });
      if(available.length === 0){
        // All played: allow replay of non-recent
        var recent = completed.slice(-10);
        available = allScenarios.filter(function(s){ return recent.indexOf(s.id) === -1; });
        if(available.length === 0) available = allScenarios.slice();
      }

      // PHASE 1: CALIBRATION (Questions 1 - 4)
      if(currentStep < calibThreshold){
        var calibConfigs = [
          { cat: "UPI / Payment Fraud", fmt: "interactive_pilot", prefId: 34, diff: 2 },
          { cat: "Digital Arrest & Legal Coercion", fmt: "phone_call", prefId: 12, diff: 3 },
          { cat: "Phishing & Credential Theft", fmt: "inspect_link", prefId: 37, diff: 3 },
          { cat: "Job & Task Scams", fmt: "spot_red_flags", prefId: 92, diff: 2 }
        ];
        var targetCalib = calibConfigs[currentStep] || calibConfigs[0];

        // Try exact match or match by category
        var cand = available.find(function(s){ return s.id === targetCalib.prefId; });
        if(!cand){
          cand = available.find(function(s){
            var c = s.cat || s.category;
            return c && c.toLowerCase().includes(targetCalib.cat.toLowerCase().split("/")[0].trim());
          });
        }
        if(!cand) cand = available[0];

        cand.adaptiveMetadata = {
          phase: 'calibration',
          step: currentStep + 1,
          totalCalibration: calibThreshold,
          targetedDifficulty: cand.diff || 2,
          focusCategory: cand.cat,
          reasonText: "Phase 1 Calibration (" + (currentStep+1) + "/" + calibThreshold + "): Learning how you play...",
          reasonCode: "CALIBRATION_BASELINE"
        };
        return cand;
      }

      // PHASE 2: ADAPTATION (Question 5+)
      var currentTier = this.getSkillTier();
      var targetDifficulty = currentTier.level; // 1 to 5
      var formatPreference = null;
      var reasonText = "";
      var reasonCode = "";

      // Rule A: Check Spaced Repetition Queue
      var dueIndex = -1;
      for(var i = 0; i < this.state.spacedRepetitionQueue.length; i++){
        if(currentStep >= this.state.spacedRepetitionQueue[i].dueAtCount){
          dueIndex = i;
          break;
        }
      }
      var spacedRepCat = null;
      if(dueIndex !== -1){
        spacedRepCat = this.state.spacedRepetitionQueue.splice(dueIndex, 1)[0].cat;
        reasonText = "Spaced Repetition: Re-testing " + spacedRepCat + " to verify your defensive recovery.";
        reasonCode = "SPACED_REPETITION";
      }

      // Rule B: 2-3 Wrong in a row -> Drop difficulty, switch to best format/category
      if(this.state.streaks.currentWrong >= (Config.STREAKS.WRONG_DROP_THRESHOLD || 2)){
        targetDifficulty = Math.max(1, targetDifficulty - 1);
        // Find best format where user has > 50% accuracy
        var bestFmt = null, bestFmtAcc = -1;
        for(var f in this.state.formatStats){
          var st = this.state.formatStats[f];
          var acc = st.attempts > 0 ? (st.correct / st.attempts) : 0;
          if(acc > bestFmtAcc){ bestFmtAcc = acc; bestFmt = f; }
        }
        formatPreference = bestFmt || "mcq";
        reasonText = (Config.REASONS && Config.REASONS.DROPPED_DIFFICULTY) || "Dropped difficulty to Level " + targetDifficulty + " and selected familiar " + formatPreference + " format.";
        reasonCode = "DROPPED_DIFFICULTY";
      }
      // Rule C: Fast and correct -> Raise difficulty
      else if(this.state.streaks.currentCorrect >= 2 && this.state.history.length > 0 && this.state.history[this.state.history.length-1].velocity === 'fast'){
        targetDifficulty = Math.min(5, targetDifficulty + 1);
        reasonText = (Config.REASONS && Config.REASONS.FAST_ESCALATION) || "High-velocity accuracy! Escalated challenge to Level " + targetDifficulty + ".";
        reasonCode = "FAST_ESCALATION";
      }
      // Rule D: Slow but correct -> Hold difficulty, favor clear format
      else if(this.state.history.length > 0 && this.state.history[this.state.history.length-1].velocity === 'slow' && this.state.history[this.state.history.length-1].correct){
        formatPreference = "mcq";
        reasonText = (Config.REASONS && Config.REASONS.SLOW_DELIBERATE) || "Holding Level " + targetDifficulty + " difficulty with structured tactical choices.";
        reasonCode = "SLOW_DELIBERATE";
      }

      // Identify weakest and strongest categories for rebalancing
      var weakestCategory = spacedRepCat || null;
      var strongestCategory = null;
      if(!weakestCategory){
        var minAcc = 2.0;
        var maxAcc = -1.0;
        for(var c in this.state.categoryStats){
          var cst = this.state.categoryStats[c];
          var ca = cst.attempts > 0 ? (cst.correct / cst.attempts) : 0.5;
          if(ca < minAcc){ minAcc = ca; weakestCategory = c; }
          if(ca > maxAcc && cst.attempts >= 2){ maxAcc = ca; strongestCategory = c; }
        }
      }

      if(!reasonText){
        if(weakestCategory){
          reasonText = "Focusing cognitive training on developing area: " + weakestCategory + " (Difficulty " + targetDifficulty + ").";
          reasonCode = "CATEGORY_REBALANCE";
        } else {
          reasonText = "Adapting scenario: Level " + targetDifficulty + " (" + currentTier.name + ") threat assessment.";
          reasonCode = "SKILL_MATCH";
        }
      }

      // Score and rank candidates
      var W = (Config.WEIGHTS) || {
        MATCH_DIFFICULTY: 35,
        WEAK_CATEGORY_BOOST: 45,
        STRONG_CATEGORY_PENALTY: -20,
        PREFERRED_FORMAT_BOOST: 25,
        UNPLAYED_BONUS: 30
      };

      var scored = available.map(function(s){
        var sDiff = parseInt(s.diff || s.difficulty || 2, 10);
        var sCat = s.cat || s.category || "";
        var sFmt = s.format || "mcq";
        var score = 0;

        // Difficulty alignment
        var diffDelta = Math.abs(sDiff - targetDifficulty);
        score += Math.max(0, W.MATCH_DIFFICULTY - (diffDelta * 18));

        // Weak category boost
        if(weakestCategory && sCat.toLowerCase().includes(weakestCategory.toLowerCase().split("/")[0].trim())){
          score += W.WEAK_CATEGORY_BOOST;
        }

        // Strong category de-prioritization
        if(strongestCategory && sCat.toLowerCase().includes(strongestCategory.toLowerCase().split("/")[0].trim())){
          score += (W.STRONG_CATEGORY_PENALTY || -20);
        }

        // Preferred format boost
        if(formatPreference && sFmt === formatPreference){
          score += (W.PREFERRED_FORMAT_BOOST || 25);
        }

        // Unplayed boost
        if(completed.indexOf(s.id) === -1){
          score += (W.UNPLAYED_BONUS || 30);
        }

        return { scenario: s, score: score };
      });

      scored.sort(function(a, b){ return b.score - a.score; });
      var chosen = (scored[0] && scored[0].scenario) || available[0];

      chosen.adaptiveMetadata = {
        phase: this.getPhase().phase,
        step: currentStep + 1,
        targetedDifficulty: targetDifficulty,
        focusCategory: weakestCategory || chosen.cat,
        focusFormat: formatPreference || chosen.format || "mcq",
        userSkillRating: this.state.skillRating,
        skillTier: currentTier.name,
        reasonText: reasonText,
        reasonCode: reasonCode
      };

      return chosen;
    },

    // --- SUMMARY FOR RESULTS PAGE ---
    getSummary: function(){
      var hist = this.state.history;
      var total = hist.length;
      var correct = hist.filter(function(h){ return h.correct; }).length;
      var avgTime = total > 0 ? (hist.reduce(function(acc, h){ return acc + h.timeTaken; }, 0) / total) : 0;
      var fastCount = hist.filter(function(h){ return h.velocity === 'fast'; }).length;
      var slowCount = hist.filter(function(h){ return h.velocity === 'slow'; }).length;

      var diffCurve = hist.map(function(h){
        return { step: h.sessionStep, diff: h.diff, rating: h.newRating, correct: h.correct };
      });

      var categoryList = [];
      for(var c in this.state.categoryStats){
        var s = this.state.categoryStats[c];
        categoryList.push({
          category: c,
          attempts: s.attempts,
          correct: s.correct,
          accuracy: s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0,
          avgTime: s.attempts > 0 ? Math.round((s.totalTime / s.attempts) * 10) / 10 : 0
        });
      }
      categoryList.sort(function(a, b){ return a.accuracy - b.accuracy; });

      return {
        username: this.state.username,
        totalQuestions: total,
        correctCount: correct,
        overallAccuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
        avgResponseTime: Math.round(avgTime * 10) / 10,
        fastResponses: fastCount,
        fastCount: fastCount,
        slowResponses: slowCount,
        slowCount: slowCount,
        finalRating: this.state.skillRating,
        skillTier: this.getSkillTier(),
        streaks: this.state.streaks,
        diffCurve: diffCurve,
        difficultyCurve: diffCurve,
        categoryList: categoryList,
        categories: categoryList,
        weakestTopic: categoryList[0] || null,
        strongestTopic: categoryList[categoryList.length - 1] || null
      };
    }
  };

  return AdaptiveEngine;
});
