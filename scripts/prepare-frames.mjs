/**
 * Prepare optimized VIXEN frame sequences.
 * Original source images are never modified or deleted.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const DESKTOP = { width: 1600, quality: 78 };
const MOBILE = { width: 960, quality: 72 };
const SIMILARITY_THRESHOLD = 6.5;

const REQUESTED_SOURCES = {
  heroClip2: path.join(ROOT, "frames", "hero section", "clip 2"),
  heroClip3: path.join(ROOT, "frames", "hero section", "clip 3"),
  dismantle: path.join(ROOT, "frames", "dismantle"),
};

const FALLBACK_SOURCES = {
  heroClip2: path.join(ROOT, "public", "clip-2-frames"),
  heroClip3: path.join(ROOT, "public", "clip-3-frames"),
  dismantle: path.join(ROOT, "public", "e1-e2-clip-frames"),
};

const CLIP1_RECOVERY_DIRS = [
  path.join(ROOT, "public", "assets", "frames", "_clip1-recover"),
  path.join(ROOT, "public", "assets", "frames", "hero-mobile"),
];

const OUTPUT = {
  hero: path.join(ROOT, "public", "assets", "frames", "hero"),
  heroMobile: path.join(ROOT, "public", "assets", "frames", "hero-mobile"),
  dismantle: path.join(ROOT, "public", "assets", "frames", "dismantle"),
  dismantleMobile: path.join(ROOT, "public", "assets", "frames", "dismantle-mobile"),
  images: path.join(ROOT, "public", "assets", "images"),
};

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"]);

function naturalCompare(a, b) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

async function exists(dir) {
  try {
    const stat = await fs.stat(dir);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

async function listImages(dir) {
  const entries = await fs.readdir(dir);
  return entries
    .filter((name) => IMAGE_EXT.has(path.extname(name).toLowerCase()))
    .sort(naturalCompare)
    .map((name) => path.join(dir, name));
}

async function meanAbsDiff(fileA, fileB) {
  const size = 96;
  const [a, b] = await Promise.all([
    sharp(fileA).resize(size, size, { fit: "fill" }).removeAlpha().raw().toBuffer(),
    sharp(fileB).resize(size, size, { fit: "fill" }).removeAlpha().raw().toBuffer(),
  ]);
  let total = 0;
  for (let i = 0; i < a.length; i += 1) {
    total += Math.abs(a[i] - b[i]);
  }
  return total / a.length;
}

async function resolveSource(key, report) {
  const requested = REQUESTED_SOURCES[key];
  if (await exists(requested)) {
    report.sources[key] = requested;
    return requested;
  }

  report.missing.push(requested);

  const fallback = FALLBACK_SOURCES[key];
  if (await exists(fallback)) {
    report.sources[key] = fallback;
    report.fallbacks[key] = fallback;
    return fallback;
  }

  if (key === "heroClip1") {
    for (const recoveryDir of CLIP1_RECOVERY_DIRS) {
      if (!(await exists(recoveryDir))) continue;
      const recovered = (await listImages(recoveryDir)).slice(0, 20);
      if (recovered.length) {
        report.sources[key] = recoveryDir;
        report.fallbacks[key] = recoveryDir;
        return recoveryDir;
      }
    }
  }

  report.unavailable.push(key);
  return null;
}

async function emptyDir(dir) {
  await fs.mkdir(dir, { recursive: true });
  const entries = await fs.readdir(dir);
  await Promise.all(entries.map((name) => fs.unlink(path.join(dir, name))));
}

async function writeFrame(src, dest, width, quality) {
  await sharp(src)
    .rotate()
    .resize({ width, withoutEnlargement: false })
    .webp({ quality, effort: 5 })
    .toFile(dest);
}

async function folderSize(dir) {
  try {
    const files = await fs.readdir(dir);
    let bytes = 0;
    for (const file of files) {
      const stat = await fs.stat(path.join(dir, file));
      bytes += stat.size;
    }
    return { files: files.length, bytes };
  } catch {
    return { files: 0, bytes: 0 };
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function processSequence(files, desktopDir, mobileDir) {
  await emptyDir(desktopDir);
  await emptyDir(mobileDir);

  for (let i = 0; i < files.length; i += 1) {
    const n = String(i + 1).padStart(4, "0");
    const name = `frame_${n}.webp`;
    await writeFrame(files[i], path.join(desktopDir, name), DESKTOP.width, DESKTOP.quality);
    await writeFrame(files[i], path.join(mobileDir, name), MOBILE.width, MOBILE.quality);
  }
}

async function prepareGallery() {
  await fs.mkdir(OUTPUT.images, { recursive: true });

  const gallery = [
    {
      src: path.join(ROOT, "public", "Yellow Vixen Bicycle With Red Taillight.png"),
      dest: "vixen-master.webp",
    },
    {
      src: path.join(ROOT, "public", "vixen-bicycle-1.png"),
      dest: "vixen-front.webp",
    },
    {
      src: path.join(ROOT, "public", "vixen-bicycle-4.png"),
      dest: "vixen-side.webp",
    },
    {
      src: path.join(ROOT, "public", "assets", "frames", "_clip1-recover", "frame_0001.webp"),
      dest: "vixen-rear.webp",
    },
    {
      src: path.join(ROOT, "public", "vixen-bicycle-3.png"),
      dest: "vixen-rear-quarter.webp",
    },
    {
      src: path.join(ROOT, "public", "e2.png"),
      dest: "vixen-exploded.webp",
    },
    {
      src: path.join(ROOT, "public", "VIXEN-bike.png"),
      dest: "vixen-dual.webp",
    },
  ];

  for (const item of gallery) {
    try {
      await fs.access(item.src);
      await sharp(item.src)
        .rotate()
        .resize({ width: 1920, withoutEnlargement: true })
        .webp({ quality: 82, effort: 5 })
        .toFile(path.join(OUTPUT.images, item.dest));
    } catch {
      console.warn(`Gallery source missing: ${item.src}`);
    }
  }

  const ogSrc = path.join(ROOT, "public", "Yellow Vixen Bicycle With Red Taillight.png");
  try {
    await sharp(ogSrc)
      .resize({ width: 1200, height: 630, fit: "cover" })
      .webp({ quality: 80 })
      .toFile(path.join(OUTPUT.images, "og-vixen.webp"));
  } catch {
    console.warn("Open Graph source image missing.");
  }
}

async function main() {
  const report = {
    missing: [],
    unavailable: [],
    sources: {},
    fallbacks: {},
    duplicatesRemoved: [],
    heroFrames: 0,
    dismantleFrames: 0,
  };

  const clip1Dir = await resolveSource("heroClip1", report);
  const clip2Dir = await resolveSource("heroClip2", report);
  const clip3Dir = await resolveSource("heroClip3", report);
  const dismantleDir = await resolveSource("dismantle", report);

  let heroFiles = [];

  const clipDirs = [clip1Dir, clip2Dir, clip3Dir].filter(Boolean);
  if (clipDirs.length) {
    const clips = [];
    for (const dir of clipDirs) {
      let images = await listImages(dir);
      if (dir === CLIP1_RECOVERY_DIRS[1]) {
        images = images.slice(0, 20);
      }
      clips.push(images);
    }

    heroFiles = [...clips[0]];

    for (let c = 1; c < clips.length; c += 1) {
      const nextClip = [...clips[c]];
      while (heroFiles.length && nextClip.length) {
        const diff = await meanAbsDiff(heroFiles[heroFiles.length - 1], nextClip[0]);
        if (diff <= SIMILARITY_THRESHOLD) {
          report.duplicatesRemoved.push({
            boundary: `clip ${c} → clip ${c + 1}`,
            skipped: path.basename(nextClip[0]),
            meanAbsDiff: Number(diff.toFixed(3)),
          });
          nextClip.shift();
        } else {
          break;
        }
      }
      heroFiles.push(...nextClip);
    }

    await processSequence(heroFiles, OUTPUT.hero, OUTPUT.heroMobile);
    report.heroFrames = heroFiles.length;
  } else {
    console.error("Hero source clips incomplete. No fake frames will be generated.");
  }

  if (dismantleDir) {
    const dismantleFiles = await listImages(dismantleDir);
    await processSequence(dismantleFiles, OUTPUT.dismantle, OUTPUT.dismantleMobile);
    report.dismantleFrames = dismantleFiles.length;
  } else {
    console.error("Dismantle source directory missing. No fake frames will be generated.");
  }

  await prepareGallery();

  const sizes = {
    hero: await folderSize(OUTPUT.hero),
    heroMobile: await folderSize(OUTPUT.heroMobile),
    dismantle: await folderSize(OUTPUT.dismantle),
    dismantleMobile: await folderSize(OUTPUT.dismantleMobile),
  };

  const manifest = {
    generatedAt: new Date().toISOString(),
    heroFrameCount: report.heroFrames,
    dismantleFrameCount: report.dismantleFrames,
    sources: report.sources,
    missingRequestedDirectories: report.missing,
    fallbacks: report.fallbacks,
    duplicatesRemoved: report.duplicatesRemoved,
    sizes,
  };

  await fs.mkdir(path.join(ROOT, "src", "config"), { recursive: true });
  await fs.writeFile(
    path.join(ROOT, "src", "config", "frame-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  console.log("\n=== VIXEN FRAME PREPARATION REPORT ===");
  if (report.missing.length) {
    console.log("Missing requested directories:");
    for (const dir of report.missing) console.log(`  - ${dir}`);
  }
  if (Object.keys(report.fallbacks).length) {
    console.log("Used existing project sequences:");
    for (const [key, dir] of Object.entries(report.fallbacks)) {
      console.log(`  - ${key}: ${dir}`);
    }
  }
  console.log(`Hero frames: ${report.heroFrames}`);
  console.log(`Dismantle frames: ${report.dismantleFrames}`);
  console.log(`Duplicates removed: ${report.duplicatesRemoved.length}`);
  for (const dup of report.duplicatesRemoved) {
    console.log(`  - ${dup.boundary}: skipped ${dup.skipped} (diff ${dup.meanAbsDiff})`);
  }
  console.log(`Desktop hero: ${sizes.hero.files} files, ${formatBytes(sizes.hero.bytes)}`);
  console.log(`Mobile hero: ${sizes.heroMobile.files} files, ${formatBytes(sizes.heroMobile.bytes)}`);
  console.log(`Desktop dismantle: ${sizes.dismantle.files} files, ${formatBytes(sizes.dismantle.bytes)}`);
  console.log(`Mobile dismantle: ${sizes.dismantleMobile.files} files, ${formatBytes(sizes.dismantleMobile.bytes)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
