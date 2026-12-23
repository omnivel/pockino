(() => {
  const sw = document.getElementById("advSwitch"),
    set = (v) => {
      document.body.classList.toggle("simple", !v);
      sw.checked = v;
      try {
        localStorage.setItem("pockino-adv2", v ? "1" : "0");
      } catch (e) {}
    };
  let on = true;
  try {
    on = localStorage.getItem("pockino-adv2") !== "0";
  } catch (e) {}
  set(on);
  sw.onchange = () => {
    set(sw.checked);
    document.querySelector("[data-view=dashboard]").click();
  };
})();
