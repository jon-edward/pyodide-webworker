/**
 * PyodideClient is a wrapper around the Pyodide web worker.
 */

import type {
  WorkerMessage,
  PythonErrorMessage,
  PythonSuccessMessage,
  RunPythonMessage,
} from "./MessageTypes";

class PyodideClientError extends Error {}

/**
 * PyodideClient is a wrapper around the Pyodide web worker.
 */
export default class PyodideClient {
  /**
   * The Pyodide web worker
   */
  private worker: Worker;

  /**
   * A map of callbacks for each message id
   */
  private callbacks: Map<
    string,
    (result: PythonErrorMessage | PythonSuccessMessage) => void
  > = new Map();

  constructor() {
    this.worker = new Worker(new URL("./pyodide.worker", import.meta.url));
    this.worker.onmessage = this.onMessage.bind(this);
    this.worker.onerror = (error) =>
      console.error("Unhandled worker error:", error);
  }

  /**
   * Invokes the callback for the given message id
   */
  private invokeCallback(message: PythonErrorMessage | PythonSuccessMessage) {
    const { id } = message;
    const callback = this.callbacks.get(id);
    if (callback) {
      callback(message);
      this.callbacks.delete(id);
    }
  }

  /**
   * The stdout callback. Defaults to console.log
   */
  stdout = (stdout: string) => {
    console.log(stdout);
  };

  /**
   * The stderr callback. Defaults to console.error
   */
  stderr = (stderr: string) => {
    console.error(stderr);
  };

  /**
   * Handles messages from the worker
   */
  private async onMessage(event: MessageEvent<WorkerMessage>) {
    const { data } = event;
    switch (data.type) {
      case "PYTHON_SUCCESS":
      case "PYTHON_ERROR":
        this.invokeCallback(data);
        break;
      case "STDOUT":
        this.stdout(data.content);
        break;
      case "STDERR":
        this.stderr(data.content);
        break;
      default:
        throw new Error(`Unknown message: ${JSON.stringify(data)}`);
    }
  }

  /**
   * Sends a message to the worker and returns a promise for the response
   */
  private async sendRunPython(message: Omit<RunPythonMessage, "id">) {
    const id = crypto.randomUUID();
    return new Promise<PythonErrorMessage | PythonSuccessMessage>((resolve) => {
      this.callbacks.set(id, resolve);
      this.worker.postMessage({ ...message, type: "RUN_PYTHON", id });
    });
  }

  /**
   * Runs Python code in the worker
   */
  async runPython(code: string, options?: RunPythonMessage["options"]) {
    const result = await this.sendRunPython({
      type: "RUN_PYTHON",
      code,
      options,
    });

    if (result.type === "PYTHON_ERROR") {
      // If there is an error, throw it as a PyodideClientError
      // to be handled by the caller
      throw new PyodideClientError(result.error);
    }

    return result.result;
  }
}
