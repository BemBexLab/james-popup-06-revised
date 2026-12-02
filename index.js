const popupDismissalKey = "james-popup-06-revised:dismissed-day";

function localDayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function initializePopupControls() {
  const checkbox = document.querySelector('[data-ui="hide-popup-today"]');
  const closeButton = document.querySelector('[data-ui="close-popup"]');
  if (!checkbox || !closeButton) return;

  const today = localDayKey();
  try {
    if (localStorage.getItem(popupDismissalKey) === today) {
      checkbox.checked = true;
      document.body.hidden = true;
      return;
    }
    localStorage.removeItem(popupDismissalKey);
  } catch {
    // The controls still work for this page if browser storage is unavailable.
  }

  checkbox.addEventListener("change", () => {
    try {
      if (checkbox.checked) {
        localStorage.setItem(popupDismissalKey, localDayKey());
      } else {
        localStorage.removeItem(popupDismissalKey);
      }
    } catch {
      // Keep the checkbox usable even when browser storage is unavailable.
    }
  });

  closeButton.addEventListener("click", () => {
    if (checkbox.checked) {
      try {
        localStorage.setItem(popupDismissalKey, localDayKey());
      } catch {
        // Closing the current popup does not depend on browser storage.
      }
    }
    document.body.hidden = true;
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePopupControls, { once: true });
} else {
  initializePopupControls();
}

document.addEventListener("alpine:init", () => {
  Alpine.directive("image", (element, { expression }, { evaluateLater, effect, cleanup }) => {
    const readSource = evaluateLater(expression);
    const frame = element.parentElement;
    let revision = 0;

    effect(() => readSource((source) => {
      const currentRevision = ++revision;
      frame.dataset.state = source ? "loading" : "empty";
      frame.setAttribute("aria-busy", String(Boolean(source)));
      element.removeAttribute("src");
      if (!source) return;

      // Decode before revealing; ignore results from an earlier slide selection.
      const pending = new Image();
      pending.onload = async () => {
        if (currentRevision !== revision) return;
        try {
          element.src = source;
          await element.decode();
          if (currentRevision !== revision) return;
          frame.dataset.state = "loaded";
        } catch {
          if (currentRevision !== revision) return;
          frame.dataset.state = "error";
          element.removeAttribute("src");
        }
        frame.setAttribute("aria-busy", "false");
      };
      pending.onerror = () => {
        if (currentRevision !== revision) return;
        frame.dataset.state = "error";
        frame.setAttribute("aria-busy", "false");
      };
      pending.src = source;
    }));
    cleanup(() => { revision += 1; });
  });

  Alpine.data("danceBattle", () => ({
    activeTeamId: "",
    subscriptions: {},
    stats: [],
    teams: [],
    availableTeams: [],
    battleDocument: {},
    async init() {
      try {
        const response = await fetch("dummy.json");
        if (!response.ok) throw new Error(`Battle data request failed: ${response.status}`);
        const data = await response.json();
        this.stats = data.stats;
        this.teams = data.teams.slice(0, 5);
        const thumbnail = data.teams[1]?.thumbnail ?? data.teams[1]?.image;
        this.availableTeams = data.teams
          .slice(1, 8)
          .map((team) => ({ ...team, thumbnail }));
        this.activeTeamId = this.teams[1]?.id ?? "";
        this.battleDocument = data.document;
      } catch (error) {
        console.error("Could not load battle overview data.", error);
      }
    },
    selectTeam(id) {
      const team = this.availableTeams.find((candidate) => candidate.id === id);
      if (!team) return;
      this.activeTeamId = id;
      const nextTeams = [...this.teams];
      const alreadyAssignedAt = nextTeams.findIndex((candidate) => candidate.id === id);
      if (alreadyAssignedAt > 1) nextTeams[alreadyAssignedAt] = nextTeams[1];
      nextTeams[1] = team;
      this.teams = nextTeams;
    },
    changeTeam(direction) {
      if (!this.availableTeams.length) return;
      const currentIndex = this.availableTeams.findIndex(
        (team) => team.id === this.activeTeamId,
      );
      const nextIndex =
        (currentIndex + direction + this.availableTeams.length) %
        this.availableTeams.length;
      this.selectTeam(this.availableTeams[nextIndex].id);
    },
    toggleSubscription(id, button) {
      this.subscriptions[id] = !this.subscriptions[id];
      // Restart feedback on rapid clicks without queuing animations.
      button.getAnimations().forEach((animation) => animation.cancel());
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      button.animate(
        this.subscriptions[id]
          ? [
              { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(255, 211, 52, 0.5)" },
              { transform: "scale(0.94)", offset: 0.18 },
              { transform: "scale(1.07)", offset: 0.5 },
              { transform: "scale(1)", boxShadow: "0 0 0 10px rgba(255, 211, 52, 0)" },
            ]
          : [
              { transform: "scale(1)" },
              { transform: "scale(0.96)" },
              { transform: "scale(1)" },
            ],
        {
          duration: this.subscriptions[id] ? 480 : 220,
          easing: "ease-out",
        },
      );
    },
    openDetails(event) {
      this.returnFocus = event.currentTarget;
      this.$refs.details.showModal();
      document.body.style.overflow = "hidden";
    },
    closeDetails() {
      if (!this.$refs.details.open) return;
      this.$refs.details.close();
      document.body.style.overflow = "";
      this.returnFocus?.focus();
    },
  }));
});
