import { WikiLayout } from "@/components/WikiLayout";

export default function FcmCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry fcm" description="Upload builds, publish releases and set channels.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry fcm</h1>
        <p>
          Foundry Content Mesh: upload packaged builds, publish client releases and point
          distribution channels at them. Uploading and publishing need an interactive login or an
          API key with the <code>publish</code> scope. The CLI never charges you: listing a game
          publicly in the Foundry App is a billed action done in the web console.
        </p>

        <h2>Subcommands</h2>
        <table>
          <thead>
            <tr><th>Subcommand</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>push &lt;PATH_TO_BUILD&gt;</code></td><td>Upload a packaged build</td></tr>
            <tr><td><code>publish &lt;STAGED_DIR&gt;</code></td><td>Publish a client release</td></tr>
            <tr><td><code>releases</code></td><td>List published releases and channel pointers</td></tr>
            <tr><td><code>channel set &lt;CHANNEL&gt; &lt;VERSION&gt;</code></td><td>Point a channel at a published version</td></tr>
            <tr><td><code>channel unset &lt;CHANNEL&gt;</code></td><td>Remove a channel&apos;s pointer</td></tr>
          </tbody>
        </table>

        <h2>fcm push</h2>
        <p>
          <code>PATH_TO_BUILD</code> is required: a <code>.zip</code> for a client, a{" "}
          <code>.tar</code> for a server, as produced by{" "}
          <a href="/docs/studio/package"><code>foundry package</code></a>. The file uploads directly
          to storage and the command prints the build id. Uploading does not publish.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--type</code></td><td><code>client</code> (a player <code>.zip</code>) or <code>server</code> (a dedicated-server <code>.tar</code>). Default: <code>client</code>.</td></tr>
            <tr><td><code>--name</code></td><td>Build label for this artifact. Optional.</td></tr>
            <tr><td><code>--version</code></td><td>Build version, for example <code>1.0.0</code>. Optional.</td></tr>
            <tr><td><code>--engine</code></td><td>Build engine or toolchain: <code>unreal</code>, <code>unity</code>, <code>godot</code>. Default: <code>unreal</code>.</td></tr>
            <tr><td><code>--entrypoint</code></td><td><em>(server)</em> Launch entrypoint, for example <code>Server.sh</code>. Optional.</td></tr>
            <tr><td><code>--image-tag</code></td><td><em>(server)</em> The container image tag the <code>.tar</code> carries, for example <code>goo-crew-server:0.1.0</code>. Foundry stores it so that your servers run this image.</td></tr>
            <tr><td><code>--game</code></td><td>Game to link the build to after upload: a slug, or the game FRN (<code>frn:fgs:&lt;orgNumber&gt;:game/&lt;slug&gt;</code>). Default: <code>gameId</code> from <code>.foundry/config.yml</code> in a game project. Pass <code>--game &apos;&apos;</code> to skip.</td></tr>
          </tbody>
        </table>
        <p>
          If linking fails, the upload still succeeds and you get a warning. You can assign the
          build to the game in the web console.
        </p>

        <h2>fcm publish</h2>
        <p>
          <code>STAGED_DIR</code> is required: the cooked client folder, for example{" "}
          <code>Saved/StagedBuilds/Windows</code> after <code>foundry package --client</code>. It
          needs <code>.foundry/config.yml</code> with <code>publisher</code> and{" "}
          <code>gameId</code>, in this folder or a parent. The file at{" "}
          <code>build.executableRelpath</code> is marked as the executable; otherwise the
          shallowest <code>.exe</code> is.
        </p>
        <p>
          By default the CLI signs the release manifest on your machine with your{" "}
          <a href="/docs/studio/keys">signing key</a>, then uploads only the files that are new.
          Without <code>--prerelease</code>, the release is live on the channel when the command
          finishes.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--version</code></td><td>Required. Release version, for example <code>1.0.0</code>.</td></tr>
            <tr><td><code>--prerelease</code></td><td>Publish to the private test channel (<code>snapshot</code>). Stable is untouched.</td></tr>
            <tr><td><code>--channel</code></td><td>Channel this release activates. Default: <code>stable</code>. Ignored with <code>--prerelease</code>.</td></tr>
            <tr><td><code>--min-launcher</code></td><td>Minimum launcher version required to install this release. Default: <code>0.9.0</code>.</td></tr>
            <tr><td><code>--managed</code></td><td>Managed signing: Foundry signs the manifest with a key it holds for you, so no local key is needed. It works only if managed signing is enabled for your publisher.</td></tr>
          </tbody>
        </table>
        <p>
          If the live manifest is signed by a different key from your local one, the command stops
          rather than publish a release that launchers would reject. Restore the key that signed
          the live release (see <a href="/docs/studio/keys">foundry keys</a>), or contact support.
        </p>

        <h2>fcm releases</h2>
        <p>
          No options. Run it in a game project. It lists published versions, newest first, with the
          publish time, size and the channels pointing at each. No sign-in is needed.
        </p>

        <h2>fcm channel set</h2>
        <p>
          Point <code>CHANNEL</code> (for example <code>stable</code>) at a <code>VERSION</code>{" "}
          that is already published. To roll back, point it at an older version.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--game</code></td><td>Game slug. Default: <code>gameId</code> from the project config.</td></tr>
            <tr><td><code>--managed</code></td><td>Foundry re-signs the manifest with your managed key. Default: re-sign on your machine, which also needs the project config for your publisher handle. With <code>--managed --game</code> the command runs from any folder.</td></tr>
          </tbody>
        </table>

        <h2>fcm channel unset</h2>
        <p>
          Remove <code>CHANNEL</code>&apos;s pointer. Unsetting <code>stable</code> delists the game
          publicly; <code>snapshot</code> stays the private test channel. Point it again with{" "}
          <code>channel set</code>.
        </p>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--game</code></td><td>Game slug. Default: <code>gameId</code> from the project config.</td></tr>
            <tr><td><code>--managed</code></td><td>Foundry removes the pointer and re-signs the manifest with your managed key. Default: re-sign on your machine.</td></tr>
          </tbody>
        </table>

        <h2>Examples</h2>
        <pre><code>{`foundry fcm push --type server --version 0.1.0 --image-tag goo-crew-server:0.1.0 dist/goo-crew-server-0.1.0.tar
foundry fcm publish Saved/StagedBuilds/Windows --version 0.2.0 --prerelease
foundry fcm channel set stable 0.2.0
foundry fcm releases
foundry fcm channel unset stable          # delists goo-crew publicly`}</code></pre>
      </div>
    </WikiLayout>
  );
}
