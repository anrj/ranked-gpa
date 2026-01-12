function gpaToRank(gpa) {
  const tiers = [
    { name: "Challenger", minGpa: 4.0, divisions: ["I"] },
    { name: "Grandmaster", minGpa: 3.9, divisions: ["I"] },
    { name: "Master", minGpa: 3.8, divisions: ["I"] },
    { name: "Diamond", minGpa: 3.7, divisions: ["IV", "III", "II", "I"] },
    { name: "Emerald", minGpa: 3.5, divisions: ["IV", "III", "II", "I"] },
    { name: "Platinum", minGpa: 3.2, divisions: ["IV", "III", "II", "I"] },
    { name: "Gold", minGpa: 2.8, divisions: ["IV", "III", "II", "I"] },
    { name: "Silver", minGpa: 2.3, divisions: ["IV", "III", "II", "I"] },
    { name: "Bronze", minGpa: 1.8, divisions: ["IV", "III", "II", "I"] },
    { name: "Iron", minGpa: 0, divisions: ["IV", "III", "II", "I"] },
  ];

  let tier = tiers.find((t) => gpa >= t.minGpa);

  if (!tier) {
    tier = tiers[tiers.length - 1];
  }

  let rankName;
  if (tier.divisions.length > 1) {
    const nextTier = tiers[tiers.indexOf(tier) - 1];
    const gpaRange = (nextTier ? nextTier.minGpa : 4.0) - tier.minGpa;
    const gpaPerDivision = gpaRange / tier.divisions.length;
    // Ensure division index is within bounds
    const divisionIndex = Math.max(
      0,
      Math.min(
        Math.floor((gpa - tier.minGpa) / gpaPerDivision),
        tier.divisions.length - 1,
      ),
    );
    const division = tier.divisions[divisionIndex];
    rankName = `${tier.name} ${division}`;
  } else {
    rankName = tier.name;
  }

  const imageName = `emblem-${tier.name.toLowerCase()}.png`;

  return { rankName, imageName };
}

function alterGpaDiv() {
  const xPath =
    "/html/body/app-root/div[2]/personal-data-component/div/div/div[1]/div[3]/div";
  const gpaDivXpath =
    "/html/body/app-root/div[2]/personal-data-component/div/div/div[1]/div[3]/div/div[1]";

  const container = document.evaluate(
    xPath,
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
    null,
  ).singleNodeValue;
  const gpaDiv = document.evaluate(
    gpaDivXpath,
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
    null,
  ).singleNodeValue;

  if (
    container &&
    gpaDiv &&
    !container.querySelector(".ranked-lms-container")
  ) {
    const gpaText = gpaDiv.textContent.trim();
    const gpa = parseFloat(gpaText);

    if (!isNaN(gpa)) {
      const { rankName, imageName } = gpaToRank(gpa);

      container.innerHTML = "";

      const rankedContainer = document.createElement("div");
      rankedContainer.className = "ranked-lms-container";

      const emblem = document.createElement("img");
      emblem.src = chrome.runtime.getURL(`images/${imageName}`);

      const rankNameDiv = document.createElement("div");
      rankNameDiv.className = "ranked-lms-rank-name";
      rankNameDiv.textContent = rankName;

      const lpDiv = document.createElement("div");
      lpDiv.className = "ranked-lms-lp";
      lpDiv.textContent = `${gpa.toFixed(2)} LP`;

      rankedContainer.appendChild(emblem);
      rankedContainer.appendChild(rankNameDiv);
      rankedContainer.appendChild(lpDiv);

      container.appendChild(rankedContainer);
    }
  }
}

const observer = new MutationObserver((mutationsList, observer) => {
  for (const mutation of mutationsList) {
    if (mutation.type === "childList") {
      alterGpaDiv();
    }
  }
});

observer.observe(document.body, { childList: true, subtree: true });

alterGpaDiv();
