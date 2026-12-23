$("#demoOff").onclick = () => $("#sampleBtn").click();
const demoRender = render;
render = function () {
  demoRender();
  $("#demoBar").hidden = !hasSample();
};
runRepeats();
render();
