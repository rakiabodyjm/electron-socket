declare global {
  /// <reference types="lib" />
  var Window: {
    prototype: Window
    new (): Window
  }

  interface Window {
    env: {
      API_URL: string
    }
  }
}

export const API_URL = window.env?.API_URL || 'http://localhost:3000'
