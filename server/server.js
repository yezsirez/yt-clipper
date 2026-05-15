const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;

if (!fs.existsSync("downloads")) {
  fs.mkdirSync("downloads");
}

app.post("/clip", async (req, res) => {
  const { url, start, end } = req.body;

  const id = Date.now();

  const rawVideo = `downloads/raw-${id}.mp4`;
  const clippedVideo = `downloads/clip-${id}.mp4`;

  try {
    // Download highest quality
    const downloadCmd =
      `yt-dlp -f "bv*+ba/b" -o "${rawVideo}" "${url}"`;

    exec(downloadCmd, (downloadErr) => {
      if (downloadErr) {
        console.log(downloadErr);
        return res.status(500).json({
          error: "Download failed"
        });
      }

      // Trim clip
      const ffmpegCmd =
        `ffmpeg -ss ${start} -to ${end} -i "${rawVideo}" -c copy "${clippedVideo}"`;

      exec(ffmpegCmd, (ffmpegErr) => {
        if (ffmpegErr) {
          console.log(ffmpegErr);
          return res.status(500).json({
            error: "Clip failed"
          });
        }

        res.download(clippedVideo, () => {
          fs.unlinkSync(rawVideo);
          fs.unlinkSync(clippedVideo);
        });
      });
    });

  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});