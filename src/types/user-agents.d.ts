declare module 'user-agents' {
  interface UserAgentOptions {
    deviceCategory?: 'mobile' | 'desktop' | 'tablet';
  }

  class UserAgent {
    constructor(options?: UserAgentOptions);
    toString(): string;
  }

  export default UserAgent;
}
