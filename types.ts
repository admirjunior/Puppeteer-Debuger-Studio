
export interface HelperFile {
  id: string;
  name: string;
  content: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  images?: string[]; // Base64 strings
  timestamp: number;
  isStreaming?: boolean;
}

export interface DebugContext {
  mainCode: string;
  helpers: HelperFile[];
  errorLog: string;
  htmlSnippet: string;
}

export interface FailingTest {
  id: string;
  title: string;
  errorLog: string;
  images: string[];
  diagnosis: string;
  timestamp: number;
}

export interface PromptPayload {
  message: string;
  context: DebugContext;
  images?: string[];
}
