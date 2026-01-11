/**
 * A SolidJS app that runs Python code in a webworker.
 *
 * This is a simple demonstration of using worker/PyodideClient
 */

import { createSignal } from "solid-js";
import { EditorView, basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { onMount } from "solid-js";

import PyodideClient from "./worker/PyodideClient";

function App() {
  const [stderr, setStderr] = createSignal("");
  const [stdout, setStdout] = createSignal("");
  const [isRunning, setIsRunning] = createSignal(false);

  let editorContainer: HTMLDivElement | undefined;
  let editorView: EditorView;

  const pyodideClient = new PyodideClient();

  function addToStdout(message: string) {
    let currentStdout = stdout();
    currentStdout = !currentStdout ? currentStdout : currentStdout + "\n";
    setStdout(`${currentStdout}${message}`);
  }

  function addToStderr(message: string) {
    let currentStderr = stderr();
    currentStderr = !currentStderr ? currentStderr : currentStderr + "\n";
    setStderr(`${currentStderr}${message}`);
  }

  pyodideClient.stdout = addToStdout;
  pyodideClient.stderr = addToStderr;

  onMount(() => {
    editorView = new EditorView({
      doc: `import sys 

print("Hello, world!")
sys.stderr.write("Hello, stderr!\\n")

raise Exception("Hello, exception!")`,
      extensions: [basicSetup, python()],
      parent: editorContainer,
    });
  });

  return (
    <>
      <h1
        style={{
          padding: "0",
          "margin-bottom": "20px",
          "text-align": "center",
          "font-family": "monospace",
        }}
      >
        pyodide-webworker-demo
      </h1>
      <div style={{ padding: "20px", "font-family": "monospace" }}>
        <div style={{ "margin-bottom": "20px" }}>
          <strong>Python Code:</strong>
          <div
            ref={editorContainer!}
            style={{
              border: "1px solid #ddd",
              "border-radius": "4px",
              "margin-top": "10px",
            }}
          />
        </div>

        <button
          disabled={isRunning()}
          onClick={async () => {
            setStdout("");
            setStderr("");
            setIsRunning(true);
            try {
              const code = editorView.state.doc.toString();
              await pyodideClient.runPython(code);
            } catch (error: any) {
              addToStderr(error.message);
            } finally {
              setIsRunning(false);
            }
          }}
          style={{
            padding: "10px 20px",
            "font-size": "16px",
            cursor: isRunning() ? "not-allowed" : "pointer",
            opacity: isRunning() ? 0.6 : 1,
            "margin-bottom": "20px",
          }}
        >
          {isRunning() ? "Running..." : "Run"}
        </button>

        <div style={{ "margin-bottom": "10px" }}>
          <strong>stdout:</strong>
          <pre
            style={{
              background: "#f5f5f5",
              padding: "10px",
              "border-radius": "4px",
              "min-height": "50px",
              "max-width": "100%",
              overflow: "auto",
            }}
          >
            {stdout() || "(empty)"}
          </pre>
        </div>

        <div style={{ "margin-bottom": "20px" }}>
          <strong>stderr:</strong>
          <pre
            style={{
              background: "#fff5f5",
              padding: "10px",
              "border-radius": "4px",
              color: "#c53030",
              "min-height": "50px",
              "max-width": "100%",
              overflow: "auto",
            }}
          >
            {stderr() || "(empty)"}
          </pre>
        </div>
      </div>
    </>
  );
}

export default App;
