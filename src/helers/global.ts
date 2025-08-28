import { ECSSStyleType, EScenarios } from "src/constants";

export type Config = {
    cssStyleType?: ECSSStyleType;
    scenarios?: EScenarios;
    host?: string;
    cdnHost?: string;
}

/**
 * 为了避免转换过程中在树形结构中需要繁琐地透传，
 * 将过程中的物料数据，配置参数作为全局对象，
 * 方便取用。因为是函数计算，所以生命周期只存在于当前运算过程。
 */
export type GlobalStore = Partial<{
    styles: Record<string, string>;
    /** 本次计算以来的配置信息 */
    config: Config;
  }>;
  


// 由于是单线程函数计算，全局变量可以放心使用
const GLOBAL_STORE: GlobalStore = {};

export function setConfig(config: Partial<GlobalStore['config']>) {
    GLOBAL_STORE.config = {
      ...GLOBAL_STORE.config,
      ...config,
    };
  }
  
  export function getConfig<T extends keyof Config>(name: T): Config[T] | undefined {
    return GLOBAL_STORE.config?.[name];
  }