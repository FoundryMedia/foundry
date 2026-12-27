import { WikiLayout } from "@/components/WikiLayout";

export default function InstallationPage(): React.ReactElement {
  return (
    <WikiLayout title="Installation" description="Install the Foundry CLI.">
      <div className="prose-wiki max-w-3xl">
        <h1>Installation</h1>

        <h2>Windows</h2>
        <p>Download the latest installer from GitHub Releases:</p>
        <pre><code>https://github.com/FoundryMedia/foundry/releases</code></pre>
        <p>
          Run the <code>.exe</code> installer. It adds <code>foundry</code> to your PATH
          automatically.
        </p>

        <h2>macOS (Apple Silicon)</h2>
        <pre><code>curl -fsSL https://raw.githubusercontent.com/FoundryMedia/foundry/release/cli/package/install.sh | sh</code></pre>
        <p>
          Installs the latest release to <code>~/.foundry/cli/&lt;version&gt;</code> and links{" "}
          <code>~/.foundry/bin/foundry</code> (the script prints the PATH line to add if needed).
          Re-run the same command to update.
        </p>

        <h2>Windows (portable zip)</h2>
        <ol>
          <li>Download <code>foundrycli-&#123;version&#125;-windows-amd64.zip</code> from <a href="https://github.com/FoundryMedia/foundry/releases/latest">GitHub Releases</a>.</li>
          <li>Extract it to your preferred location (for example, <code>C:\Tools\Foundry</code>).</li>
          <li>Add that location to your system PATH.</li>
        </ol>

        <h2>Verify</h2>
        <pre><code>foundry --help</code></pre>
        <p>You should see the Foundry banner and a list of available commands.</p>

        <h2>Prerequisites</h2>
        <ul>
          <li><strong>Python 3.9+</strong> — required if building from source</li>
          <li><strong>Git</strong> — for version control and GitHub integration</li>
          <li><strong>GitHub CLI</strong> (optional) — for automatic token resolution via <code>gh auth login</code></li>
        </ul>

        <h2>Building from Source</h2>
        <pre><code>{`cd foundry/cli
pip install -e .
foundry --help`}</code></pre>
      </div>
    </WikiLayout>
  );
}
