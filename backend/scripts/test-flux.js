import { Client } from "@gradio/client";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

async function testFlux() {
  try {
    const imagePath = path.resolve("../test-files/room1.jpg");
    const imageBuffer = await readFile(imagePath);

    console.log("Connecting to FLUX Space...");

    const client = await Client.connect(
      "black-forest-labs/FLUX.1-Kontext-Dev"
    );

    console.log("Generating edited image...");

    const result = await client.predict("/infer", {
      input_image: imageBuffer,
      prompt:
  "Change the room's wall color to a soft sage green. Add warm ambient lighting and a few small indoor plants as decoration. These changes must be clearly visible. Keep the original bed, furniture, furniture positions, room layout, doors, windows, camera angle and architecture exactly unchanged. Do not return the original unedited photograph.",
      seed: 0,
      randomize_seed: true,
      guidance_scale: 2.5,
      steps: 28,
    });

    const imageUrl = result.data[0].url;

    console.log("Downloading generated image...");

    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error(`Image download failed: ${response.status}`);
    }

    const imageBufferOutput = Buffer.from(
      await response.arrayBuffer()
    );

    const outputPath = path.resolve(
      "../test-files/flux-edited.webp"
    );

    await writeFile(outputPath, imageBufferOutput);

    console.log("Image successfully saved:", outputPath);
    console.log("Image size:", imageBufferOutput.length, "bytes");

  } catch (error) {
    console.error("FLUX test failed:", error);
  }
}

testFlux();