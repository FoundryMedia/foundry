import { WikiLayout } from "@/components/WikiLayout";

export default function KeysCommandPage(): React.ReactElement {
  return (
    <WikiLayout title="foundry keys" description="Your publisher signing key.">
      <div className="prose-wiki max-w-3xl">
        <h1>foundry keys</h1>
        <p>
          Manage the key that signs your game releases. The keypair is generated and kept on your
          machine; only the public half is registered with Foundry, which vouches for it so that
          players&apos; launchers trust your releases. Foundry never holds your private key.
        </p>
        <p>
          The private key is stored at <code>~/.foundry/keys/signing.json</code>, restricted to
          your user where the operating system supports it (not on Windows). It cannot be
          recovered: back it up and keep it safe.
        </p>

        <h2>Subcommands</h2>
        <table>
          <thead>
            <tr><th>Subcommand</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>generate</code></td><td>Create a signing keypair on this machine and register its public key</td></tr>
            <tr><td><code>show</code></td><td>Print your local key id and public key</td></tr>
            <tr><td><code>register</code></td><td>Send your local public key to Foundry</td></tr>
            <tr><td><code>list</code></td><td>List the keys Foundry has on file for you, marking the active one</td></tr>
          </tbody>
        </table>
        <p>
          <code>register</code> and <code>list</code> need an interactive login, as does{" "}
          <code>generate</code> unless you pass <code>--no-register</code>. API keys do not work
          here.
        </p>

        <h2>keys generate</h2>
        <table>
          <thead>
            <tr><th>Flag</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>--force</code></td><td>Overwrite an existing local key. The old one is lost for good.</td></tr>
            <tr><td><code>--register / --no-register</code></td><td>Also register the new public key with Foundry. Default: register.</td></tr>
          </tbody>
        </table>
        <p>
          If a key already exists, <code>generate</code> refuses without <code>--force</code>. If
          that key is just not registered yet, run <code>foundry keys register</code> instead. After
          registration, installed launchers trust the key within about 5 minutes.
        </p>
        <p>
          Do not use <code>--force</code> on a game that is already published unless you mean to
          replace its key. <code>fcm publish</code> and <code>fcm channel</code> refuse to sign
          when the local key differs from the one that signed the live release, so losing the old
          key stops you releasing that game from the CLI. Back up{" "}
          <code>~/.foundry/keys/signing.json</code> first, and contact support if the key is gone.
        </p>

        <h2>Examples</h2>
        <pre><code>{`foundry keys generate                    # create and register
foundry keys generate --no-register      # create only
foundry keys register                    # register the key created above
foundry keys list
foundry fcm publish Saved/StagedBuilds/Windows --version 0.1.0   # signs the goo-crew release with this key`}</code></pre>
      </div>
    </WikiLayout>
  );
}
