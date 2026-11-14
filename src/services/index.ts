export * from "./admin";
export * from "./communities";
export * from "./games";
export * from "./lfg";
export * from "./messaging";
export * from "./payment";
export * from "./players";
export * from "./tournaments";

export interface ServiceResponse<T> {
  data: T | null;
  error: Error | null;
}
