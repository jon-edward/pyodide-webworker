/**
 * Pyodide worker
 */

import type {
  RunPythonMessage,
  PythonSuccessMessage,
  PythonErrorMessage,
  ClientMessage,
  StderrMessage,
  StdoutMessage,
} from "./MessageTypes";

// Import Pyodide from CDN
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js");
declare function loadPyodide(): Promise<any>; // Exported by pyodide

// Post messages

function postStdout(stdout: string) {
  const message: StdoutMessage = {
    type: "STDOUT",
    content: stdout,
  };
  self.postMessage(message);
}

function postStderr(stderr: string) {
  const message: StderrMessage = {
    type: "STDERR",
    content: stderr,
  };
  self.postMessage(message);
}

function postSuccessMessage(result: any, id: string) {
  const message: PythonSuccessMessage = { type: "PYTHON_SUCCESS", result, id };
  self.postMessage(message);
}

function postErrorMessage(error: string, id: string) {
  const message: PythonErrorMessage = { type: "PYTHON_ERROR", error, id };
  self.postMessage(message);
}

/**
 * Initialize Pyodide, set stdout and stderr handlers
 */
async function initPyodide() {
  const pyodide = await loadPyodide();
  pyodide.setStdout({ batched: postStdout });
  pyodide.setStderr({ batched: postStderr });
  return pyodide;
}

const pyodideInitPromise = initPyodide();

/**
 * Runs Python code in the worker, posting a success or error message
 */
async function onRun(message: RunPythonMessage) {
  const { code, options, id } = message;

  try {
    const pyodide = await pyodideInitPromise;
    const pyOptions: Record<string, any> = {};

    if (options?.globals) {
      pyOptions.globals = pyodide.toPy({
        ...options.globals,
      });
    }

    if (options?.locals) {
      pyOptions.locals = pyodide.toPy({
        ...options.locals,
      });
    }

    const result = await pyodide.runPythonAsync(code, pyOptions);
    postSuccessMessage(result, id);
  } catch (error: any) {
    postErrorMessage(error.message || error.toString(), id);
  }
}

self.onmessage = async (event: MessageEvent<ClientMessage>) => {
  const { data } = event;
  try {
    switch (data.type) {
      case "RUN_PYTHON":
        await onRun(data);
        break;
    }
  } catch (error: any) {
    const message = `Unhandled error processing message: ${JSON.stringify(
      data
    )}`;
    postErrorMessage(message, data.id);
  }
};

// Display unhandled errors in the worker.
self.onerror = (error) => {
  console.error("Unhandled worker error:", error);
  return false;
};
