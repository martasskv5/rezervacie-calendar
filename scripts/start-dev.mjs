import { spawn } from 'node:child_process';

const READY_MARKERS = [
  'Compilation complete. Watching for file changes',
  'Built Angular Package',
];

let appStarted = false;
let exiting = false;

const libProc = spawn('pnpm', ['run', 'watch:lib:inner'], {
  shell: true,
  stdio: ['inherit', 'pipe', 'pipe'],
});

let appProc = null;

function prefixAndWrite(prefix, chunk, isError = false) {
  const text = chunk.toString();
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    if (line.length === 0) {
      continue;
    }
    const out = `${prefix} ${line}\n`;
    if (isError) {
      process.stderr.write(out);
    } else {
      process.stdout.write(out);
    }
  }
}

function startApp() {
  if (appStarted) {
    return;
  }
  appStarted = true;

  process.stdout.write('[app] Starting ng serve after initial lib build...\n');

  appProc = spawn('pnpm', ['run', 'serve:app'], {
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  appProc.stdout.on('data', (chunk) => prefixAndWrite('[app]', chunk));
  appProc.stderr.on('data', (chunk) => prefixAndWrite('[app]', chunk, true));

  appProc.on('exit', (code) => {
    if (exiting) {
      return;
    }
    exiting = true;
    process.stderr.write(`[app] exited with code ${code ?? 0}\n`);
    libProc.kill('SIGTERM');
    process.exit(code ?? 0);
  });
}

libProc.stdout.on('data', (chunk) => {
  const text = chunk.toString();
  prefixAndWrite('[lib]', chunk);

  if (!appStarted && READY_MARKERS.some((marker) => text.includes(marker))) {
    startApp();
  }
});

libProc.stderr.on('data', (chunk) => prefixAndWrite('[lib]', chunk, true));

libProc.on('exit', (code) => {
  if (exiting) {
    return;
  }
  exiting = true;
  process.stderr.write(`[lib] exited with code ${code ?? 0}\n`);
  if (appProc) {
    appProc.kill('SIGTERM');
  }
  process.exit(code ?? 0);
});

function shutdown() {
  if (exiting) {
    return;
  }
  exiting = true;
  libProc.kill('SIGTERM');
  if (appProc) {
    appProc.kill('SIGTERM');
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
