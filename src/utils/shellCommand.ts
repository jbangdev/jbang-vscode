// Builds the command line typed into a terminal to run jbang, per shell.
// Kept free of the vscode API so it can be unit tested on any OS.

/* eslint-disable @typescript-eslint/naming-convention */
export enum WindowsShellType {
  CMD = "Command Prompt",
  POWER_SHELL = "PowerShell",
  // Git Bash, MSYS2, Cygwin and other MSYS-style bash builds
  GIT_BASH = "Git Bash",
  WSL = "WSL Bash",
  OTHERS = "Others",
}
/* eslint-enable @typescript-eslint/naming-convention */

/**
 * Classifies a Windows shell executable path, eg. VS Code's `env.shell`.
 * WSL's `bash.exe` lives in `C:\Windows\System32`; any other `bash.exe`/`sh.exe`
 * (Git Bash, MSYS2, Cygwin) is an MSYS-style bash.
 */
export function windowsShellType(shellPath: string): WindowsShellType {
  const p = (shellPath || "").toLowerCase().replace(/\//g, "\\");
  if (p.endsWith("cmd.exe")) {
    return WindowsShellType.CMD;
  }
  if (p.endsWith("powershell.exe") || p.endsWith("pwsh.exe")) {
    return WindowsShellType.POWER_SHELL;
  }
  if (p.endsWith("wsl.exe")) {
    return WindowsShellType.WSL;
  }
  if (p.endsWith("bash.exe") || p.endsWith("sh.exe")) {
    return p.includes("\\windows\\system32\\")
      ? WindowsShellType.WSL
      : WindowsShellType.GIT_BASH;
  }
  return WindowsShellType.OTHERS;
}

/**
 * Command line running `exec` with the already quoted `args`.
 *
 * `exec` is either the bare `jbang` (found on the PATH) or the full path to the
 * jbang launcher (`jbang.cmd` on Windows). See https://github.com/jbangdev/jbang-vscode/issues/188
 * - bash on Windows can't take an unquoted `C:\...` path, and quoting `jbang.cmd`
 *   still breaks once both paths contain spaces (cmd.exe strips the outer quotes),
 *   so it runs the `jbang` shell script next to `jbang.cmd`, with forward slashes.
 * - PowerShell uses the call operator; `cmd /c` has the same quote stripping problem.
 */
export function jbangCommandLine(
  exec: string,
  args: string,
  platform: string,
  shell: WindowsShellType
): string {
  const bare = exec === "jbang";
  if (platform !== "win32") {
    return `${bare ? exec : quote(exec)} ${args}`;
  }
  switch (shell) {
    case WindowsShellType.GIT_BASH: {
      const script = exec.replace(/jbang\.cmd$/i, "jbang").replace(/\\/g, "/");
      return `${bare ? script : quote(script)} ${args}`;
    }
    case WindowsShellType.POWER_SHELL:
      return `& ${quote(exec)} ${args}`;
    case WindowsShellType.WSL:
      // Windows paths don't work in WSL; rely on a jbang installed in WSL.
      return `jbang ${args}`;
    default:
      return `${bare ? exec : quote(exec)} ${args}`;
  }
}

function quote(s: string): string {
  return `"${s}"`;
}
