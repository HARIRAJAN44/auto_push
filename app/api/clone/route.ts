import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';
import path from 'path';
import os from 'os';
import fs from 'fs/promises';

const execAsync = util.promisify(exec);

export async function POST(req: Request) {
  try {
    const { sourceRepo, targetRepo, githubToken } = await req.json();

    if (!sourceRepo || !targetRepo || !githubToken) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }

    // Basic validation
    if (!sourceRepo.startsWith('http') || !targetRepo.startsWith('http')) {
      return NextResponse.json({ message: 'Invalid repository URLs' }, { status: 400 });
    }

    // Inject token into target URL
    const urlObj = new URL(targetRepo);
    urlObj.username = githubToken;
    const authenticatedTargetRepo = urlObj.toString();

    // Create a temporary directory
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'repo-clone-'));

    try {
      // Clone the bare repository
      await execAsync(`git clone --bare ${sourceRepo} .`, { cwd: tempDir });

      // Mirror push to the target repository
      await execAsync(`git push --mirror ${authenticatedTargetRepo}`, { cwd: tempDir });

      return NextResponse.json({ message: 'Repository copied successfully!' }, { status: 200 });
    } catch (gitError: any) {
      console.error('Git error:', gitError);
      return NextResponse.json({ message: 'Failed to process git commands. Make sure the token is valid and the target repository exists and is empty.' }, { status: 500 });
    } finally {
      // Clean up the temporary directory
      await fs.rm(tempDir, { recursive: true, force: true }).catch(console.error);
    }
  } catch (error: any) {
    console.error('Server error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
