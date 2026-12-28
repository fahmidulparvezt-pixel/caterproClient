export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Some ISPs block SRV lookups (mongodb+srv). Use public DNS servers instead.
    const { setServers } = await import("node:dns");
    setServers(["8.8.8.8", "1.1.1.1"]);
  }
}