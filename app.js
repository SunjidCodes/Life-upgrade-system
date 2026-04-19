//Initial Setup 

const initialStats = [
  "Physical", "Intelligence", "Focus", "Will-power",
  "Coding", "Presence", "Charisma", "Confidence"
];

// Initialize or load stats
let stats = JSON.parse(localStorage.getItem("stats")) || {};
initialStats.forEach(stat => {
  if (!stats[stat]) stats[stat] = { level: 1, exp: 0 };
});
saveStats();

// Initialize or load quests
let quests = JSON.parse(localStorage.getItem("quests")) || [];
saveQuests();

// Utility Functions 

function saveStats() {
  localStorage.setItem("stats", JSON.stringify(stats));
}

function saveQuests() {
  localStorage.setItem("quests", JSON.stringify(quests));
}

function requiredExp(level) {
  return Math.floor(100 * Math.pow(1.05, level - 1));
}

function calculateOverallLevel() {
  const totalLevels = Object.values(stats).reduce((sum, stat) => sum + stat.level, 0);
  return Math.floor(totalLevels / initialStats.length);
}

function determineRank(overallLevel) {
  const ranks = [
    "Novice", "Apprentice", "Adept", "Journeyman", "Specialist",
    "Elite", "Veteran", "Champion", "Warden", "Commander",
    "Master", "Grandmaster", "Mythic", "Ascendant", "Paragon",
    "Overlord", "Demigod", "Eternal", "Voidborn", "Omniscient"
  ];

  if (overallLevel < 1) return "Unranked";
  if (overallLevel > 100) return "Omniscient";
  const index = Math.floor((overallLevel - 1) / 5);
  return ranks[index];
}

// UI Update Functions 

function updateStatsDisplay() {
  const statsContainer = document.getElementById("stats-container");
  if (!statsContainer) return;

  statsContainer.innerHTML = "";
  initialStats.forEach(stat => {
    const statData = stats[stat];
    const expNeeded = requiredExp(statData.level);
    const expPercent = Math.min((statData.exp / expNeeded) * 100, 100);

    const card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = `
      <h3>${stat}</h3>
      <p>Level: ${statData.level}</p>
      
      <p>EXP: ${statData.exp} / ${expNeeded}</p>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${expPercent}%"></div>
      </div>
    `;
    statsContainer.appendChild(card);
  });

  const overallLevel = calculateOverallLevel();
  const rank = determineRank(overallLevel);
  const overallLevelElem = document.getElementById("overall-level");
  const rankElem = document.getElementById("rank");
  if (overallLevelElem) overallLevelElem.textContent = overallLevel;
  if (rankElem) rankElem.textContent = rank;
}

function updateQuestsDisplay() {
  const container = document.getElementById("quests-container");
  if (!container) return;

  container.innerHTML = "";
  quests.forEach((quest, index) => {
    const card = document.createElement("div");
    card.className = "quest-card";
    card.innerHTML = `
      <p><strong>${quest.description}</strong></p>
      <p>Stat: ${quest.stat}</p>
      <p>EXP: ${quest.exp}</p>
      <button class="done-btn">Done</button>
      <button class="fail-btn">Failed</button>
    `;

    card.querySelector(".done-btn").onclick = () => {
      gainExp(quest.stat, quest.exp);
      quests.splice(index, 1);
      saveQuests();
      updateStatsDisplay();
      updateQuestsDisplay();
    };

    card.querySelector(".fail-btn").onclick = () => {
      loseExp(quest.stat, Math.floor(quest.exp * 0.5));
      quests.splice(index, 1);
      saveQuests();
      updateStatsDisplay();
      updateQuestsDisplay();
    };

    container.appendChild(card);
  });
}

// === EXP Mechanics ===

function gainExp(stat, amount) {
  let statObj = stats[stat];
  if (!statObj) return;

  let leveledUp = false;

  statObj.exp += amount;

  while (statObj.exp >= requiredExp(statObj.level)) {
    statObj.exp -= requiredExp(statObj.level);
    statObj.level += 1;
    leveledUp = true;
  }

  saveStats();
  updateStatsDisplay();

  // Trigger animation if leveled up
  if (leveledUp) {
    const cards = document.querySelectorAll(".stat-card");
    cards.forEach(card => {
      if (card.querySelector("h3").textContent === stat) {
        const msg = document.createElement("div");
        msg.className = "level-up-msg";
        msg.textContent = "LEVEL UP!";
        card.appendChild(msg);

        setTimeout(() => msg.remove(), 2000);
      }
    });
  }
}


function loseExp(stat, amount) {
  let statObj = stats[stat];
  if (!statObj) return;

  statObj.exp -= amount;

  while (statObj.exp < 0 && statObj.level > 1) {
    statObj.level -= 1;
    statObj.exp += requiredExp(statObj.level);
  }

  statObj.exp = Math.max(0, statObj.exp);
  saveStats();
}

// === Quest Form Handling ===

document.addEventListener("DOMContentLoaded", () => {
  updateStatsDisplay();
  updateQuestsDisplay();

  const form = document.getElementById("quest-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const desc = document.getElementById("quest-desc").value.trim();
      const stat = document.getElementById("quest-stat").value;
      const exp = parseInt(document.getElementById("quest-exp").value, 10);

      if (desc && stat && exp > 0) {
        quests.push({ description: desc, stat, exp });
        saveQuests();
        updateQuestsDisplay();
        form.reset();
      }
    });
  }
});
// Initialize Radar Chart
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("statsRadarChart");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    // initialize Chart.js here
  }
});
const statsRadarChart = new Chart(ctx, {
  type: 'radar',
  data: {
    labels: ['Physical', 'Intelligence', 'Focus', 'Will-power', 'Trading', 'Coding', 'Presence', 'Charisma', 'Confidence'],
    datasets: [{
      label: 'Stat Levels',
      data: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      backgroundColor: 'rgba(0, 217, 255, 0.2)',
      borderColor: '#00d9ff',
      borderWidth: 2
    }]
  },
  options: {
    responsive: true,
    scales: {
      r: {
        beginAtZero: true,
        max: 100
      }
    }
  }
});

// Function to update chart data
function updateRadarChart(stats) {
  statsRadarChart.data.datasets[0].data = [
    stats.Physical.level,
    stats.Intelligence.level,
    stats.Focus.level,
    stats['Will-power'].level,
    stats.Trading.level,
    stats.Coding.level,
    stats.Presence.level,
    stats.Charisma.level,
    stats.Confidence.level
  ];
  statsRadarChart.update();
}

// Function to update progress bar
function updateProgressBar(statName, exp, level) {
  const required = requiredExp(level);
  const percentage = (exp / required) * 100;
  document.getElementById(`${statName.toLowerCase()}Progress`).style.width = `${percentage}%`;
}

// Function to trigger level-up animation
function triggerLevelUpAnimation(statCard) {
  const msg = document.createElement('div');
  msg.className = 'level-up-msg';
  msg.textContent = 'LEVEL UP!';
  statCard.appendChild(msg);
  setTimeout(() => msg.remove(), 2000);
}

const achievements = {
  Physical: {
    3: "Ironbody Initiate",
    5: "Steelborn",
    10: "Titan's Discipline",
    15: "Unbreakable Vanguard",
    20: "God of Might"
  },
  Intelligence: {
    3: "Quick Thinker",
    5: "Mentalist",
    10: "Archsage",
    15: "Neural Architect",
    20: "Mind Over Reality"
  },
  Focus: {
    3: "Sharp Eye",
    5: "Keen Observer",
    10: "Flowmaster",
    15: "Time-Locker",
    20: "Zenith Visionary"
  },
  "Will-power": {
    3: "Stubborn Flame",
    5: "Iron Will",
    10: "Soulbound",
    15: "Unyielding Force",
    20: "Indomitable Soul"
  },
  Trading: {
    3: "Street Haggler",
    5: "Market Tactician",
    10: "Silver Tongue",
    15: "Wealth Weaver",
    20: "Merchant King"
  },
  Coding: {
    3: "Script Novice",
    5: "Code Crafter",
    10: "Architect of Logic",
    15: "Digital Alchemist",
    20: "Cyber Deity"
  },
  Presence: {
    3: "Noticeable",
    5: "Room Turner",
    10: "Aura Emitter",
    15: "Social Eclipse",
    20: "Walking Legend"
  },
  Charisma: {
    3: "Smooth Talker",
    5: "Magnetic Voice",
    10: "Crowd Commander",
    15: "Charmer of Kings",
    20: "Sovereign Presence"
  },
  Confidence: {
    3: "Sure Stepper",
    5: "Fearless Heart",
    10: "Limit Breaker",
    15: "Voice of Destiny",
    20: "Avatar of Assurance"
  }
};

function getLatestAchievement(statName, level) {
  const statAchievements = achievements[statName] || {};
  const unlocked = Object.entries(statAchievements)
    .filter(([lvl, _]) => parseInt(lvl) <= level)
    .map(([_, name]) => name);

  return unlocked.length > 0 ? unlocked[unlocked.length - 1] : "";
}


