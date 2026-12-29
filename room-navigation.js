(() => {
  "use strict";

  const room = document.getElementById("stage");
  const panels = document.getElementById("panels");

  if (!room || !panels) return;

  const dock = document.querySelector(
    ".dock, #dock, .bottom-nav, nav[aria-label='Main navigation']"
  );

  const roomButton = document.createElement("button");
  roomButton.type = "button";
  roomButton.className = "pippin-back-room";
  roomButton.textContent = "← BACK TO ROOM";
  roomButton.addEventListener("click", showRoom);

  function showRoom() {
    document.body.dataset.screen = "home";
    room.hidden = false;
    panels.hidden = true;

    if (dock) dock.hidden = false;

    roomButton.remove();
    window.scrollTo({ top: 0, behavior: "smooth" });

    window.dispatchEvent(new CustomEvent("pippin:roomopen"));
  }

  function showSection(view) {
    if (!view || view === "home") {
      showRoom();
      return;
    }

    room.hidden = true;
    panels.hidden = false;

    if (dock) dock.hidden = false;

    if (!roomButton.isConnected) {
      panels.prepend(roomButton);
    }

    window.dispatchEvent(
      new CustomEvent("pippin:sectionopen", {
        detail: { view }
      })
    );
  }

  function syncNavigation() {
    const active = document.body.dataset.screen || "home";

    if (active === "home") {
      room.hidden = false;
      panels.hidden = true;
      roomButton.remove();
    } else {
      showSection(active);
    }
  }

  document.addEventListener("click", event => {
    const button = event.target.closest(
      "[data-screen], [data-view], [data-tab]"
    );

    if (!button) return;

    const view =
      button.dataset.screen ||
      button.dataset.view ||
      button.dataset.tab;

    if (view) {
      requestAnimationFrame(syncNavigation);
    }
  });

  window.PippinNavigation = {
    showRoom,
    showSection,
    sync: syncNavigation
  };

  syncNavigation();
})();
