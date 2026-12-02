// STARFALL hands the public X video post to the make.fun output directory.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

async function handoff() {
  const input = resolve(process.env.MAKEFUN_BOT_DIR || '/bot', 'POST.json');
  const directory = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
  const output = resolve(directory, 'POST.json');
  let post;
  try {
    post = await readFile(input);
  } catch (error) {
    throw new Error(`Cannot read POST.json at ${input}: ${error instanceof Error ? error.message : String(error)}`);
  }
  await mkdir(directory, { recursive: true });
  await writeFile(output, post);
  // Re-read both endpoints so a successful run proves the bytes survived intact.
  const [sourceBytes, destinationBytes] = await Promise.all([
    readFile(input),
    readFile(output),
  ]);
  console.log(`POST.json source=${sourceBytes.length} bytes destination=${destinationBytes.length} bytes`);
  if (!sourceBytes.equals(destinationBytes) || !post.equals(sourceBytes)) {
    throw new Error('POST.json verification failed: source and destination differ');
  }
}

handoff().catch((error) => {
  console.error(`Post handoff failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
