import createClang from '/native/clang.mjs';

self.onmessage = async () => {
  try {
    const stderr = [];
    const inputResponse = await fetch('/native/input.json');
    if (!inputResponse.ok) throw new Error(`Native fixture HTTP ${inputResponse.status}`);
    const input = await inputResponse.json();
    const clang = await createClang({ noInitialRun: true, noExitRuntime: false, thisProgram: '/usr/bin/clang',
      locateFile: name => `/native/${name}`, print: () => {}, printErr: text => stderr.push(text) });
    for (const file of input.files) {
      clang.FS.mkdirTree(file.path.slice(0, file.path.lastIndexOf('/')));
      if (file.symlink) clang.FS.symlink(file.symlink, file.path);
      else clang.FS.writeFile(file.path, Uint8Array.from(atob(file.base64), character => character.charCodeAt(0)));
    }
    clang.FS.mkdirTree(input.sourcePath.slice(0, input.sourcePath.lastIndexOf('/')) || '/');
    clang.FS.writeFile(input.sourcePath, input.source);
    const argv = input.argv;
    const exitCode = await clang.callMain(argv);
    const bytes = clang.FS.readFile(input.objectPath);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    self.postMessage({ exitCode, stderr: stderr.join('\n'), argv, byteLength: bytes.length,
      prefix: Array.from(bytes.slice(0, 8)), sha256: Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('') });
  } catch (error) { self.postMessage({ error: String(error) }); }
};
