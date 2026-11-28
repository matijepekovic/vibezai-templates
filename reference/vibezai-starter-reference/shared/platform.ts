/** What the platform gives the app's server. The app server passes it to every feature's routes. */
export interface Platform {
  /**
   * Workers AI, when the platform switches it on for this app. Call only `ai.run`;
   * it is the one method that works in previews and on the live app.
   */
  ai?: Ai;
}
