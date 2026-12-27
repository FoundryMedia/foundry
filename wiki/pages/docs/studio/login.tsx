import { WikiLayout } from "@/components/WikiLayout";

export default function LoginCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry login" description="Sign in and out of Foundry, and use API keys in CI.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry login</h1>
        <p>
          Sign in to Foundry so that commands can act on your account. <code>foundry logout</code>{" "}
          signs you out.
        </p>

        <h2>Usage</h2>
        <pre><code>{`foundry login [--email TEXT] [--password TEXT]
foundry logout`}</code></pre>

        <h2>Options</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--email</code></td><td>Your Foundry email or username. Optional: prompted if omitted.</td></tr>
            <tr><td><code>--password</code></td><td>Your Foundry password. Optional: prompted, with hidden input, if omitted.</td></tr>
          </tbody>
        </table>
        <p><code>foundry logout</code> takes no options.</p>

        <h2>Where the session is stored</h2>
        <p>
          <code>foundry login</code> writes <code>~/.foundry/credentials.json</code>, which holds a
          refresh token only. Access tokens are never saved. The file is restricted to your user
          where the operating system supports it (not on Windows).
        </p>
        <p>
          The refresh token is replaced every time it is used, and the CLI rewrites the file. Do not
          copy the file to another machine: presenting an old token revokes the session.{" "}
          <code>foundry logout</code> revokes the session on the server (best effort) and deletes
          the file.
        </p>

        <h2>CI mode with API keys</h2>
        <p>
          Create an API key in the web console, choose its scopes there, and set both variables:{" "}
          <code>FOUNDRY_API_KEY_ID</code> and <code>FOUNDRY_API_KEY_SECRET</code>.
        </p>
        <ul>
          <li>With both set and not blank, the CLI uses the key. The variables win over a stored session, and the credentials file is neither read nor written.</li>
          <li>With exactly one set, commands that act on your account stop with an error that names the missing one.</li>
          <li><code>foundry login</code> and <code>foundry logout</code> print a warning and do nothing in this mode.</li>
          <li>The CLI gets a short-lived token for the scope each command needs. The key must hold that scope.</li>
        </ul>
        <table>
          <thead>
            <tr><th>Scope</th><th>Commands</th></tr>
          </thead>
          <tbody>
            <tr><td><code>publish</code></td><td><code>games list</code>, <code>fcm push</code>, <code>fcm publish</code>, <code>fcm channel set</code>, <code>fcm channel unset</code></td></tr>
            <tr><td><code>fmms:queues</code></td><td><code>fmms queues</code>, <code>fmms queue list</code> / <code>show</code> / <code>create</code> / <code>update</code> / <code>delete</code></td></tr>
            <tr><td><code>fcg:capacity</code></td><td><code>fcg capacity show</code> / <code>set</code>, <code>fcg footprint</code></td></tr>
          </tbody>
        </table>
        <p>These still need an interactive login, and fail in CI mode:</p>
        <ul>
          <li><code>games create</code></li>
          <li><code>fmms submit</code>, <code>status</code>, <code>connect</code>, <code>cancel</code>, <code>play</code></li>
          <li><code>keys register</code>, <code>keys list</code>, and <code>keys generate</code> (unless you pass <code>--no-register</code>)</li>
        </ul>

        <h2>Examples</h2>
        <pre><code>{`foundry login
foundry login --email dev@example.com        # prompts for the password
foundry logout

# CI: no login step
export FOUNDRY_API_KEY_ID=<key-id>
export FOUNDRY_API_KEY_SECRET=<key-secret>
foundry fcm push --type server --game goo-crew --version 0.1.0 --image-tag goo-crew-server:0.1.0 dist/goo-crew-server-0.1.0.tar`}</code></pre>
      </div>
    </WikiLayout>
  );
}
