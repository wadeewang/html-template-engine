import { generateContentHash } from "./content-hash";


const unitlessProperties = [
  'boxFlex',
  'boxFlexGroup',
  'columnCount',
  'flex',
  'flexGrow',
  'flexShrink',
  'fontWeight',
  'lineClamp',
  'lineHeight',
  'opacity',
  'order',
  'orphans',
  'widows',
  'zIndex',
  'zoom',
  'fillOpacity',
  'strokeDashoffset',
  'strokeOpacity',
  'strokeWidth',
];

/**
 * 将驼峰 css object 转为符合值类型的 object
 * 例如：
 * { marginTop: 10 } -> { 'margin-top': '10px' }
 */
export function cssObjectToStyle(cssObject: React.CSSProperties) {
  const convertedCss: Record<string, string> = {};
  Object.entries(cssObject ?? {}).forEach(([key, value]) => {
    if (typeof value !== 'undefined') {
      // 将驼峰式命名转换为连字符式命名
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      // 检查值是否为数字且不是 CSS 的无单位属性
      const cssValue =
        typeof value === 'number' && !unitlessProperties.includes(key)
          ? `${value}px` // 添加 'px' 单位
          : value.toString();
      convertedCss[cssKey] = cssValue;
    }
  });

  return convertedCss;
}

/**
 * 将 css object 转为 style 字符串
 * 例如：
 * { marginTop: 10 } -> 'margin-top:10px;'
 */
export function cssObjectToInlineStyle(cssObject: React.CSSProperties) {
  const cssKeyValues = cssObjectToStyle(cssObject);
  return Object.entries(cssKeyValues).reduce((inlineCss, [key, value]) => `${inlineCss}${key}:${value};`, '');
}

/**
 * 存储当前运算过程中的样式
 * key: class selector
 * value: style 字符串
 * 例如:
 * {
 *    '.css-abcdef': 'margin-top: 10px;width:100px;',
 *    '.css-123456': 'color: #ffffff;font-size:12px;'
 * }
 */
const STYLE_STORE: Record<string, string> = {};

/**
 * 运算结束后将收集到的 STYLE_STORE，转为 styleNode 的 html 字符串
 */
export function getInternalStyleNode() {
  const content = Object.entries(STYLE_STORE).reduce((style, [key, value]) => {
    if (key === '*') {
      return `${style}\n${value}`;
    }

    return `${style}\n.${key} {${value}}`;
  }, '');

  return `<style>${content}</style>`;
}

/**
 * css object 换算出对应 contentHash 的 class selector 和具体的样式字符串
 */
export function styled(cssObject: React.CSSProperties) {
  const styleContent = cssObjectToInlineStyle(cssObject);
  const classname = `sc-${generateContentHash(styleContent)}`;
  STYLE_STORE[classname] = styleContent;

  return { classname, styleContent };
}

/**
 * 将样式字符串转为 inline style
 *
 * css\`
 *  margin: 10px;
 *  top: 10px;
 * \`
 */
export function css(chunks: TemplateStringsArray, ...interpolations: any[]): string;

/**
 * 将样式对象转为 inline style
 * 注意这里不支持类似 styled-components 那样的 scss 的嵌套写法
 * css({
 *  margin: 10,
 *  top: 10,
 * })
 *
 */
export function css(cssObject: React.CSSProperties): string;

// 具体实现
export function css(...args: any[]): string {
  // 检查第一个参数的类型
  if (typeof args[0] === 'string' || args[0] instanceof String || 'raw' in args[0]) {
    // 处理模板字符串
    const [chunks, ...interpolations] = args as [TemplateStringsArray, ...any[]];
    let result = chunks[0];
    interpolations.forEach((interpolation, i) => {
      result += interpolation + chunks[i + 1];
    });
    return result.replace(/\s+/g, ' ').trim();
  }
  // 处理对象
  const [cssObject] = args as [React.CSSProperties];
  return cssObjectToInlineStyle(cssObject);
}
