import sharp from "sharp";
import { statSync } from "fs";
import { join, extname, basename } from "path";

const publicDir = "D:/PROJECTS/assignment-generator/public";
const outputDir = "D:/PROJECTS/assignment-generator/public";

const imageFiles = ["assigncraft-logo.png", "devloks-favicon.png", "favicon.png", "icon-192.png", "icon-512.png", "manav-rabadiya.jpeg"];

async function convertToWebP(inputFile, outputFile, quality = 80) {
  try {
    const inputPath = join(publicDir, inputFile);
    const outputPath = join(outputDir, outputFile);
    
    const stats = statSync(inputPath);
    const sizeKB = (stats.size / 1024).toFixed(1);
    
    await sharp(inputPath)
      .webp({ quality, effort: 6 })
      .toFile(outputPath);
    
    const outStats = statSync(outputPath);
    const outSizeKB = (outStats.size / 1024).toFixed(1);
    const savings = ((1 - outStats.size / stats.size) * 100).toFixed(1);
    
    console.log(`✅ ${inputFile} (${sizeKB} KB) → ${outputFile} (${outSizeKB} KB) [${savings}% smaller]`);
  } catch (error) {
    console.error(`❌ Failed to convert ${inputFile}:`, error.message);
  }
}

async function main() {
  console.log("Converting images to WebP...\n");
  
  for (const file of imageFiles) {
    const ext = extname(file);
    const name = basename(file, ext);
    await convertToWebP(file, `${name}.webp`);
  }
  
  console.log("\n✅ All conversions complete!");
}

main();