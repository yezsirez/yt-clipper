const slider = document.getElementById("slider");

noUiSlider.create(slider, {
  start: [0, 3200],
  connect: true,
  range: {
    min: 0,
    max: 14400
  }
});

slider.noUiSlider.on("update", (values) => {

  document.getElementById("startLabel").innerText =
    formatTime(values[0]);

  document.getElementById("endLabel").innerText =
    formatTime(values[1]);

});

function formatTime(seconds) {

  seconds = Math.floor(seconds);

  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor(seconds / 60) % 60;
  const secs = seconds % 60;

  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

document.getElementById("downloadBtn")
.addEventListener("click", async () => {

  const url =
    document.getElementById("url").value;

  const values =
    slider.noUiSlider.get();

  const start =
    formatTime(values[0]);

  const end =
    formatTime(values[1]);

  const response = await fetch(
    "https://yt-clipper-nrvb.onrender.com/clip",
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json"
      },
      body: JSON.stringify({
        url,
        start,
        end
      })
    }
  );

  const blob = await response.blob();

  const a = document.createElement("a");

  a.href = URL.createObjectURL(blob);

  a.download = "clip.mp4";

  a.click();

  a.remove();
});
