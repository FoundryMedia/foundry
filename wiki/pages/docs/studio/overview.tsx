import { WikiLayout } from "@/components/WikiLayout";

export default function StudioOverviewPage(): React.ReactElement {
  return (
    <WikiLayout title="Foundry for game studios" description="Ship an Unreal game on Foundry with the CLI.">
      <div className="prose-wiki max-w-3xl">
        <h1>Foundry for game studios</h1>
        <p>
          These commands take an Unreal game from your machine to Foundry: you register the game,
          package its dedicated server and client, upload and host the server, match players into
          it, and publish releases. You need the <a href="/docs/installation">Foundry CLI</a>, a
          Foundry account with an active publisher, and Unreal Engine 5.7, built from source.
        </p>

        <h2>The path</h2>
        <p>
          The examples use a made-up game, <code>goo-crew</code>. Run the project commands from the
          folder that holds your <code>.uproject</code>.
        </p>
        <ol>
          <li>
            Sign in (<a href="/docs/studio/login">foundry login</a>):
            <pre><code>foundry login</code></pre>
          </li>
          <li>
            Register the game (<a href="/docs/studio/games">foundry games</a>). Note the slug it
            prints:
            <pre><code>foundry games create --name &quot;Goo Crew&quot;</code></pre>
          </li>
          <li>
            Set up the Unreal project (<a href="/docs/cli/init">foundry init</a>). The{" "}
            <code>gameId</code> in <code>.foundry/config.yml</code> must be that slug:
            <pre><code>foundry init --template ue5-game --publisher my-studio --game goo-crew</code></pre>
          </li>
          <li>
            Package the server (<a href="/docs/studio/package">foundry package</a>):
            <pre><code>foundry package --server --version 0.1.0 --out dist</code></pre>
          </li>
          <li>
            Upload it (<a href="/docs/studio/fcm">foundry fcm push</a>). Note the build id it
            prints:
            <pre><code>foundry fcm push --type server --version 0.1.0 --image-tag goo-crew-server:0.1.0 dist/goo-crew-server-0.1.0.tar</code></pre>
          </li>
          <li>
            Wait for the security scan. Every upload is scanned, and until the build shows
            CLEAN in the web console it cannot be promoted or named by a queue.
          </li>
          <li>
            Promote the build to your fleet. There is no CLI command for this: in the web console,
            on the build, press Promote. You must be signed in as the account that uploaded it
            (for an upload made with an API key, the organization&apos;s owner). While your
            organization is new, Foundry reviews each promotion before it rolls out. The promoted
            build is the one matches run.
          </li>
          <li>
            Create a queue that names the server build (
            <a href="/docs/studio/fmms">foundry fmms queue</a>). A queue with no server build
            cannot place a match:
            <pre><code>foundry fmms queue create --display-name &quot;Goo Crew 1v1&quot; --mode-slug 1v1 --teams 2 --team-size 1 --server-build &lt;build-id&gt;</code></pre>
          </li>
          <li>
            Create your signing key (<a href="/docs/studio/keys">foundry keys</a>):
            <pre><code>foundry keys generate</code></pre>
          </li>
          <li>
            Package and publish the client (<a href="/docs/studio/package">foundry package</a>,{" "}
            <a href="/docs/studio/fcm">foundry fcm publish</a>):
            <pre><code>{`foundry package --client --version 0.1.0
foundry fcm publish Saved/StagedBuilds/Windows --version 0.1.0`}</code></pre>
          </li>
          <li>
            Test a match (<a href="/docs/studio/fmms">foundry fmms</a>). By default a match needs a
            full roster, so the 1v1 queue above needs two players; a queue&apos;s{" "}
            <code>--min-players</code> lowers the number needed to start one. Each player must be
            a member of the game&apos;s team and must hold a license for the game, the owner
            included: press Get game in the Foundry launcher first. A server that starts from
            idle takes several minutes, so give the wait room:
            <pre><code>{`foundry fmms submit <queue-id>
foundry fmms status <ticket-id> --wait --timeout 600
foundry fmms connect <ticket-id> --wait`}</code></pre>
          </li>
        </ol>

        <h2>Your server must exit</h2>
        <p>
          Foundry does not stop a server because a match ended. It stops, and stops counting as
          usage, when the server process exits. End the process when the match is over and the
          players have left. The{" "}
          <a href="https://github.com/FoundryMedia/fsdk-unreal">Unreal plugin guide</a> shows how.
        </p>

        <h2>Next</h2>
        <ul>
          <li><a href="https://github.com/FoundryMedia/fsdk-unreal">Unreal plugin guide</a></li>
          <li><a href="https://foundryplatform.app/help">Support</a></li>
        </ul>
      </div>
    </WikiLayout>
  );
}
