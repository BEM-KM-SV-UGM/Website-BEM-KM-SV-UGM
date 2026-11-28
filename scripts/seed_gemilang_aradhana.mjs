/**
 * Seed Kabinet Gemilang Aradhana 2025 into Supabase.
 * Run: node scripts/seed_gemilang_aradhana.mjs
 */
import { createRequire } from "module";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load env
const envText = readFileSync(path.resolve(__dirname, "../.env.local"), "utf8");
const env = {};
for (const line of envText.split("\n")) {
  const idx = line.indexOf("=");
  if (idx > 0 && /^[A-Z_][A-Z0-9_]*$/.test(line.slice(0, idx).trim())) {
    env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
}

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const IK_URL = env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
const IK_PUBLIC = env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
const IK_PRIVATE = env.IMAGEKIT_PRIVATE_KEY;

const { default: ImageKit } = await import("imagekit");
const { createClient } = await import("@supabase/supabase-js");
const { default: sharp } = await import("sharp");

const ik = new ImageKit({ urlEndpoint: IK_URL, publicKey: IK_PUBLIC, privateKey: IK_PRIVATE });
const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

// 1. Upload logo → WebP
console.log("Uploading logo to ImageKit...");
const logoRaw = readFileSync("C:/Users/zwan/Downloads/gemilang-aradhana.png");
const logoWebp = await sharp(logoRaw).rotate().webp({ quality: 80 }).toBuffer();
const logoUpload = await ik.upload({
  file: logoWebp,
  fileName: "gemilang-aradhana.webp",
  folder: "/bem-km-sv/kabinet",
  useUniqueFileName: true,
});
console.log("Logo uploaded:", logoUpload.url);

// 2. Insert cabinet
const missions = [
  "Mengakomodasi aspirasi mahasiswa yang efektif & transparan, serta memberikan respons yang cepat & solutif.",
  "Mendorong pengembangan minat & bakat serta memberikan akses yang seluas-luasnya terhadap sumber daya yang dapat membantu mahasiswa berkembang.",
  "Menjalin kerja sama yang erat antar-organisasi dan komunitas mahasiswa di lingkungan SV UGM, sehingga terciptanya sinergi yang kuat dan harmonis.",
  "Memperkuat keterhubungan antara mahasiswa & industri melalui program magang dan pelatihan.",
];

const { data, error } = await supabase
  .from("cabinets")
  .insert({
    slug: "kabinet-2025",
    name: "Kabinet Gemilang Aradhana",
    year: 2025,
    logo_url: logoUpload.url,
    logo_id: logoUpload.fileId,
    video_url: "https://www.youtube.com/watch?v=wICD6OBPkfA",
    vision:
      "Mewujudkan BEM KM SV UGM sebagai ruang yang inklusif dan responsif terhadap kebutuhan mahasiswa, sehingga dapat menciptakan wadah aspiratif yang mendukung kolaborasi lintas disiplin ilmu, serta minat dan bakat, yang mampu membangun sinergi antar mahasiswa.",
    mission: missions,
    direction:
      "Gemilang Aradhana terdiri atas dua kata dengan maknanya masing-masing. Gemilang menggambarkan kejayaan, keberhasilan, dan pencapaian yang luar biasa. Kata ini mencerminkan harapan bahwa kabinet ini akan membawa perubahan positif, kemajuan, serta prestasi yang membanggakan. Sedangkan, Aradhana yang berasal dari bahasa Sansekerta memiliki makna pengabdian atau persembahan. Hal tersebut melambangkan dedikasi dan kerja keras dalam melayani serta mewujudkan visi yang lebih besar untuk kepentingan bersama. Sehingga Gemilang Aradhana memiliki makna sebuah kepemimpinan yang berdedikasi penuh untuk mencapai kejayaan dan keberhasilan dengan semangat pengabdian. Hal ini pula mencerminkan komitmen terhadap kemajuan, kesejahteraan, dan keberlanjutan bagi masyarakat atau organisasi yang dipimpinnya.",
    active: false,
    published: true,
  })
  .select()
  .single();

if (error) {
  console.error("Insert error:", error.message);
  process.exit(1);
}

console.log("Cabinet inserted:", data.id, data.name, "slug:", data.slug);
console.log("Done ✓");
