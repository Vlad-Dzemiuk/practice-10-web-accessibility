const WEEKDAYS_UA = [
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "П’ятниця",
  "Субота",
  "Неділя",
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundToStep(value, step) {
  if (step <= 0) return value;
  return Math.round(value / step) * step;
}

function initSlider(root, config) {
  const track = root.querySelector("[data-slider-track]");
  const thumb = root.querySelector("[data-slider-thumb]");
  const valueLine = root.querySelector("[data-slider-value] span");

  if (!track || !thumb || !valueLine) return;

  let currentValue = Number(thumb.getAttribute("aria-valuenow"));
  if (!Number.isFinite(currentValue)) currentValue = config.min;

  function setValue(nextValue) {
    const stepped = roundToStep(nextValue, config.step);
    const v = clamp(stepped, config.min, config.max);
    currentValue = v;

    const ratio = (v - config.min) / (config.max - config.min);
    const percent = ratio * 100;
    thumb.style.left = `${percent}%`;
    thumb.style.transform = "translate(-50%, -50%)";

    thumb.setAttribute("aria-valuenow", String(v));

    if (config.getValueText) {
      const text = config.getValueText(v);
      thumb.setAttribute("aria-valuetext", text);
      valueLine.textContent = text;
    } else {
      valueLine.textContent = `${v}%`;
    }
  }

  function valueFromClientX(clientX) {
    const rect = track.getBoundingClientRect();
    const x = clamp(clientX - rect.left, 0, rect.width);
    const ratio = rect.width === 0 ? 0 : x / rect.width;
    return config.min + ratio * (config.max - config.min);
  }

  track.addEventListener("click", (e) => {
    setValue(valueFromClientX(e.clientX));
  });

  thumb.addEventListener("keydown", (e) => {
    const pageStep = Number.isFinite(config.pageStep) ? config.pageStep : config.step;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        setValue(currentValue + config.step);
        e.preventDefault();
        break;
      case "ArrowLeft":
      case "ArrowDown":
        setValue(currentValue - config.step);
        e.preventDefault();
        break;
      case "PageUp":
        setValue(currentValue + pageStep);
        e.preventDefault();
        break;
      case "PageDown":
        setValue(currentValue - pageStep);
        e.preventDefault();
        break;
      case "Home":
        setValue(config.min);
        e.preventDefault();
        break;
      case "End":
        setValue(config.max);
        e.preventDefault();
        break;
      default:
        break;
    }
  });

  if (config.enableDrag) {
    let dragging = false;

    thumb.addEventListener("pointerdown", (e) => {
      dragging = true;
      thumb.setPointerCapture(e.pointerId);
      setValue(valueFromClientX(e.clientX));
      e.preventDefault();
    });

    thumb.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      setValue(valueFromClientX(e.clientX));
      e.preventDefault();
    });

    thumb.addEventListener("pointerup", (e) => {
      dragging = false;
      try {
        thumb.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      e.preventDefault();
    });

    thumb.addEventListener("pointercancel", () => {
      dragging = false;
    });
  }

  setValue(currentValue);
}

function initThemeSwitch() {
  const el = document.querySelector('[data-switch="theme"]');
  if (!el) return;

  function setChecked(isChecked) {
    const next = Boolean(isChecked);
    el.setAttribute("aria-checked", next ? "true" : "false");
    el.setAttribute("data-checked", next ? "true" : "false");
    document.body.classList.toggle("theme-dark", next);
  }

  function toggle() {
    const current = el.getAttribute("aria-checked") === "true";
    setChecked(!current);
  }

  el.addEventListener("click", () => {
    toggle();
  });

  el.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      toggle();
      e.preventDefault();
    }
  });

  setChecked(el.getAttribute("aria-checked") === "true");
}

function initSettingsSwitches() {
  const status = document.querySelector("[data-settings-status]");

  function showStatus(message) {
    if (!status) return;
    status.textContent = message;
    window.clearTimeout(showStatus._t);
    showStatus._t = window.setTimeout(() => {
      status.textContent = "";
    }, 1200);
  }
  showStatus._t = 0;

  function initOne(name) {
    const el = document.querySelector(`[data-switch="${name}"]`);
    if (!el) return;

    function setChecked(isChecked) {
      const next = Boolean(isChecked);
      el.setAttribute("aria-checked", next ? "true" : "false");
      el.setAttribute("data-checked", next ? "true" : "false");
    }

    function toggle() {
      const current = el.getAttribute("aria-checked") === "true";
      setChecked(!current);
      showStatus("Налаштування збережено");
    }

    el.addEventListener("click", () => toggle());
    el.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        toggle();
        e.preventDefault();
      }
    });

    setChecked(el.getAttribute("aria-checked") === "true");
  }

  initOne("notifications");
  initOne("sound");
  initOne("vibration");
}

document.addEventListener("DOMContentLoaded", () => {
  const volume = document.querySelector('[data-slider="volume"]');
  if (volume) {
    const min = 0;
    const max = 100;
    const step = 1;
    const pageStep = 10;

    initSlider(volume, { min, max, step, pageStep, enableDrag: true });
  }

  const weekday = document.querySelector('[data-slider="weekday"]');
  if (weekday) {
    initSlider(weekday, {
      min: 1,
      max: 7,
      step: 1,
      pageStep: 2,
      getValueText: (v) => WEEKDAYS_UA[clamp(v, 1, 7) - 1],
      enableDrag: true,
    });
  }

  initThemeSwitch();
  initSettingsSwitches();
});

