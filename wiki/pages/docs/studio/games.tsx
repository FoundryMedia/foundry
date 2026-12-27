import { WikiLayout } from "@/components/WikiLayout";

export default function GamesCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry games" description="Register and list your games.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry games</h1>
        <p>
          Register and list your games. Registering is the first step of shipping: builds, hosting,
          matchmaking queues and players all belong to a game. <code>create</code> needs an
          interactive login (<code>foundry login</code>); an API key is refused.{" "}
          <code>list</code> works with a login or an API key with the <code>publish</code> scope.
        </p>

        <h2>Subcommands</h2>
        <table>
          <thead>
            <tr><th>Subcommand</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>create</code></td><td>Register a new game under your publisher</td></tr>
            <tr><td><code>list</code></td><td>List the games registered under your publisher</td></tr>
          </tbody>
        </table>

        <h2>games create</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--name</code></td><td>Required. Human-facing game title, for example <code>&quot;Goo Crew&quot;</code>.</td></tr>
            <tr><td><code>--engine</code></td><td>Engine or toolchain. Default: <code>UNREAL</code>. <code>UNITY</code> and <code>GODOT</code> are accepted.</td></tr>
          </tbody>
        </table>
        <p>
          The slug is derived from <code>--name</code> (lower-cased and hyphenated) and is
          permanent: it is the launcher catalog id and part of the download path. A name that
          derives a slug already taken is refused. Registering does not build or publish anything.
        </p>
        <p>
          The command prints the slug, the game&apos;s FRN when there is one, and the engine. Use
          the slug as <code>--game</code> in other commands and as <code>gameId</code> in{" "}
          <code>.foundry/config.yml</code>.
        </p>

        <h2>games list</h2>
        <p>
          No options. Each line shows the slug, the distribution status (
          <code>NOT_PUBLISHED</code> until it changes), the current stable version (<code>-</code>{" "}
          for a game with none) and the title.
        </p>

        <h2>Examples</h2>
        <pre><code>{`foundry games create --name "Goo Crew"       # slug: goo-crew
foundry games create --name "Goo Crew" --engine UNREAL
foundry games list`}</code></pre>
      </div>
    </WikiLayout>
  );
}
