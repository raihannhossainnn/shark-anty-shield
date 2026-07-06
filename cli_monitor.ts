export class CliTerminalMonitor {
  private static colors = {
    reset: "\x1b[0m",
    cyan: "\x1b[36m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    red: "\x1b[31m",
    magenta: "\x1b[35m",
    bgBlue: "\x1b[44m",
    bold: "\x1b[1m"
  };

  static logDashboard(activeProfiles: number, activeProxies: number, ramUsage: string): void {
    console.clear();
    const c = this.colors;
    console.log(`${c.bold}${c.cyan}=============================================================`);
    console.log(` 🦈  SHARK ANTY CORE OPERATIONAL MONITORING TELEMETRY`);
    console.log(`=============================================================${c.reset}`);
    console.log(` [•] ENGINE STATUS :  ${c.bold}${c.green}ONLINE (MATRIX RUNNING)${c.reset}`);
    console.log(` [•] ACTIVE SANDBOXES: ${c.bold}${c.magenta}${activeProfiles} Nodes Active${c.reset}`);
    console.log(` [•] PROXY TUNNELS  : ${c.bold}${c.yellow}${activeProxies} Verified Bridges${c.reset}`);
    console.log(` [•] HARDWARE ALLOC : ${c.bold}${c.cyan}${ramUsage} MB Core Memory${c.reset}`);
    console.log(`${c.cyan}-------------------------------------------------------------${c.reset}`);
    console.log(` ${c.bgBlue}${c.bold} LIVE ENGINE STREAM ${c.reset} -> Standing by for anti-detection tasks...\n`);
  }

  static success(msg: string) { console.log(`${this.colors.green}[SUCCESS] ${msg}${this.colors.reset}`); }
  static warn(msg: string) { console.log(`${this.colors.yellow}[WARNING] ${msg}${this.colors.reset}`); }
  static error(msg: string) { console.log(`${this.colors.red}[CRITICAL] ${msg}${this.colors.reset}`); }
}