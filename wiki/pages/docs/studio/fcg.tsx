import { WikiLayout } from "@/components/WikiLayout";

export default function FcgCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry fcg" description="Game-server capacity and footprint.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry fcg</h1>
        <p>
          Foundry Compute Grid: how much server capacity a game has, and what its servers use. These
          commands work with an interactive login or an API key with the <code>fcg:capacity</code>{" "}
          scope.
        </p>
        <p>
          <code>footprint</code>, <code>--ready-servers</code>, <code>--idle-shutdown</code>,{" "}
          <code>--budget</code> and <code>--no-budget</code> need a CLI newer than 0.18.0. Run{" "}
          <code>foundry --version</code> to see yours.
        </p>

        <h2>Subcommands</h2>
        <table>
          <thead>
            <tr><th>Subcommand</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>capacity show</code></td><td>Show the game&apos;s capacity policy: servers, idle shutdown, monthly budget, plan</td></tr>
            <tr><td><code>capacity set</code></td><td>Change the policy</td></tr>
            <tr><td><code>footprint</code></td><td>CPU and memory your servers use, and the size that would fit</td></tr>
          </tbody>
        </table>

        <h2>Terms</h2>
        <ul>
          <li><strong>Warm servers</strong>: always-on capacity kept running for your game. One is included per game and spends your server minutes while idle.</li>
          <li><strong>Burst ceiling</strong>: the maximum concurrent servers the game may scale to. Unset means the platform default.</li>
          <li><strong>Ready servers</strong>: spare servers kept free while players are online.</li>
          <li><strong>Idle shutdown</strong>: minutes an empty server stays up before it shuts down.</li>
          <li><strong>Monthly budget</strong>: a USD cap on the game&apos;s server spend.</li>
        </ul>

        <h2>capacity show and footprint</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--game</code></td><td>Game slug or FRN. Default: the project&apos;s <code>.foundry/config.yml</code> <code>gameId</code>.</td></tr>
            <tr><td><code>--json</code></td><td>Print the raw JSON.</td></tr>
          </tbody>
        </table>
        <p>
          <code>footprint</code> reports the 95th percentile CPU and memory per server, a
          recommended size and a direction (<code>DOWN</code>, <code>UP</code> or{" "}
          <code>NONE</code>). Only time spent hosting matches counts, so until there is enough of it
          the command shows how many minutes have been sampled.
        </p>

        <h2>capacity set</h2>
        <p>Only the flags you pass change. Pass at least one.</p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--game</code></td><td>Game slug or FRN. Default: the project&apos;s <code>gameId</code>.</td></tr>
            <tr><td><code>--warm</code></td><td>Warm (always-on) server count. 1 is included per game (<code>0</code> turns it off); more needs a paid plan.</td></tr>
            <tr><td><code>--max-burst</code></td><td>Burst ceiling: maximum concurrent servers, within the platform ceiling. The ceiling is 0 until the game has a promoted server build.</td></tr>
            <tr><td><code>--clear-max-burst</code></td><td>Return the burst ceiling to the platform default. Not with <code>--max-burst</code>.</td></tr>
            <tr><td><code>--ready-servers</code></td><td>Spare servers kept free while players are online: 0 or more, within the platform ceiling.</td></tr>
            <tr><td><code>--idle-shutdown MINUTES</code></td><td>Minutes an empty server stays up before it shuts down: 5 to 60.</td></tr>
            <tr><td><code>--budget USD</code></td><td>Monthly budget in USD for this game&apos;s servers. More than 0.</td></tr>
            <tr><td><code>--no-budget</code></td><td>Remove the monthly budget. Not with <code>--budget</code>.</td></tr>
          </tbody>
        </table>
        <p>
          With the included warm server turned off, the first match after an idle period waits
          several minutes for a server to start.
        </p>
        <p>
          <code>capacity show</code> also reports the budget state. At <code>REACHED</code>, no new
          servers start and running servers wind down. <code>WARN</code> means you are approaching
          the budget. <code>INACTIVE</code> means the budget is stored and is enforced once billing
          is live.
        </p>

        <h2>Examples</h2>
        <pre><code>{`foundry fcg capacity show --game goo-crew
foundry fcg capacity set --game goo-crew --max-burst 5
foundry fcg capacity set --game goo-crew --warm 0

# CLI newer than 0.18.0
foundry fcg capacity set --game goo-crew --idle-shutdown 10
foundry fcg capacity set --game goo-crew --budget 50
foundry fcg footprint --game goo-crew`}</code></pre>
      </div>
    </WikiLayout>
  );
}
