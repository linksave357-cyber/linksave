interface Window {
  adsbygoogle?: unknown[];
  umami?: {
    track: (event: string, data?: Record<string, unknown>) => void;
  };
  atOptions?: {
    key: string;
    format: string;
    height: number;
    width: number;
    params: Record<string, any>;
  };
}
