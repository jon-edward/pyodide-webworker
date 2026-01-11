# pyodide-webworker

A template for running Python code in the browser using Pyodide, SolidJS, and Web Workers.

## Project Structure

```
./
├── src
│   ├── App.tsx                 # SolidJS app with CodeMirror editor
│   ├── index.tsx               # Main entry point
│   └── worker/
│       ├── PyodideClient.ts    # Client interface for the Pyodide worker
│       ├── pyodide.worker.ts   # Web Worker running Pyodide
│       └── MessageTypes.ts     # Message type definitions
└── index.html                  # HTML entry point
```

## Usage

The `PyodideClient` class handles communication with the Pyodide worker. Set `stdout` and `stderr` callbacks to receive output, then call `runPython()` to execute code.
