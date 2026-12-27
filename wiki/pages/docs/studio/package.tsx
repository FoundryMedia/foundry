import { WikiLayout } from "@/components/WikiLayout";

export default function PackageCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry package" description="Package a game client or server on your machine.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry package</h1>
        <p>
          Cook a game build on your machine. <code>package</code> never uploads or publishes:
          upload the result with <a href="/docs/studio/fcm"><code>foundry fcm</code></a>. No sign-in
          is needed.
        </p>
        <p>
          Run it from the project root: the current folder must contain{" "}
          <code>.foundry/config.yml</code> with <code>kind: game-publisher</code>.{" "}
          <a href="/docs/cli/init"><code>foundry init --template ue5-game</code></a> writes it.
        </p>

        <h2>Usage</h2>
        <pre><code>{`foundry package --client [--version TEXT] [--out DIR]
foundry package --server [--version TEXT] [--out DIR]`}</code></pre>

        <h2>Options</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--client</code></td><td>Package the player client (Unreal cook to a <code>.zip</code>). Exactly one of <code>--client</code> or <code>--server</code> is required.</td></tr>
            <tr><td><code>--server</code></td><td>Package the dedicated server (Unreal Linux cook, then a Docker image, then a <code>.tar</code>).</td></tr>
            <tr><td><code>--version</code></td><td>Build version, for example <code>1.0.0</code>. Default: <code>dev</code> in the file name and image tag. When given, it is also written as <code>ProjectVersion</code> into <code>Config/DefaultGame.ini</code> before the cook.</td></tr>
            <tr><td><code>--out</code></td><td>Output directory for the artifact. Default: a new temporary directory. The path is printed.</td></tr>
          </tbody>
        </table>

        <h2>Output files</h2>
        <table>
          <thead>
            <tr><th>Face</th><th>Artifact</th></tr>
          </thead>
          <tbody>
            <tr><td>Client</td><td><code>&lt;gameId&gt;-&lt;version&gt;.zip</code>: the cooked client, without <code>.pdb</code> files and Unreal&apos;s <code>Manifest_*.txt</code> stage files.</td></tr>
            <tr><td>Server</td><td><code>&lt;gameId&gt;-server-&lt;version&gt;.tar</code>: the saved image <code>&lt;imageName&gt;:&lt;version&gt;</code>. <code>server.imageName</code> defaults to <code>&lt;gameId&gt;-server</code>; if it already includes a tag, that tag is used.</td></tr>
          </tbody>
        </table>

        <h2>Client</h2>
        <ul>
          <li>Needs <code>build.ueRoot</code> and <code>build.uprojectPath</code>. The CLI checks that the <code>.uproject</code> exists and that <code>RunUAT</code> is under <code>ueRoot</code>. <code>build.type</code> must be <code>ue5</code> (default) or <code>ue4</code>.</li>
          <li>Cooks for Win64. The configuration is <code>build.clientConfig</code>: <code>Shipping</code> (default), <code>Development</code>, <code>Test</code> or <code>DebugGame</code>.</li>
          <li>If the cook produces a single game content container larger than 200 MB, the command fails, because every change would re-ship all of it to players. Enable chunk generation in the project, or set <code>build.chunking: false</code> if the game is meant to be one container.</li>
        </ul>

        <h2>Server</h2>
        <ul>
          <li>Needs a <code>server</code> block with <code>ueRoot</code> and <code>uprojectPath</code>. The target is <code>server.serverTarget</code>, default <code>&lt;ProjectName&gt;Server</code>.</li>
          <li>Needs Unreal Engine 5.7, built from source.</li>
          <li>The server cook is always the <code>Development</code> configuration. There is no setting to change it.</li>
          <li>Cross-compiling a Linux server from Windows needs the Unreal Linux toolchain (<code>LINUX_MULTIARCH_ROOT</code>). Unreal&apos;s build tool checks for it.</li>
          <li>Needs <code>docker</code> on your PATH and a Dockerfile at <code>server.dockerfile</code> (default <code>Docker/Dockerfile</code>). The build context is <code>Saved/StagedBuilds</code>. Both are checked after the cook, so check them before your first run.</li>
        </ul>

        <h2>Config</h2>
        <pre><code>{`# .foundry/config.yml
kind: game-publisher
publisher: my-studio
gameId: goo-crew

build:
  type: ue5
  uprojectPath: GooCrew.uproject
  ueRoot: C:/UnrealEngine
  executableRelpath: Windows/GooCrew.exe
  clientConfig: Shipping
  chunking: true

server:
  ueRoot: C:/UnrealEngine
  uprojectPath: GooCrew.uproject
  serverTarget: GooCrewServer
  dockerfile: Docker/Dockerfile
  imageName: goo-crew-server`}</code></pre>

        <h2>Examples</h2>
        <pre><code>{`foundry package --client --version 0.1.0              # goo-crew-0.1.0.zip
foundry package --client --version 0.1.0 --out dist
foundry package --server --version 0.1.0 --out dist   # dist/goo-crew-server-0.1.0.tar`}</code></pre>
      </div>
    </WikiLayout>
  );
}
