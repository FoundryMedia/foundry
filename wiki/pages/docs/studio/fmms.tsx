import { WikiLayout } from "@/components/WikiLayout";

export default function FmmsCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry fmms" description="Matchmaking queues and tickets.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry fmms</h1>
        <p>
          Foundry Matchmaking: configure queues, submit tickets and get the server connection for a
          match. Queue commands (<code>queues</code>, <code>queue ...</code>) work with an
          interactive login or an API key with the <code>fmms:queues</code> scope. Ticket commands
          need an interactive login.
        </p>

        <h2>Subcommands</h2>
        <table>
          <thead>
            <tr><th>Subcommand</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>queues</code></td><td>List your queues and how many players are waiting in each</td></tr>
            <tr><td><code>submit &lt;QUEUE_ID&gt;</code></td><td>Submit a matchmaking ticket</td></tr>
            <tr><td><code>status &lt;TICKET_ID&gt;</code></td><td>Show or wait on a ticket&apos;s state</td></tr>
            <tr><td><code>connect &lt;TICKET_ID&gt;</code></td><td>Get the server address and match token for a matched ticket</td></tr>
            <tr><td><code>cancel &lt;TICKET_ID&gt;</code></td><td>Cancel a ticket</td></tr>
            <tr><td><code>play &lt;QUEUE_ID&gt;</code></td><td>Submit, wait for the match, print the connection</td></tr>
            <tr><td><code>queue list | show | create | update | delete</code></td><td>Configure queues</td></tr>
          </tbody>
        </table>

        <h2>queues</h2>
        <p>No options. Each line shows the queue id, name, region preference and waiting count.</p>

        <h2>submit and play</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--attributes</code></td><td>Match attributes as a JSON string, passed to the matcher. Default: <code>{"{}"}</code>.</td></tr>
            <tr><td><code>--timeout</code></td><td><em>(play only)</em> Maximum seconds to wait for the match. Default: <code>180</code>.</td></tr>
          </tbody>
        </table>
        <p><code>play</code> fails if the ticket is not matched within the timeout.</p>

        <h2>status</h2>
        <p>
          A ticket is <code>QUEUED</code>, <code>MATCHED</code>, <code>EXPIRED</code> or{" "}
          <code>CANCELED</code>.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--wait</code></td><td>Block until the ticket is matched, expired or canceled.</td></tr>
            <tr><td><code>--timeout</code></td><td>Maximum seconds to wait. Default: <code>120</code>.</td></tr>
          </tbody>
        </table>

        <h2>connect</h2>
        <p>Prints <code>ip:port</code> and the match token.</p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--wait</code></td><td>Retry while the server is still being allocated.</td></tr>
            <tr><td><code>--timeout</code></td><td>Maximum seconds to wait for the endpoint. Default: <code>60</code>.</td></tr>
          </tbody>
        </table>

        <h2>cancel</h2>
        <p>Takes a ticket id and no options.</p>

        <h2>queue list, show and delete</h2>
        <p>
          <code>KEY</code> is a queue&apos;s name (<code>game/mode</code>), id or FRN.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--game</code></td><td><em>(list)</em> Filter to a game slug. Default: the project&apos;s <code>gameId</code>; all your queues if there is neither.</td></tr>
            <tr><td><code>--game</code></td><td><em>(show, delete)</em> Look up <code>KEY</code> among this game&apos;s queues only. Without it, all your queues are searched.</td></tr>
            <tr><td><code>--json</code></td><td><em>(show)</em> Print the raw queue model JSON.</td></tr>
          </tbody>
        </table>
        <p><code>delete</code> removes the queue without asking for confirmation.</p>

        <h2>queue create and queue update</h2>
        <p>
          <code>create</code> takes the flags below. <code>update &lt;KEY&gt;</code> takes the same
          flags, starts from the queue&apos;s current model and changes only what you pass. A
          queue&apos;s identity (its game and mode) cannot be changed. A queue with no server build
          cannot place a match.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--display-name</code></td><td>Human display name, for example <code>&quot;Goo Crew 4v4&quot;</code>. Required on create, here or as <code>displayName</code> in <code>--model</code>.</td></tr>
            <tr><td><code>--min-players</code></td><td>Minimum total players to start a new match (the team shape is the maximum; <code>0</code> means fill completely). Default: fill completely.</td></tr>
            <tr><td><code>--backfill / --no-backfill</code></td><td>Join in progress: seat searching players into an open, live match that is not full. Default: off.</td></tr>
            <tr><td><code>--access</code></td><td><code>open</code> or <code>allowlist</code>. A private (allowlist) queue only admits players on its allowlist. Default on create: <code>open</code>.</td></tr>
            <tr><td><code>--mode-slug</code></td><td>Explicit mode id, on create only. Otherwise it is derived.</td></tr>
            <tr><td><code>--teams</code></td><td>Team count. Default: <code>1</code>.</td></tr>
            <tr><td><code>--team-size</code></td><td>Players per team. Default: <code>1</code>.</td></tr>
            <tr><td><code>--max-party</code></td><td>Maximum party size (no larger than the team size).</td></tr>
            <tr><td><code>--region</code></td><td>Allowed region code. Repeat the flag for more than one (more than one region needs the Studio plan); on update the list you pass replaces the old one.</td></tr>
            <tr><td><code>--region-mode</code></td><td><code>any</code>, <code>allowlist</code> or <code>player-selected</code>.</td></tr>
            <tr><td><code>--max-latency</code></td><td>Region latency gate, in milliseconds.</td></tr>
            <tr><td><code>--skill-attr</code></td><td>Ticket attribute that carries skill. Default: <code>skill</code>.</td></tr>
            <tr><td><code>--skill-spread</code></td><td>Maximum skill spread within a match.</td></tr>
            <tr><td><code>--latency-attr</code></td><td>Ticket attribute that carries latency. Default: <code>latencyMs</code>.</td></tr>
            <tr><td><code>--latency-max</code></td><td>Maximum latency within a match, in milliseconds.</td></tr>
            <tr><td><code>--server-build</code></td><td>The id of one of your server builds. Its security scan must be CLEAN. It ties the queue to the game&apos;s fleet; the build matches run is the one last promoted in the console, so promote a new build to change it.</td></tr>
            <tr><td><code>--model</code></td><td>A queue model JSON file. Flags override it.</td></tr>
            <tr><td><code>--game</code></td><td>Game slug. Default: the project&apos;s <code>gameId</code>. On update, it narrows the lookup of <code>KEY</code>.</td></tr>
          </tbody>
        </table>

        <h3>The --model file</h3>
        <pre><code>{`{
  "displayName": "Goo Crew 4v4",
  "modeSlug": "4v4",
  "teamCount": 2,
  "teamSize": 4,
  "maxPartySize": 4,
  "serverBuildId": "<build-id>",
  "regions": { "mode": "any", "allowed": [], "maxLatencyMs": null },
  "skill": { "attribute": "skill", "maxSpread": 200 },
  "latency": { "attribute": "latencyMs" },
  "fill": { "minPlayers": 2, "backfill": true }
}`}</code></pre>

        <h2>Examples</h2>
        <pre><code>{`foundry fmms queue create --display-name "Goo Crew 4v4" --mode-slug 4v4 --teams 2 --team-size 4 --server-build <build-id>
foundry fmms queue update goo-crew/4v4 --min-players 2 --backfill
foundry fmms queue show goo-crew/4v4 --json
foundry fmms play <queue-id> --attributes '{"skill": 1200}'
foundry fmms status <ticket-id> --wait --timeout 300`}</code></pre>
      </div>
    </WikiLayout>
  );
}
