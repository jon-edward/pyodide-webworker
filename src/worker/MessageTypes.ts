/**
 * Types for messages between the Pyodide worker and the client
 */

export interface RunPythonMessage {
  type: "RUN_PYTHON";
  code: string;
  id: string; // Unique identifier for tracking this execution
  options?: {
    globals?: Record<string, any>;
    locals?: Record<string, any>;
  };
}

export interface StdoutMessage {
  type: "STDOUT";
  content: string;
}

export interface StderrMessage {
  type: "STDERR";
  content: string;
}

export interface PythonSuccessMessage {
  type: "PYTHON_SUCCESS";
  result: any; // The return value from the Python execution
  id: string; // Matches the execution ID
}

export interface PythonErrorMessage {
  type: "PYTHON_ERROR";
  error: string; // Error message
  traceback?: string; // Optional traceback information
  id: string; // Matches the execution ID
}

export type WorkerMessage =
  | StdoutMessage
  | StderrMessage
  | PythonSuccessMessage
  | PythonErrorMessage; // Messages sent from Worker to Client

export type ClientMessage = RunPythonMessage; // Messages sent from Client to Worker
