
/**
 * 根据内容计算一个 hash 值
 */
export function generateContentHash(content: string) {
    let hash = 9626; // 初始哈希值
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      // 左移 5 位并加上字符的 Unicode 编码
      hash = (hash << 5) + hash + char;
    }
    // 将哈希值转换为正数，并转换为字符串形式
    return (hash >>> 0).toString(16); // 使用十六进制表示
  }