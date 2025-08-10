export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
        RPC_URL: string;
        DATABASE_PATH: string;
        DATABASE_URL: string;
        CACHE_DATABASE_PATH: string;
        PRO_ADDRESS: string;
        LOG_ADDRESS: string;
        DEV_ADDRESS: string;
        ENV: "test" | "dev" | "prod";
    }
  }
}